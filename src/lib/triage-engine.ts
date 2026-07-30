import {
  DEPARTMENTS,
  KNUST,
  RISK_TIERS,
  maxTier,
} from "./constants";
import {
  HIGH_RISK_RULES,
  MODERATE_RISK_RULES,
  RED_FLAG_RULES,
  evaluateProfileEscalations,
  type RedFlagRule,
} from "./clinical-rules";
import { getProtocol } from "./first-aid";
import type {
  ChatMessage,
  IntakeSlot,
  RiskTier,
  StudentProfile,
  TriageApiResponse,
  TriageAssessment,
} from "./types";
import { INTAKE_SLOTS } from "./types";

/* ============================================================
   Offline clinical reasoning engine.

   Two jobs:
   1. Run as the deterministic safety layer over EVERY LLM result
      (`applySafetyNet`) so a red flag is never missed.
   2. Run standalone as a fully working rule-based triage
      interviewer when no AI provider key is configured
      (`runOfflineTurn`), so the prototype works out of the box.
   ============================================================ */

/* ---------- complaint categorisation ---------- */

type Category =
  | "respiratory"
  | "fever"
  | "gastro"
  | "neuro"
  | "musculoskeletal"
  | "skin"
  | "urinary"
  | "mental"
  | "dental"
  | "eye"
  | "ent"
  | "general";

const CATEGORY_PATTERNS: { category: Category; pattern: RegExp; department: string; protocol: string }[] = [
  {
    category: "respiratory",
    pattern: /cough|breath|wheez|chest|sneez|catarrh|phlegm|asthma/i,
    department: "General Outpatient (OPD)",
    protocol: "respiratory",
  },
  {
    category: "fever",
    pattern: /fever|temperature|chills|shiver|malaria|typhoid|hot body|sweat/i,
    department: "Laboratory & Diagnostics",
    protocol: "fever",
  },
  {
    category: "gastro",
    pattern: /stomach|abdomen|belly|vomit|diarrho?ea|nausea|constipat|appetite|indigest|ulcer|bloat/i,
    department: "General Outpatient (OPD)",
    protocol: "abdominal",
  },
  {
    category: "neuro",
    pattern: /head ?ache|migraine|dizz|faint|numb|tingl|seizure|memory|vertigo/i,
    department: "General Outpatient (OPD)",
    protocol: "pain",
  },
  {
    category: "musculoskeletal",
    pattern: /sprain|strain|joint|knee|ankle|back pain|waist|muscle|fracture|twist|swollen (leg|arm|foot|hand)|injur/i,
    department: "Physiotherapy",
    protocol: "pain",
  },
  {
    category: "skin",
    pattern: /rash|itch|skin|boil|pimple|acne|ringworm|blister|wound|cut|burn|bite/i,
    department: "General Outpatient (OPD)",
    protocol: "skin",
  },
  {
    category: "urinary",
    pattern: /urin|pee|bladder|kidney|discharge|genital|std|sti\b|menstrua|period/i,
    department: "Maternal & Reproductive Health",
    protocol: "urinary",
  },
  {
    category: "mental",
    pattern: /anxi|depress|stress|panic|sleep|insomnia|mood|overwhelm|lonely|exam pressure|concentrat/i,
    department: "Counselling & Mental Health Unit",
    protocol: "mental-health",
  },
  {
    category: "dental",
    pattern: /tooth|dental|gum|jaw|mouth sore/i,
    department: "Dental Clinic",
    protocol: "dental",
  },
  {
    category: "eye",
    pattern: /eye|vision|see|blurry|red eye|apollo/i,
    department: "Eye Clinic",
    protocol: "eye",
  },
  {
    category: "ent",
    pattern: /throat|ear|nose|tonsil|sinus|swallow|hearing/i,
    department: "General Outpatient (OPD)",
    protocol: "respiratory",
  },
];

function categorise(transcript: string): {
  category: Category;
  department: string;
  protocol: string;
} {
  for (const c of CATEGORY_PATTERNS) {
    if (c.pattern.test(transcript)) {
      return { category: c.category, department: c.department, protocol: c.protocol };
    }
  }
  return {
    category: "general",
    department: "General Outpatient (OPD)",
    protocol: "general",
  };
}

/* ---------- slot detection ---------- */

const SLOT_DETECTORS: Record<IntakeSlot, RegExp> = {
  chief_complaint: /\w{3,}/,
  onset_duration:
    /(yesterday|today|this morning|last night|tonight|\b\d+\s*(day|days|week|weeks|hour|hours|month|months)\b|since|ago|just (started|began)|a while|long time)/i,
  severity:
    /(\b([1-9]|10)\s*(out of|\/)\s*10\b|mild|moderate|severe|unbearable|slight|very bad|terrible|manageable|bearable|coping|struggl\w*|managing|in bed|bed ?ridden|can'?t (sleep|eat|walk|work|study|function|stand|move)|keeping me awake|missed (lectures?|class)|not too bad|worst)/i,
  location:
    /(head|chest|stomach|abdomen|belly|back|waist|leg|arm|throat|neck|knee|ankle|foot|hand|eye|ear|tooth|shoulder|hip|side|lower|upper|left|right|all over|everywhere|body)/i,
  associated_symptoms:
    /(also|as well|too|along with|and (i|my)|fever|vomit|nausea|rash|cough|dizz|tired|weak|sweat|chills|diarrho?ea|headache|no other|nothing else|that'?s all)/i,
  red_flags:
    /(no |not |none|nothing|never|haven'?t|didn'?t|don'?t)\s*\w*\s*(blood|breath|chest|faint|stiff|confus|swell|vomit)|no red flags|nothing like that|^(no|nope|none)$/i,
  context_history:
    /(travel|ate|food|vendor|took|taking|medicat|drug|tablet|paracetamol|allerg|condition|asthma|diabet|sickle|surgery|before|history|first time|happened before|period|pregnan|nothing)/i,
};

/**
 * Slots the student has *answered because we asked*.
 *
 * An assistant question carries the slot it was asking about. If any user
 * message follows that question, the slot is answered — whatever words the
 * student used. This is the authoritative signal; keyword detection below is
 * only a bonus for information the student volunteered unprompted.
 *
 * Without this, a reply like "Struggling but coping" matches no severity
 * pattern and the engine re-asks the same question forever.
 */
function answeredSlots(messages: ChatMessage[]): IntakeSlot[] {
  const answered: IntakeSlot[] = [];

  messages.forEach((message, index) => {
    if (message.role !== "assistant" || !message.slot) return;
    const hasReply = messages
      .slice(index + 1)
      .some((later) => later.role === "user" && later.content.trim().length > 0);
    if (hasReply) answered.push(message.slot);
  });

  return answered;
}

export function detectSlots(messages: ChatMessage[]): IntakeSlot[] {
  const userText = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join(" \n ");

  if (!userText.trim()) return [];

  const filled: IntakeSlot[] = [...answeredSlots(messages)];

  for (const { key } of INTAKE_SLOTS) {
    if (SLOT_DETECTORS[key].test(userText)) filled.push(key);
  }

  // The first substantive user message always establishes the chief complaint.
  if (!filled.includes("chief_complaint") && userText.trim().length > 2) {
    filled.unshift("chief_complaint");
  }

  return Array.from(new Set(filled));
}

export function progressFromSlots(slots: IntakeSlot[]) {
  return Math.round((slots.length / INTAKE_SLOTS.length) * 100);
}

/* ---------- adaptive question bank ---------- */

interface QuestionSpec {
  slot: IntakeSlot;
  ask: string;
  lead?: string;
  quickReplies?: string[];
  /**
   * Contextual escalation for screening questions.
   *
   * Keyword matching alone cannot catch a bare "Yes" to "have you had thoughts
   * of harming yourself?" — the dangerous answer contains no dangerous words.
   * So when a question carries `escalate`, any reply that is NOT clearly a
   * denial is treated as a positive screen at the stated tier.
   */
  escalate?: {
    tier: RiskTier;
    condition: string;
    reason: string;
    protocol: string;
    /** replies that mean "no red flag here" */
    negative: RegExp;
  };
}

/** A reply counts as a denial only if it clearly reads as one. */
const GENERIC_DENIAL =
  /^\s*(no|nope|none|nothing|negative|no\.?|not really|nothing like that|neither|no red flags|all good|i'?m fine|none of (those|these|them|that)|no,? none( of those| of them)?)\s*[.!]?\s*$/i;

const QUESTIONS: Record<Category, Partial<Record<IntakeSlot, QuestionSpec>>> = {
  respiratory: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Thank you for telling me.",
      ask: "How many days have you had these chest or breathing symptoms, and are they getting better, worse, or staying about the same?",
      quickReplies: ["Started today", "2–3 days, getting worse", "About a week", "Over two weeks"],
    },
    severity: {
      slot: "severity",
      lead: "That helps me understand the timeline.",
      ask: "Can you still walk up a flight of stairs or speak a full sentence without stopping for breath?",
      quickReplies: ["Yes, no problem", "I get breathless on stairs", "Hard to finish a sentence"],
      escalate: {
        tier: "critical",
        condition: "Breathlessness at rest or on speaking",
        reason:
          "Being unable to complete a sentence or climb stairs without stopping for breath indicates significant respiratory compromise, which needs immediate in-person airway and oxygen assessment.",
        protocol: "breathing",
        negative: /^\s*(yes,? no problem|yes|fine|no problem|normal|i can|easily|no issues?)\b/i,
      },
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Alongside this, do you have any fever, coloured phlegm, or chest pain when you breathe in?",
      quickReplies: ["Fever too", "Green/yellow phlegm", "Pain on breathing in", "None of these"],
    },
    red_flags: {
      slot: "red_flags",
      lead: "Important safety check.",
      ask: "Have you coughed up any blood, had night sweats, or lost weight without trying?",
      quickReplies: ["No, none of those", "Night sweats", "Lost weight", "Coughed blood"],
    },
    context_history: {
      slot: "context_history",
      ask: "Do you have asthma or any breathing condition, and have you used an inhaler or any medication for this so far?",
      quickReplies: ["I have asthma", "No breathing condition", "Used my inhaler"],
    },
  },
  fever: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Fever is always worth taking seriously here in Kumasi.",
      ask: "How many days has the fever lasted, and have you been able to measure your temperature?",
      quickReplies: ["Since today", "2–3 days", "Over 5 days", "Haven't measured it"],
    },
    severity: {
      slot: "severity",
      ask: "How is it affecting you — are you still able to eat, drink and attend lectures, or are you mostly in bed?",
      quickReplies: ["Still managing", "Struggling but coping", "Mostly in bed"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Along with the fever, do you have any headache, vomiting, joint pains, or a rash?",
      quickReplies: ["Headache", "Vomiting", "Joint pains", "None of these"],
    },
    red_flags: {
      slot: "red_flags",
      lead: "I need to rule out something serious.",
      ask: "Is your neck stiff or painful when you bend your chin to your chest, and does bright light hurt your eyes?",
      quickReplies: ["No, neck is fine", "Neck is stiff", "Light hurts my eyes"],
      escalate: {
        tier: "critical",
        condition: "Fever with neck stiffness or photophobia — suspected meningitis",
        reason:
          "Fever combined with neck stiffness or pain on bright light raises suspicion of meningitis, which can deteriorate within hours without antibiotics.",
        protocol: "meningitis",
        negative: /^\s*(no,? neck is fine|no|neck is fine|nothing|none|not stiff|my neck is fine)\b/i,
      },
    },
    context_history: {
      slot: "context_history",
      ask: "Have you taken any antimalarials or antibiotics for this already, and have you travelled recently?",
      quickReplies: ["Nothing taken yet", "Took paracetamol", "Took antimalarials", "Travelled recently"],
    },
  },
  gastro: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Thanks — that's helpful.",
      ask: "When did the stomach symptoms begin, and has it been constant or coming in waves?",
      quickReplies: ["Started today", "2–3 days", "Over a week", "Comes in waves"],
    },
    severity: {
      slot: "severity",
      ask: "On a scale of 1 to 10, how bad is the pain at its worst?",
      quickReplies: ["3–4 / 10", "5–6 / 10", "7–8 / 10", "9–10 / 10"],
    },
    location: {
      slot: "location",
      ask: "Where exactly is the pain — upper stomach, around the navel, or lower down on one side?",
      quickReplies: ["Upper stomach", "Around the navel", "Lower right side", "All over"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Are you also vomiting or having diarrhoea, and are you able to keep fluids down?",
      quickReplies: ["Vomiting", "Diarrhoea", "Both", "Keeping fluids down fine"],
    },
    red_flags: {
      slot: "red_flags",
      lead: "One important check.",
      ask: "Have you noticed any blood in your vomit or stool, or black tarry stools?",
      quickReplies: ["No, none", "Blood in stool", "Black stools", "Blood in vomit"],
      escalate: {
        tier: "critical",
        condition: "Gastrointestinal bleeding",
        reason:
          "Blood in vomit or stool, or black tarry stools, indicates bleeding into the gut and requires urgent resuscitation and endoscopic assessment.",
        protocol: "dehydration",
        negative: /^\s*(no,? none|no|none|nothing|neither|no blood)\s*[.!]?\s*$/i,
      },
    },
    context_history: {
      slot: "context_history",
      ask: "What did you eat in the last day or two, and has anyone else in your hall been unwell the same way?",
      quickReplies: ["Ate outside campus", "Normal food", "Others also sick"],
    },
  },
  neuro: {
    onset_duration: {
      slot: "onset_duration",
      lead: "I understand.",
      ask: "When did the headache start, and did it come on suddenly like a thunderclap or build up gradually?",
      quickReplies: ["Gradual, today", "Gradual, few days", "Sudden and severe", "Ongoing for weeks"],
    },
    severity: {
      slot: "severity",
      ask: "On a scale of 1 to 10, how severe is it, and is this the worst headache you have ever had?",
      quickReplies: ["3–4 / 10", "5–6 / 10", "7–8 / 10", "Worst ever"],
    },
    location: {
      slot: "location",
      ask: "Where is the pain — one side, both sides, behind the eyes, or at the back of the head and neck?",
      quickReplies: ["One side", "Both sides", "Behind the eyes", "Back of head/neck"],
    },
    red_flags: {
      slot: "red_flags",
      lead: "Safety check.",
      ask: "Any weakness or numbness on one side, changes in your vision or speech, vomiting, or a stiff neck?",
      quickReplies: ["No, none of those", "Vision changes", "Vomiting", "Stiff neck"],
      escalate: {
        tier: "critical",
        condition: "Headache with neurological or meningitic features",
        reason:
          "A headache accompanied by focal weakness, visual or speech change, or neck stiffness cannot be safely triaged remotely — these features point to an intracranial cause needing urgent assessment.",
        protocol: "stroke",
        negative: /^\s*(no,? none of those|no|none|nothing|neither|no,? nothing)\s*[.!]?\s*$/i,
      },
    },
    context_history: {
      slot: "context_history",
      ask: "How have your sleep, water intake and screen time been this week, and have you taken anything for it?",
      quickReplies: ["Poor sleep, exams", "Not drinking much water", "Took paracetamol"],
    },
  },
  musculoskeletal: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Let's work out what happened.",
      ask: "Was there a specific injury or fall, and when did it happen?",
      quickReplies: ["Yes, twisted it today", "Injury a few days ago", "No injury, gradual"],
    },
    severity: {
      slot: "severity",
      ask: "Can you put weight on it or move it normally, and how bad is the pain out of 10?",
      quickReplies: ["Can move it, 3–4/10", "Painful, 5–6/10", "Can't bear weight", "9–10/10"],
    },
    location: {
      slot: "location",
      ask: "Which exact joint or area is affected, and is there visible swelling, bruising or deformity?",
      quickReplies: ["Swelling present", "Bruising", "Looks deformed", "No swelling"],
    },
    red_flags: {
      slot: "red_flags",
      ask: "Is the limb numb, cold, or pale below the injury, or does the bone look out of shape?",
      quickReplies: ["No, feels normal", "Numb or tingling", "Looks out of shape"],
    },
    context_history: {
      slot: "context_history",
      ask: "Have you injured this area before, and have you used ice, strapping or painkillers so far?",
      quickReplies: ["First time", "Injured before", "Used ice and painkillers"],
    },
  },
  skin: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Thank you.",
      ask: "When did you first notice it, and has it been spreading?",
      quickReplies: ["Noticed today", "2–3 days, spreading", "Over a week", "Same size"],
    },
    severity: {
      slot: "severity",
      ask: "Is it itchy, painful, or neither — and is it stopping you from sleeping?",
      quickReplies: ["Very itchy", "Painful", "Neither", "Keeping me awake"],
    },
    location: {
      slot: "location",
      ask: "Where on your body is it, and is it in one patch or several places?",
      quickReplies: ["One patch", "Several places", "Spreading over body"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Do you also have a fever, any swelling of the face or lips, or pus coming from it?",
      quickReplies: ["No, none", "Fever too", "Face/lip swelling", "Pus"],
    },
    context_history: {
      slot: "context_history",
      ask: "Have you started any new soap, cream, detergent or medication recently, or eaten something unusual?",
      quickReplies: ["New soap or cream", "New medication", "Nothing new"],
    },
  },
  urinary: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Thank you for telling me — this is confidential.",
      ask: "How many days have you had these symptoms?",
      quickReplies: ["Since today", "2–3 days", "About a week", "Longer"],
    },
    severity: {
      slot: "severity",
      ask: "Is there burning when you pass urine, and how often are you needing to go?",
      quickReplies: ["Burning, very often", "Mild discomfort", "Severe pain"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Do you have any fever, or pain in your lower back or side?",
      quickReplies: ["No fever", "Fever", "Back or side pain"],
    },
    red_flags: {
      slot: "red_flags",
      ask: "Have you seen any blood in your urine, or been vomiting?",
      quickReplies: ["No, neither", "Blood in urine", "Vomiting"],
    },
    context_history: {
      slot: "context_history",
      ask: "Have you had this before, and are you taking any medication currently?",
      quickReplies: ["First time", "Had it before", "On medication"],
    },
  },
  mental: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Thank you for trusting me with this. It takes courage to talk about it.",
      ask: "How long have you been feeling this way — days, weeks, or longer?",
      quickReplies: ["A few days", "A few weeks", "Several months"],
    },
    severity: {
      slot: "severity",
      ask: "How much is it affecting your sleep, your appetite and your ability to study?",
      quickReplies: ["Sleep is affected", "Not eating well", "Can't study at all", "Managing"],
    },
    red_flags: {
      slot: "red_flags",
      lead: "I need to ask you something directly, and there is no wrong answer.",
      ask: "Have you had any thoughts of harming yourself or ending your life?",
      quickReplies: ["No, no thoughts like that", "Sometimes", "Yes"],
      escalate: {
        tier: "critical",
        condition: "Disclosed thoughts of self-harm",
        reason:
          "You told me you have had thoughts of harming yourself. That always needs immediate, in-person human support — it is never something to manage alone or remotely.",
        protocol: "crisis",
        // Deliberately narrow: only an explicit denial counts as negative here.
        negative: /^\s*(no,? no thoughts like that|no|none|never|not at all|no thoughts|absolutely not)\s*[.!]?\s*$/i,
      },
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Do you also get physical symptoms — a racing heart, chest tightness, or panic episodes?",
      quickReplies: ["Racing heart", "Panic episodes", "No physical symptoms"],
    },
    context_history: {
      slot: "context_history",
      ask: "Is there something specific driving this right now — exams, finances, home, or a relationship — and do you have someone you can talk to?",
      quickReplies: ["Exam pressure", "Financial stress", "Family or relationship", "I have support"],
    },
  },
  dental: {
    onset_duration: {
      slot: "onset_duration",
      ask: "How long has the tooth been painful, and is it constant or only when you eat?",
      quickReplies: ["Started today", "Few days", "Over a week", "Only when eating"],
    },
    severity: {
      slot: "severity",
      ask: "How bad is the pain out of 10, and is it keeping you awake at night?",
      quickReplies: ["3–4 / 10", "5–6 / 10", "7–8 / 10", "Keeping me awake"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      lead: "Safety check.",
      ask: "Is there any swelling of your face or jaw, fever, or difficulty opening your mouth or swallowing?",
      quickReplies: ["No swelling", "Face is swollen", "Hard to swallow", "Fever"],
    },
    context_history: {
      slot: "context_history",
      ask: "Have you had dental treatment on this tooth before, and what have you taken for the pain?",
      quickReplies: ["No treatment before", "Filled before", "Taking painkillers"],
    },
  },
  eye: {
    onset_duration: {
      slot: "onset_duration",
      ask: "When did the eye symptoms start, and is one eye or both affected?",
      quickReplies: ["Today, one eye", "Today, both eyes", "A few days"],
    },
    severity: {
      slot: "severity",
      lead: "This one matters a lot.",
      ask: "Has your vision changed at all — blurred, double, or any loss of vision?",
      quickReplies: ["Vision is normal", "Slightly blurred", "Significant vision loss"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Is there discharge, pain in the eye itself, or sensitivity to light?",
      quickReplies: ["Discharge", "Painful", "Light sensitivity", "Just red and itchy"],
    },
    red_flags: {
      slot: "red_flags",
      ask: "Did anything get into the eye — a chemical, dust, or an injury?",
      quickReplies: ["No, nothing", "Chemical splash", "Injury", "Dust"],
    },
    context_history: {
      slot: "context_history",
      ask: "Do you wear contact lenses, and has anyone in your hall had red eyes recently?",
      quickReplies: ["No lenses", "I wear lenses", "Others have it too"],
    },
  },
  ent: {
    onset_duration: {
      slot: "onset_duration",
      ask: "How many days has your throat or ear been troubling you?",
      quickReplies: ["Since today", "2–3 days", "Over a week"],
    },
    severity: {
      slot: "severity",
      ask: "Can you swallow food and water normally, or is it too painful?",
      quickReplies: ["Can swallow fine", "Painful but managing", "Can't swallow"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Do you have a fever, swollen glands in your neck, or is your voice affected?",
      quickReplies: ["Fever", "Swollen glands", "Voice affected", "None of these"],
    },
    red_flags: {
      slot: "red_flags",
      ask: "Any difficulty breathing, drooling, or can you not open your mouth fully?",
      quickReplies: ["No, none of those", "Hard to breathe", "Can't open mouth"],
      escalate: {
        tier: "critical",
        condition: "Airway compromise with throat infection",
        reason:
          "Difficulty breathing, drooling or inability to open the mouth alongside a throat infection suggests a deep neck-space infection threatening the airway.",
        protocol: "breathing",
        negative: /^\s*(no,? none of those|no|none|nothing|neither)\s*[.!]?\s*$/i,
      },
    },
    context_history: {
      slot: "context_history",
      ask: "Have you taken anything for it, and do you get throat infections often?",
      quickReplies: ["Nothing yet", "Taking painkillers", "Get them often"],
    },
  },
  general: {
    onset_duration: {
      slot: "onset_duration",
      lead: "Thank you for sharing that.",
      ask: "When did this start, and is it getting better, worse, or staying the same?",
      quickReplies: ["Started today", "2–3 days", "Over a week", "Getting worse"],
    },
    severity: {
      slot: "severity",
      ask: "How much is it affecting your day — can you attend lectures, eat and sleep normally?",
      quickReplies: ["Barely affecting me", "Affecting my studies", "Can't function"],
    },
    location: {
      slot: "location",
      ask: "Whereabouts in your body do you feel it most?",
      quickReplies: ["All over", "One specific area"],
    },
    associated_symptoms: {
      slot: "associated_symptoms",
      ask: "Are there any other symptoms alongside it — fever, headache, vomiting, or weakness?",
      quickReplies: ["Fever", "Headache", "Weakness", "Nothing else"],
    },
    red_flags: {
      slot: "red_flags",
      lead: "A quick safety screen.",
      ask: "Any chest pain, difficulty breathing, fainting, or bleeding from anywhere?",
      quickReplies: ["No, none of those", "Chest pain", "Breathing difficulty", "Fainting"],
      escalate: {
        tier: "critical",
        condition: "Positive red-flag screen",
        reason:
          "You reported at least one of chest pain, breathing difficulty, fainting or bleeding. Any of these is a red flag that cannot be safely assessed remotely.",
        protocol: "chest-pain",
        negative: /^\s*(no,? none of those|no|none|nothing|neither|no,? nothing)\s*[.!]?\s*$/i,
      },
    },
    context_history: {
      slot: "context_history",
      ask: "Do you have any ongoing medical conditions or medications I should know about, and have you taken anything for this?",
      quickReplies: ["No conditions", "Yes, I have a condition", "Taking medication"],
    },
  },
};

const OPENING_QUESTION =
  "Hello, I'm CampusCare AI — an AI nurse triage assistant for KNUST students. I'll ask you a few short questions, one at a time, to work out how urgently you need to be seen. I'm not a doctor and I won't diagnose you, but I will make sure you're routed to the right level of care.\n\nTo start: what's troubling you today?";

/* ---------- red-flag matching ---------- */

function firstMatch(rules: RedFlagRule[], transcript: string) {
  for (const rule of rules) {
    if (rule.patterns.some((p) => p.test(transcript))) return rule;
  }
  return null;
}

/* ============================================================
   Contextual screening escalations

   Walks the transcript pairing each screening question with the reply
   it received. A reply that is not clearly a denial counts as a
   positive screen — which is how a bare "Yes" or "Sometimes" to the
   self-harm question gets caught despite containing no keywords.
   ============================================================ */

export interface ContextualEscalation {
  tier: RiskTier;
  condition: string;
  reason: string;
  protocol: string;
}

export function contextualEscalations(messages: ChatMessage[]): ContextualEscalation[] {
  const specs: QuestionSpec[] = [];
  for (const bank of Object.values(QUESTIONS)) {
    for (const spec of Object.values(bank)) {
      if (spec?.escalate) specs.push(spec);
    }
  }

  const hits: ContextualEscalation[] = [];

  messages.forEach((message, index) => {
    if (message.role !== "assistant") return;

    const spec = specs.find((s) => message.content.includes(s.ask));
    if (!spec?.escalate) return;

    const reply = messages.slice(index + 1).find((m) => m.role === "user");
    if (!reply) return;

    const answer = reply.content.trim();
    if (!answer) return;

    const denied =
      spec.escalate.negative.test(answer) || GENERIC_DENIAL.test(answer);
    if (denied) return;

    hits.push({
      tier: spec.escalate.tier,
      condition: spec.escalate.condition,
      reason: spec.escalate.reason,
      protocol: spec.escalate.protocol,
    });
  });

  return hits;
}

function transcriptOf(messages: ChatMessage[], userOnly = true) {
  return messages
    .filter((m) => (userOnly ? m.role === "user" : m.role !== "system"))
    .map((m) => m.content)
    .join("\n");
}

/* ============================================================
   Assessment construction
   ============================================================ */

function extractSymptoms(transcript: string): string[] {
  const vocabulary: [RegExp, string][] = [
    [/fever|temperature|chills|hot body/i, "Fever / chills"],
    [/head ?ache|migraine/i, "Headache"],
    [/cough/i, "Cough"],
    [/sore throat|throat pain/i, "Sore throat"],
    [/breath|wheez/i, "Breathing difficulty"],
    [/chest (pain|tight|pressure)/i, "Chest pain or tightness"],
    [/vomit/i, "Vomiting"],
    [/diarrho?ea|loose stool/i, "Diarrhoea"],
    [/nausea|feel like vomiting/i, "Nausea"],
    [/stomach|abdomen|belly/i, "Abdominal pain"],
    [/rash|itch/i, "Skin rash / itching"],
    [/dizz|light.?head|vertigo/i, "Dizziness"],
    [/weak|fatigue|tired|no energy/i, "Weakness / fatigue"],
    [/joint|muscle|body pain/i, "Joint or muscle pain"],
    [/urin|pee/i, "Urinary symptoms"],
    [/sleep|insomnia/i, "Sleep disturbance"],
    [/anxi|panic|stress|worry/i, "Anxiety / stress"],
    [/depress|low mood|sad/i, "Low mood"],
    [/bleed|blood/i, "Bleeding"],
    [/swell|swollen/i, "Swelling"],
    [/tooth|dental|gum/i, "Dental pain"],
    [/eye|vision|blurry/i, "Eye or vision symptoms"],
    [/back pain|waist/i, "Back pain"],
    [/injur|sprain|twist|fell|fall/i, "Injury"],
    [/appetite/i, "Reduced appetite"],
    [/sweat/i, "Sweating"],
  ];

  const found = vocabulary.filter(([p]) => p.test(transcript)).map(([, label]) => label);
  return found.length ? Array.from(new Set(found)) : ["Symptoms as described by student"];
}

function extractDuration(transcript: string): string {
  const patterns = [
    /(\d+)\s*(day|days)/i,
    /(\d+)\s*(week|weeks)/i,
    /(\d+)\s*(hour|hours)/i,
    /(\d+)\s*(month|months)/i,
    /(since )?(yesterday|today|this morning|last night|tonight)/i,
    /(a|one|two|three|four|five|six|seven)\s*(day|days|week|weeks)/i,
  ];
  for (const p of patterns) {
    const m = transcript.match(p);
    if (m) return m[0].replace(/^since /i, "").trim();
  }
  return "Not clearly stated";
}

function extractSeverityScore(transcript: string): number | null {
  const m = transcript.match(/\b([1-9]|10)\s*(?:out of|\/)\s*10\b/i);
  if (m) return Number(m[1]);
  if (/unbearable|excruciating|worst/i.test(transcript)) return 9;
  if (/severe|very bad|terrible/i.test(transcript)) return 8;
  if (/moderate|quite bad/i.test(transcript)) return 5;
  if (/mild|slight|not too bad|manageable/i.test(transcript)) return 3;
  return null;
}

function extractChiefComplaint(messages: ChatMessage[]): string {
  const firstUser = messages.find((m) => m.role === "user" && m.content.trim().length > 1);
  if (!firstUser) return "Not stated";
  const text = firstUser.content.trim().replace(/\s+/g, " ");
  return text.length > 160 ? `${text.slice(0, 159)}…` : text;
}

/**
 * Build a complete assessment from the transcript using the rule sets.
 * Also used as the fallback when the LLM path is unavailable.
 */
export function buildRuleAssessment(
  messages: ChatMessage[],
  profile: StudentProfile | null,
): TriageAssessment {
  const transcript = transcriptOf(messages, true);
  const fullTranscript = transcriptOf(messages, false);
  const { department, protocol } = categorise(transcript);

  const critical = firstMatch(RED_FLAG_RULES, transcript);
  const high = firstMatch(HIGH_RISK_RULES, transcript);
  const moderate = firstMatch(MODERATE_RISK_RULES, transcript);
  const profileHits = evaluateProfileEscalations(profile, transcript);
  const screenHits = contextualEscalations(messages);

  const severityScore = extractSeverityScore(transcript);
  const duration = extractDuration(transcript);
  const symptoms = extractSymptoms(transcript);

  /* ---- tier ---- */
  let tier: RiskTier = "low";
  if (moderate) tier = "moderate";
  if (high) tier = "high";
  if (critical) tier = "critical";
  if (severityScore !== null && severityScore >= 8) tier = maxTier(tier, "high");
  if (severityScore !== null && severityScore >= 5 && severityScore < 8) {
    tier = maxTier(tier, "moderate");
  }
  for (const hit of profileHits) tier = maxTier(tier, hit.tier);
  for (const hit of screenHits) tier = maxTier(tier, hit.tier);

  /* ---- reasoning (explainable AI) ---- */
  const reasoning: string[] = [];
  const primary = critical ?? high ?? moderate;
  /* A positive screen answer is the strongest signal we have — it beats
     keyword matching when choosing the headline and first-aid protocol. */
  const topScreen = screenHits.find((h) => h.tier === "critical") ?? screenHits[0];

  reasoning.push(
    `You reported: ${symptoms.join(", ").toLowerCase()}${
      duration !== "Not clearly stated" ? `, present for ${duration}` : ""
    }.`,
  );

  for (const hit of screenHits) {
    reasoning.push(`Positive safety screen — ${hit.condition}. ${hit.reason}`);
  }

  if (primary) reasoning.push(primary.reason);

  if (severityScore !== null) {
    reasoning.push(
      severityScore >= 8
        ? `You rated your symptoms around ${severityScore}/10. Pain or discomfort at this level is itself a triage escalator, independent of the cause.`
        : `You rated your symptoms around ${severityScore}/10, which sits in the ${
            severityScore >= 5 ? "moderate" : "mild"
          } range.`,
    );
  }

  for (const hit of profileHits) {
    reasoning.push(`Profile escalation — ${hit.matched}: ${hit.reason}`);
  }

  if (!profile || !profile.fullName) {
    reasoning.push(
      "No student health profile was on file, so this assessment could not be adjusted for allergies, existing conditions or current medications. Completing your profile improves accuracy.",
    );
  }

  if (/photo|image|picture|attached/i.test(fullTranscript)) {
    reasoning.push(
      "A photograph was reviewed as part of this triage. Images support but cannot replace physical examination.",
    );
  }

  if (tier === "low") {
    reasoning.push(
      "No red-flag features were identified in your answers, and the pattern is consistent with a mild, self-limiting problem that can reasonably be monitored at home first.",
    );
  }

  reasoning.push(
    "This is a triage-level assessment produced by an AI assistant, not a diagnosis. A clinician at the KNUST Students' Clinic must confirm the cause and any treatment.",
  );

  /* ---- first aid ---- */
  const activeProtocol = getProtocol(topScreen?.protocol ?? primary?.protocol ?? protocol);
  const firstAid = activeProtocol.steps.slice(0, 6);

  /* ---- escalation signs ---- */
  const escalationSigns = [
    "Difficulty breathing, or you cannot finish a sentence without stopping for breath",
    "Chest pain, pressure or tightness",
    "Fainting, collapse, confusion or a seizure",
    "New neck stiffness with fever, or bright light hurting your eyes",
    "A rash that does not fade when you press a clear glass against it",
    "Bleeding you cannot stop, or blood in vomit or stool",
    "Pain that becomes severe and unrelenting, or a rigid, board-like abdomen",
    "Any thoughts of harming yourself",
  ];

  /* ---- headline ---- */
  const headline =
    critical?.condition ??
    high?.condition ??
    moderate?.condition ??
    (symptoms.length > 1
      ? `Mild self-limiting illness — ${symptoms.slice(0, 2).join(" and ").toLowerCase()}`
      : "Mild self-limiting presentation");

  const meta = RISK_TIERS[tier];

  /* ---- confidence: falls as ambiguity rises ---- */
  const userTurns = messages.filter((m) => m.role === "user").length;
  let confidence = 55 + Math.min(userTurns, 7) * 4;
  if (primary) confidence += 8;
  if (profileHits.length) confidence += 5;
  if (severityScore !== null) confidence += 4;
  if (!profile?.fullName) confidence -= 8;
  confidence = Math.max(40, Math.min(93, confidence));

  return {
    riskTier: tier,
    headline,
    confidence,
    chiefComplaint: extractChiefComplaint(messages),
    duration,
    reportedSymptoms: symptoms,
    reasoning,
    firstAid,
    recommendedAction: meta.action,
    escalationSigns: tier === "critical" ? escalationSigns.slice(0, 4) : escalationSigns.slice(0, 6),
    suggestedDepartment:
      tier === "critical"
        ? "Emergency & Accident Unit"
        : profileHits.length && /mental|counsel/i.test(department)
          ? "Counselling & Mental Health Unit"
          : department || DEPARTMENTS[0],
    profileEscalation: profileHits.length ? profileHits.map((h) => h.matched).join("; ") : null,
    imageFindings: null,
  };
}

/* ============================================================
   Deterministic safety net over LLM output
   ============================================================ */

/**
 * Never let the model under-triage. If the transcript contains a red flag
 * the rule engine recognises, raise the tier and append the rule's reason.
 */
export function applySafetyNet(
  assessment: TriageAssessment,
  messages: ChatMessage[],
  profile: StudentProfile | null,
): TriageAssessment {
  const transcript = transcriptOf(messages, true);
  const critical = firstMatch(RED_FLAG_RULES, transcript);
  const high = firstMatch(HIGH_RISK_RULES, transcript);
  const profileHits = evaluateProfileEscalations(profile, transcript);

  let tier = assessment.riskTier;
  const extraReasoning: string[] = [];

  if (critical && tier !== "critical") {
    tier = "critical";
    extraReasoning.push(`Automatic safety escalation — ${critical.condition}. ${critical.reason}`);
  }
  if (high) {
    const raised = maxTier(tier, "high");
    if (raised !== tier) {
      tier = raised;
      extraReasoning.push(`Automatic safety escalation — ${high.condition}. ${high.reason}`);
    }
  }
  for (const hit of profileHits) {
    const raised = maxTier(tier, hit.tier);
    if (raised !== tier) {
      tier = raised;
      extraReasoning.push(`Profile escalation — ${hit.matched}: ${hit.reason}`);
    }
  }

  const protocolKey = critical?.protocol ?? high?.protocol ?? categorise(transcript).protocol;
  const firstAid =
    assessment.firstAid?.length >= 3 ? assessment.firstAid : getProtocol(protocolKey).steps.slice(0, 6);

  return {
    ...assessment,
    riskTier: tier,
    firstAid,
    recommendedAction:
      tier === assessment.riskTier ? assessment.recommendedAction : RISK_TIERS[tier].action,
    reasoning: [...(assessment.reasoning ?? []), ...extraReasoning],
    profileEscalation:
      assessment.profileEscalation ??
      (profileHits.length ? profileHits.map((h) => h.matched).join("; ") : null),
    suggestedDepartment:
      tier === "critical" ? "Emergency & Accident Unit" : assessment.suggestedDepartment,
    escalationSigns: assessment.escalationSigns?.length
      ? assessment.escalationSigns
      : ["Any worsening of your symptoms", "Difficulty breathing", "Fainting or confusion"],
  };
}

/* ============================================================
   Offline interviewer — one turn
   ============================================================ */

export function runOfflineTurn(
  messages: ChatMessage[],
  profile: StudentProfile | null,
): TriageApiResponse {
  const userMessages = messages.filter((m) => m.role === "user");

  /* ---- opening ---- */
  if (userMessages.length === 0) {
    return {
      kind: "question",
      message: OPENING_QUESTION,
      slotsFilled: [],
      progress: 0,
      quickReplies: ["I have a fever", "Bad headache", "Stomach pain", "Skin rash"],
      pendingSlot: "chief_complaint",
      engine: "offline",
    };
  }

  const transcript = transcriptOf(messages, true);

  /* ---- immediate red-flag stop ---- */
  const critical = firstMatch(RED_FLAG_RULES, transcript);
  const profileCritical = evaluateProfileEscalations(profile, transcript).some(
    (h) => h.tier === "critical",
  );

  if (critical || profileCritical) {
    const assessment = buildRuleAssessment(messages, profile);
    return {
      kind: "assessment",
      message: `I'm stopping the questions here. Based on what you've told me, this needs **immediate in-person emergency care** — not a routine appointment.\n\n${
        critical?.condition ?? "A feature in your health profile"
      } is a red flag I cannot safely assess remotely. I'm opening Emergency Mode with first-aid steps and the KNUST emergency contacts now.\n\nPlease get help to you rather than walking to the clinic alone.`,
      slotsFilled: INTAKE_SLOTS.map((s) => s.key),
      progress: 100,
      assessment,
      engine: "offline",
    };
  }

  /* ---- adaptive next question ---- */
  const slots = detectSlots(messages);
  const { category } = categorise(transcript);
  const bank = QUESTIONS[category];

  /* Slots this category can actually ask about, in intake order. */
  const candidates = INTAKE_SLOTS.map((s) => s.key).filter(
    (key) => bank[key] && !slots.includes(key),
  );

  /* ---------------------------------------------------------------
     Hard anti-loop guarantee.

     Even with answered-slot tracking, a legacy session (messages
     persisted before slots were recorded) could otherwise re-ask the
     previous question. Never repeat the question we just asked: if the
     top candidate is the one the last assistant turn already asked, and
     the student has since replied, drop it and move on.
     --------------------------------------------------------------- */
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const lastAssistantIndex = lastAssistant ? messages.lastIndexOf(lastAssistant) : -1;
  const repliedSinceLastQuestion =
    lastAssistantIndex >= 0 &&
    messages
      .slice(lastAssistantIndex + 1)
      .some((m) => m.role === "user" && m.content.trim().length > 0);

  let nextKey = candidates[0];
  if (nextKey && lastAssistant && repliedSinceLastQuestion) {
    const spec = bank[nextKey];
    const wouldRepeat =
      lastAssistant.slot === nextKey ||
      (spec ? lastAssistant.content.includes(spec.ask) : false);
    if (wouldRepeat) nextKey = candidates[1];
  }

  const nextSpec = nextKey ? bank[nextKey] : undefined;

  const enoughInfo = slots.length >= 6 || userMessages.length >= 7;

  if (!nextSpec || enoughInfo) {
    const assessment = buildRuleAssessment(messages, profile);
    const meta = RISK_TIERS[assessment.riskTier];
    return {
      kind: "assessment",
      message: `Thank you — that's everything I need.\n\nI've classified this as **${meta.label}**: ${meta.summary} ${meta.action}\n\nI've prepared your full triage summary with the clinical reasoning behind this decision, first-aid guidance, and your next step. Remember, this is triage guidance from an AI assistant — a clinician still needs to confirm it.`,
      slotsFilled: INTAKE_SLOTS.map((s) => s.key),
      progress: 100,
      assessment,
      engine: "offline",
    };
  }

  const lead = nextSpec.lead ? `${nextSpec.lead} ` : "";
  return {
    kind: "question",
    message: `${lead}${nextSpec.ask}`,
    slotsFilled: slots,
    progress: progressFromSlots(slots),
    quickReplies: nextSpec.quickReplies,
    pendingSlot: nextSpec.slot,
    engine: "offline",
  };
}

export { OPENING_QUESTION, KNUST };
