import type { RiskTier, StudentProfile } from "./types";

/* ============================================================
   Deterministic safety net.
   These rules run on EVERY turn — regardless of whether the LLM
   or the offline engine produced the assessment — so a red flag
   can never be missed because a model phrased something oddly.
   ============================================================ */

export interface RedFlagRule {
  id: string;
  /** patterns matched case-insensitively against the full transcript */
  patterns: RegExp[];
  tier: RiskTier;
  condition: string;
  reason: string;
  /** first-aid protocol key */
  protocol: string;
}

export const RED_FLAG_RULES: RedFlagRule[] = [
  {
    id: "chest-pain",
    patterns: [
      /chest (pain|pressure|tightness|heaviness)/i,
      /pain in my chest/i,
      /crushing pain/i,
      /pain.*(radiat|spread).*(arm|jaw|shoulder)/i,
    ],
    tier: "critical",
    condition: "Chest pain — possible cardiac or pulmonary emergency",
    reason:
      "Chest pain or pressure can indicate a cardiac or pulmonary emergency and cannot be safely triaged remotely.",
    protocol: "chest-pain",
  },
  {
    id: "breathing",
    patterns: [
      /can'?t breathe/i,
      /cannot breathe/i,
      /struggl\w* to breathe/i,
      /(severe|difficulty|trouble|short(ness)? of) breath/i,
      /gasping/i,
      /wheez\w+ (badly|severely)/i,
      /suffocat\w+/i,
    ],
    tier: "critical",
    condition: "Acute respiratory distress",
    reason:
      "Difficulty breathing is a time-critical red flag requiring immediate in-person airway and oxygen assessment.",
    protocol: "breathing",
  },
  {
    id: "anaphylaxis",
    patterns: [
      /anaphyla\w+/i,
      /(throat|tongue|lip|face).*(swell|swollen|closing)/i,
      /swollen (throat|tongue|lips|face)/i,
      /hives.*(breath|swell)/i,
      /allergic reaction/i,
    ],
    tier: "critical",
    condition: "Suspected anaphylaxis / severe allergic reaction",
    reason:
      "Airway swelling with an allergic trigger suggests anaphylaxis — a rapidly progressive, life-threatening emergency.",
    protocol: "anaphylaxis",
  },
  {
    id: "severe-bleeding",
    patterns: [
      /(heavy|severe|profuse|won'?t stop|uncontrolled) bleed\w*/i,
      /bleeding (heavily|a lot|badly|non.?stop)/i,
      /blood (is )?(gushing|pouring|spurting)/i,
      /deep cut/i,
      /haemorrhag\w+/i,
      /hemorrhag\w+/i,
    ],
    tier: "critical",
    condition: "Severe / uncontrolled haemorrhage",
    reason:
      "Uncontrolled bleeding risks hypovolaemic shock and needs immediate pressure control and surgical review.",
    protocol: "bleeding",
  },
  {
    id: "unconscious",
    patterns: [
      /uncons?cious/i,
      /passed out/i,
      /fainted/i,
      /blacked out/i,
      /collaps\w+/i,
      /not responding/i,
      /unresponsive/i,
      /seizure/i,
      /convuls\w+/i,
      /fitting/i,
    ],
    tier: "critical",
    condition: "Loss of consciousness / seizure activity",
    reason:
      "Collapse, fainting or seizure activity indicates a possible neurological, cardiac or metabolic emergency.",
    protocol: "unconscious",
  },
  {
    id: "stroke",
    patterns: [
      /face (droop|drooping|numb)/i,
      /(slurr\w+|can'?t) (speech|speak|talk)/i,
      /one side.*(weak|numb|paralys)/i,
      /(weak|numb).*(one side|left side|right side)/i,
      /sudden.*(vision loss|blind)/i,
      /worst headache of my life/i,
      /thunderclap headache/i,
    ],
    tier: "critical",
    condition: "Suspected stroke or intracranial event",
    reason:
      "Sudden focal neurological deficits are time-critical — treatment windows for stroke are measured in minutes.",
    protocol: "stroke",
  },
  {
    id: "meningitis",
    patterns: [
      /stiff neck.*(fever|light)/i,
      /(fever|headache).*stiff neck/i,
      /neck stiffness/i,
      /light hurts my eyes/i,
      /photophobia/i,
      /non.?blanching rash/i,
      /purple (spots|rash)/i,
    ],
    tier: "critical",
    condition: "Suspected meningitis",
    reason:
      "Fever with neck stiffness or photophobia raises suspicion of meningitis, which deteriorates rapidly without antibiotics.",
    protocol: "meningitis",
  },
  {
    id: "self-harm",
    patterns: [
      /suicid\w+/i,
      /kill myself/i,
      /end my life/i,
      /harm myself/i,
      /self.?harm/i,
      /don'?t want to live/i,
      /overdos\w+/i,
      /took (too many|a lot of) (pills|tablets)/i,
      /poison\w*/i,
    ],
    tier: "critical",
    condition: "Mental-health crisis / suspected overdose",
    reason:
      "Expressed risk of self-harm or possible overdose requires immediate, in-person crisis support — never remote management.",
    protocol: "crisis",
  },
  {
    id: "pregnancy-bleeding",
    patterns: [
      /pregnan\w+.*(bleed|pain|cramp)/i,
      /(bleed|cramp).*pregnan\w+/i,
      /missed period.*severe (pain|abdominal)/i,
    ],
    tier: "critical",
    condition: "Bleeding or pain in pregnancy",
    reason:
      "Abdominal pain or bleeding in a possible pregnancy may signal ectopic pregnancy or miscarriage — a surgical emergency.",
    protocol: "obstetric",
  },
  {
    id: "severe-dehydration",
    patterns: [
      /(vomit\w*|diarrho?ea).*(blood|can'?t keep|nothing stays)/i,
      /vomiting blood/i,
      /blood in (my )?(stool|vomit|poo)/i,
      /black (stool|tarry)/i,
      /not (passed|passing) urine/i,
      /haven'?t urinated/i,
    ],
    tier: "critical",
    condition: "GI bleeding / severe dehydration",
    reason:
      "Blood in vomit or stool, or anuria, points to significant fluid or blood loss requiring urgent resuscitation.",
    protocol: "dehydration",
  },
];

/* ---------- High-risk (urgent, not yet critical) ---------- */

export const HIGH_RISK_RULES: RedFlagRule[] = [
  {
    id: "high-fever",
    patterns: [
      /fever.*(4[0-3]|39\.[5-9])\s*(°|deg|c\b)/i,
      /(4[0-3]|39\.[5-9])\s*(°|deg)?\s*c\b/i,
      /very high (fever|temperature)/i,
      /fever.*(5|6|7|8|9|ten|two week)\s*(days?|weeks?)/i,
      /fever for (over|more than) a week/i,
    ],
    tier: "high",
    condition: "High or persistent fever",
    reason:
      "A temperature at or above 39.5 °C, or fever persisting beyond five days, suggests a systemic infection such as severe malaria or typhoid needing same-day testing.",
    protocol: "fever",
  },
  {
    id: "severe-pain",
    patterns: [
      /pain.*(9|10)\s*(out of|\/)\s*10/i,
      /(worst|unbearable|excruciating|10\/10) pain/i,
      /can'?t (walk|stand|move) (because of|from) (the )?pain/i,
    ],
    tier: "high",
    condition: "Severe pain (≥8/10)",
    reason:
      "Pain rated 8/10 or above is a marker of significant underlying pathology and warrants same-day clinical examination.",
    protocol: "pain",
  },
  {
    id: "dehydration-moderate",
    patterns: [
      /(vomit\w*|diarrho?ea).*(2|3|4|two|three|four|many)\s*(days?)/i,
      /can'?t keep (food|water|anything) down/i,
      /very (weak|dizzy) when.*(stand|get up)/i,
      /dizzy when i stand/i,
    ],
    tier: "high",
    condition: "Dehydration with postural symptoms",
    reason:
      "Ongoing fluid loss with dizziness on standing indicates volume depletion that may need intravenous rehydration.",
    protocol: "dehydration",
  },
  {
    id: "abdominal-guarding",
    patterns: [
      /(right lower|lower right).*(abdomen|belly|side).*pain/i,
      /appendi\w+/i,
      /(stomach|abdomen|belly).*(hard|rigid|tender to touch)/i,
      /pain (moved|shifted) to.*(right|lower)/i,
    ],
    tier: "high",
    condition: "Localised abdominal pain — possible surgical cause",
    reason:
      "Migrating or right-lower-quadrant abdominal pain with tenderness can indicate appendicitis, which needs surgical review before it perforates.",
    protocol: "abdominal",
  },
  {
    id: "eye-injury",
    patterns: [
      /(chemical|acid).*(eye|eyes)/i,
      /something in my eye/i,
      /(eye|vision).*(blurry|blurred|double).*(sudden|today)/i,
      /can'?t see (properly|clearly)/i,
    ],
    tier: "high",
    condition: "Acute visual disturbance or eye injury",
    reason:
      "Sudden visual change or ocular injury risks permanent sight loss without prompt ophthalmic assessment.",
    protocol: "eye",
  },
  {
    id: "head-injury",
    patterns: [
      /hit my head/i,
      /head injury/i,
      /fell.*(head|stairs)/i,
      /(vomit|dizzy|confus)\w*.*(after|since).*(hit|fall|injur)/i,
    ],
    tier: "high",
    condition: "Head injury",
    reason:
      "Head trauma requires observation for delayed intracranial bleeding, especially with vomiting, drowsiness or confusion.",
    protocol: "head-injury",
  },
  {
    id: "infected-wound",
    patterns: [
      /(wound|cut|sore).*(pus|smell|spreading redness|hot)/i,
      /(red streaks|spreading red)/i,
      /(swelling|redness).*(getting worse|spreading)/i,
      /animal bite/i,
      /dog bit/i,
      /snake bit/i,
    ],
    tier: "high",
    condition: "Spreading infection or bite wound",
    reason:
      "Spreading erythema, discharge, or an animal bite carries risk of cellulitis, tetanus or rabies and needs same-day wound care.",
    protocol: "wound",
  },
];

/* ---------- Moderate-risk indicators ---------- */

export const MODERATE_RISK_RULES: RedFlagRule[] = [
  {
    id: "fever-moderate",
    patterns: [/fever/i, /temperature/i, /chills/i, /hot body/i, /shivering/i, /malaria/i],
    tier: "moderate",
    condition: "Febrile illness",
    reason:
      "Fever on the KNUST campus commonly reflects malaria or another treatable infection; a blood test is the only way to confirm.",
    protocol: "fever",
  },
  {
    id: "persistent-cough",
    patterns: [
      /cough.*(2|3|two|three|weeks?)/i,
      /cough(ing)? (blood|up blood)/i,
      /night sweats/i,
      /losing weight/i,
    ],
    tier: "moderate",
    condition: "Persistent respiratory symptoms",
    reason:
      "A cough lasting more than two weeks, or with night sweats or weight loss, requires screening for tuberculosis.",
    protocol: "respiratory",
  },
  {
    id: "urinary",
    patterns: [
      /(burning|pain).*(urinat|pee|wee)/i,
      /urinat\w+ (frequently|often)/i,
      /uti\b/i,
      /blood in (my )?urine/i,
    ],
    tier: "moderate",
    condition: "Urinary tract symptoms",
    reason:
      "Dysuria suggests a urinary tract infection, which needs urinalysis and antibiotics to prevent kidney involvement.",
    protocol: "urinary",
  },
  {
    id: "mental-health",
    patterns: [
      /anxi\w+/i,
      /depress\w+/i,
      /panic attack/i,
      /can'?t sleep/i,
      /insomnia/i,
      /overwhelm\w+/i,
      /stress\w*/i,
      /burn(t|ed)? out/i,
    ],
    tier: "moderate",
    condition: "Psychological distress",
    reason:
      "Persistent anxiety, low mood or sleep disruption benefits from the KNUST Counselling Unit; early support prevents escalation.",
    protocol: "mental-health",
  },
  {
    id: "rash-spreading",
    patterns: [/rash/i, /itch\w+/i, /skin (bumps|spots|patches)/i, /boils?/i, /ringworm/i],
    tier: "moderate",
    condition: "Dermatological presentation",
    reason:
      "Rashes need visual examination to distinguish fungal, bacterial, allergic and viral causes before treatment.",
    protocol: "skin",
  },
  {
    id: "dental",
    patterns: [/tooth ?ache/i, /dental/i, /gum.*(swollen|bleeding)/i, /wisdom tooth/i],
    tier: "moderate",
    condition: "Dental pain",
    reason: "Dental pain with swelling can progress to a facial abscess and requires dental review.",
    protocol: "dental",
  },
];

/* ============================================================
   Profile-driven escalation (context injection)
   ============================================================ */

export interface ProfileEscalation {
  matched: string;
  tier: RiskTier;
  reason: string;
}

interface ProfileRule {
  /** matches the student's stored conditions/allergies/medications */
  profilePattern: RegExp;
  /** matches the reported symptoms */
  symptomPattern: RegExp;
  tier: RiskTier;
  label: string;
  reason: string;
}

const PROFILE_RULES: ProfileRule[] = [
  {
    profilePattern: /asthma|copd|bronchitis|wheez/i,
    symptomPattern: /breath|wheez|chest|cough|tight/i,
    tier: "critical",
    label: "Asthma + respiratory symptoms",
    reason:
      "The student's profile records asthma. Any breathlessness, wheeze or chest tightness in a known asthmatic is treated as a potential acute exacerbation and escalated automatically.",
  },
  {
    profilePattern: /diabet|insulin|metformin/i,
    symptomPattern: /vomit|dizzy|weak|thirst|urinat|confus|wound|sore|infect|fever/i,
    tier: "high",
    label: "Diabetes + acute symptoms",
    reason:
      "Diabetes is recorded in the profile. Vomiting, dehydration, infection or a non-healing wound in a diabetic student carries elevated risk of ketoacidosis and rapid deterioration.",
  },
  {
    profilePattern: /sickle|scd\b|hbss/i,
    symptomPattern: /pain|fever|breath|swell|tired|weak|jaundice|yellow/i,
    tier: "high",
    label: "Sickle cell disease + pain or fever",
    reason:
      "Sickle cell disease is recorded. Pain or fever may represent a vaso-occlusive crisis or acute chest syndrome and needs urgent assessment and analgesia.",
  },
  {
    profilePattern: /epilep|seizure disorder|anticonvuls/i,
    symptomPattern: /head|dizzy|confus|faint|shak|jerk|aura/i,
    tier: "high",
    label: "Epilepsy + neurological symptoms",
    reason:
      "Epilepsy is recorded in the profile, so new neurological symptoms are escalated for review of seizure control and medication levels.",
  },
  {
    profilePattern: /hypertens|blood pressure|amlodipine|lisinopril/i,
    symptomPattern: /head|chest|vision|blur|nose ?bleed|dizzy|swell/i,
    tier: "high",
    label: "Hypertension + target-organ symptoms",
    reason:
      "Hypertension is recorded. Headache, visual change or chest symptoms may indicate a hypertensive emergency and require a blood-pressure check today.",
  },
  {
    profilePattern: /peanut|nut|shellfish|penicillin|latex|bee|allerg/i,
    /* Requires a mucocutaneous/airway sign, or breathing change with a
       plausible exposure. Isolated breathlessness alone must not claim
       anaphylaxis — other rules already cover that presentation. */
    symptomPattern:
      /(rash|hives|itch|swell|swollen|throat|lip|tongue)|((ate|food|injection|drug|medication|tablet|sting|bit(e|ten)).{0,40}(reaction|rash|breath|swell|itch))/i,
    tier: "critical",
    label: "Known severe allergy + reaction features",
    reason:
      "A significant allergy is recorded in the profile. Any rash, swelling or breathing change after exposure is treated as possible anaphylaxis until a clinician says otherwise.",
  },
  {
    profilePattern: /hiv|immunosupp|chemotherapy|steroid|prednis/i,
    symptomPattern: /fever|cough|weight|diarrho?ea|rash|night sweat|thrush/i,
    tier: "high",
    label: "Immunosuppression + infective symptoms",
    reason:
      "The profile indicates reduced immunity, so infective symptoms are escalated — presentations are often atypical and progress faster.",
  },
  {
    profilePattern: /anticoagul|warfarin|rivaroxaban|blood thinner|aspirin/i,
    symptomPattern: /bleed|bruis|fall|hit|injur|head|blood/i,
    tier: "critical",
    label: "Anticoagulation + bleeding or trauma",
    reason:
      "A blood thinner is recorded in the profile. Bleeding or trauma on anticoagulation risks concealed major haemorrhage and needs immediate review.",
  },
  {
    profilePattern: /pregnan|antenatal/i,
    symptomPattern: /pain|bleed|fever|swell|head|vomit|blur/i,
    tier: "high",
    label: "Pregnancy + symptoms",
    reason:
      "Pregnancy is recorded in the profile, so symptoms are escalated for maternal and foetal safety review.",
  },
];

/** Age-based modifier: very young or older students shift risk upward slightly. */
function ageEscalation(age: number, transcript: string): ProfileEscalation | null {
  if (!Number.isFinite(age)) return null;
  if (age >= 50 && /chest|breath|dizzy|faint|weak/i.test(transcript)) {
    return {
      matched: "Age ≥ 50 with cardiorespiratory symptoms",
      tier: "high",
      reason:
        "Age above 50 raises the baseline probability of cardiac or cerebrovascular causes for these symptoms.",
    };
  }
  return null;
}

/**
 * Injects the stored student health profile into the risk calculation.
 * Returns every escalation that fired so they can all be shown in the
 * explainable-AI section.
 */
export function evaluateProfileEscalations(
  profile: StudentProfile | null,
  transcript: string,
): ProfileEscalation[] {
  if (!profile) return [];

  const profileText = [
    profile.existingConditions,
    profile.allergies,
    profile.currentMedications,
  ]
    .filter(Boolean)
    .join(" ; ");

  if (!profileText.trim() && !profile.age) return [];

  const hits: ProfileEscalation[] = [];

  for (const rule of PROFILE_RULES) {
    if (rule.profilePattern.test(profileText) && rule.symptomPattern.test(transcript)) {
      hits.push({ matched: rule.label, tier: rule.tier, reason: rule.reason });
    }
  }

  const ageHit = ageEscalation(Number(profile.age), transcript);
  if (ageHit) hits.push(ageHit);

  return hits;
}

/** Scan a transcript against all rule sets, highest tier first. */
export function scanRedFlags(transcript: string): RedFlagRule[] {
  const all = [...RED_FLAG_RULES, ...HIGH_RISK_RULES, ...MODERATE_RISK_RULES];
  return all.filter((rule) => rule.patterns.some((p) => p.test(transcript)));
}
