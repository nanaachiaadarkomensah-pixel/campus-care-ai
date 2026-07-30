/* ============================================================
   First-aid protocols.
   Keyed by the `protocol` field on clinical rules so the
   Emergency screen can render condition-specific instructions.
   ============================================================ */

export interface FirstAidProtocol {
  key: string;
  title: string;
  /** rendered in the red emergency banner */
  urgency: string;
  steps: string[];
  doNot: string[];
  /** which emergency number to surface first */
  primaryContact: "clinic" | "ambulance" | "counselling";
}

export const FIRST_AID: Record<string, FirstAidProtocol> = {
  "chest-pain": {
    key: "chest-pain",
    title: "Chest Pain / Suspected Cardiac Event",
    urgency: "Do not walk to the clinic alone. Get help to you.",
    steps: [
      "Stop all activity immediately and sit down, leaning back at about 45°.",
      "Loosen tight clothing around the chest and neck.",
      "Call the KNUST emergency line now and stay on the line.",
      "Ask someone nearby to stay with you until help arrives — do not be alone.",
      "If you have been prescribed GTN spray or tablets, take them as directed.",
      "If you become unresponsive and someone is present, they should start CPR and shout for help.",
    ],
    doNot: [
      "Do not drive yourself or ride a motorbike to the hospital.",
      "Do not eat or drink anything.",
      "Do not dismiss the pain because you are young.",
    ],
    primaryContact: "ambulance",
  },
  breathing: {
    key: "breathing",
    title: "Severe Breathing Difficulty",
    urgency: "Airway emergency — call for help before anything else.",
    steps: [
      "Sit upright and lean slightly forward — do not lie flat.",
      "Call the KNUST emergency line immediately.",
      "If you have a reliever inhaler (blue, salbutamol): 1 puff every 30–60 seconds, up to 10 puffs.",
      "Breathe slowly in through the nose and out through pursed lips.",
      "Move to fresh, cool air and away from smoke, dust or fumes.",
      "Stay with another person who can call again if you deteriorate.",
    ],
    doNot: [
      "Do not lie down flat.",
      "Do not wait to see if it improves on its own.",
      "Do not take someone else's prescription inhaler if you do not know what it is.",
    ],
    primaryContact: "ambulance",
  },
  anaphylaxis: {
    key: "anaphylaxis",
    title: "Suspected Anaphylaxis (Severe Allergic Reaction)",
    urgency: "Minutes matter. Adrenaline first, then call.",
    steps: [
      "If you carry an adrenaline auto-injector (EpiPen), use it NOW into the outer thigh — through clothing is fine.",
      "Call the KNUST emergency line immediately after giving adrenaline.",
      "Lie flat with legs raised. If breathing is hard, sit up. If vomiting, lie on your side.",
      "Remove the trigger if you can (stop the medication, remove the sting, stop eating).",
      "If there is no improvement after 5 minutes, use a second auto-injector if available.",
      "Do not stand up or walk around, even if you start to feel better.",
    ],
    doNot: [
      "Do not stand or walk — this can cause sudden collapse.",
      "Do not rely on antihistamines alone for airway swelling.",
      "Do not go home after symptoms settle — rebound reactions occur hours later.",
    ],
    primaryContact: "ambulance",
  },
  bleeding: {
    key: "bleeding",
    title: "Severe Bleeding",
    urgency: "Control the bleeding, then get to the Emergency Unit.",
    steps: [
      "Apply firm, direct pressure over the wound with the cleanest cloth available.",
      "Keep pressing continuously for at least 10 minutes — do not lift to check.",
      "Raise the injured part above the level of the heart if possible.",
      "If blood soaks through, add more cloth on top — do not remove the first layer.",
      "Call the KNUST emergency line and get transport to the Emergency & Accident Unit.",
      "Lie down and keep warm; watch for pale skin, sweating or light-headedness.",
    ],
    doNot: [
      "Do not use a tourniquet unless bleeding is life-threatening from a limb and nothing else works.",
      "Do not remove any embedded object — pad around it instead.",
      "Do not apply herbs, powders or toothpaste to the wound.",
    ],
    primaryContact: "ambulance",
  },
  unconscious: {
    key: "unconscious",
    title: "Collapse, Fainting or Seizure",
    urgency: "Protect the airway and the head.",
    steps: [
      "If the person is unresponsive but breathing, roll them into the recovery position on their side.",
      "Call the KNUST emergency line immediately.",
      "During a seizure: clear hard objects away, cushion the head, and time the seizure.",
      "After the seizure stops, place them on their side and stay with them.",
      "If they are not breathing normally, begin chest compressions at 100–120 per minute.",
      "Note the time it started — clinicians will need this.",
    ],
    doNot: [
      "Do not put anything in the mouth during a seizure.",
      "Do not restrain the limbs.",
      "Do not give food or water until they are fully alert.",
    ],
    primaryContact: "ambulance",
  },
  stroke: {
    key: "stroke",
    title: "Suspected Stroke — Act F.A.S.T.",
    urgency: "Treatment windows are measured in minutes.",
    steps: [
      "FACE — has the face fallen on one side? Can they smile?",
      "ARMS — can they raise both arms and keep them there?",
      "SPEECH — is speech slurred or muddled?",
      "TIME — if any of these are present, call the KNUST emergency line right now.",
      "Note the exact time symptoms began and tell the clinicians.",
      "Keep the person sitting still and supported; do not let them walk.",
    ],
    doNot: [
      "Do not give aspirin, food or drink.",
      "Do not wait to see if the weakness resolves.",
      "Do not let them sleep it off.",
    ],
    primaryContact: "ambulance",
  },
  meningitis: {
    key: "meningitis",
    title: "Suspected Meningitis",
    urgency: "Rapidly progressive infection — go now.",
    steps: [
      "Go to the Emergency & Accident Unit immediately — do not wait for OPD hours.",
      "Move to a dim, quiet room while arranging transport.",
      "Do the glass test: press a clear glass on any rash. If the spots do not fade, treat as an emergency.",
      "Take paracetamol for the fever if you can swallow safely.",
      "Have someone accompany you — confusion or drowsiness can develop quickly.",
      "Tell staff on arrival that you have fever with neck stiffness.",
    ],
    doNot: [
      "Do not stay in the hall hoping it will pass.",
      "Do not take leftover antibiotics before assessment.",
    ],
    primaryContact: "ambulance",
  },
  crisis: {
    key: "crisis",
    title: "Mental Health Crisis / Suspected Overdose",
    urgency: "You do not have to handle this alone. Help is available right now.",
    steps: [
      "If you have taken any substance or overdose, call the emergency line immediately and keep the packaging.",
      "Contact the KNUST Counselling Centre or the Students' Clinic now — walk-in support is available.",
      "Tell one person you trust where you are, right now — a roommate, friend, hall tutor or family member.",
      "Stay with someone. Do not remain alone while you feel this way.",
      "Move away from anything you could use to harm yourself and ask someone to hold it for you.",
      "If the feelings are overwhelming and immediate, go to the Emergency & Accident Unit.",
    ],
    doNot: [
      "Do not use alcohol or other substances to cope.",
      "Do not wait until it gets worse to ask for help.",
    ],
    primaryContact: "counselling",
  },
  obstetric: {
    key: "obstetric",
    title: "Bleeding or Severe Pain in Possible Pregnancy",
    urgency: "Possible surgical emergency — attend immediately.",
    steps: [
      "Go to the Emergency & Accident Unit now, accompanied if possible.",
      "Keep note of the amount of bleeding (how many pads and how quickly).",
      "Lie down on your left side and rest while transport is arranged.",
      "Do not eat or drink, in case surgery is required.",
      "Call the KNUST emergency line if pain is severe, you feel faint, or bleeding is heavy.",
    ],
    doNot: [
      "Do not take painkillers other than paracetamol.",
      "Do not wait for the pain to settle.",
    ],
    primaryContact: "ambulance",
  },
  dehydration: {
    key: "dehydration",
    title: "Severe Fluid Loss / GI Bleeding",
    urgency: "Attend the clinic today for assessment and possible IV fluids.",
    steps: [
      "Start oral rehydration salts (ORS) — sip small amounts every few minutes.",
      "If you cannot keep any fluids down, go to the clinic for intravenous fluids.",
      "Keep a note of how often you are passing urine and its colour.",
      "Bring a sample or a photograph if there is blood in stool or vomit.",
      "Avoid solid food until vomiting settles, then start with plain rice or bread.",
    ],
    doNot: [
      "Do not take anti-diarrhoeal tablets if you have fever or blood in the stool.",
      "Do not drink only sugary soft drinks — they worsen diarrhoea.",
    ],
    primaryContact: "clinic",
  },
  fever: {
    key: "fever",
    title: "Fever Management",
    urgency: "Get a malaria test — do not self-treat blindly.",
    steps: [
      "Take paracetamol 1 g every 6 hours as needed (maximum 4 g in 24 hours).",
      "Drink 2–3 litres of water or ORS across the day.",
      "Tepid-sponge and use a fan; wear light clothing.",
      "Get a malaria rapid test at the clinic laboratory — fever in Kumasi should always be tested.",
      "Rest and avoid strenuous activity or lectures until the fever settles.",
      "Return immediately if you develop neck stiffness, confusion, a rash or breathlessness.",
    ],
    doNot: [
      "Do not take leftover or shared antimalarials without a test.",
      "Do not exceed 4 g of paracetamol in 24 hours.",
      "Do not layer on heavy blankets during chills.",
    ],
    primaryContact: "clinic",
  },
  pain: {
    key: "pain",
    title: "Severe Pain",
    urgency: "Needs same-day examination.",
    steps: [
      "Take paracetamol as directed, and ibuprofen with food if you have no stomach or kidney problems.",
      "Rest the affected area and avoid the movement that triggers the pain.",
      "Apply a cold pack for 15 minutes for injury-related pain, or warmth for cramping pain.",
      "Attend the clinic today for examination — severe pain needs a cause identified.",
      "Note what makes it better or worse; this helps the clinician.",
    ],
    doNot: [
      "Do not take ibuprofen if you have a stomach ulcer, kidney disease or dengue-like fever.",
      "Do not mask worsening pain with escalating painkillers.",
    ],
    primaryContact: "clinic",
  },
  abdominal: {
    key: "abdominal",
    title: "Abdominal Pain — Possible Surgical Cause",
    urgency: "Attend the clinic today. Do not eat.",
    steps: [
      "Stop eating and drinking in case surgery is required — sip only if advised.",
      "Do not apply heat to the abdomen.",
      "Take paracetamol only; avoid ibuprofen.",
      "Attend the clinic today for abdominal examination and blood tests.",
      "Go immediately if the pain becomes constant, the abdomen becomes rigid, or you develop fever and vomiting.",
    ],
    doNot: [
      "Do not take laxatives or enemas.",
      "Do not take ibuprofen or aspirin.",
      "Do not delay overnight if the pain is worsening.",
    ],
    primaryContact: "clinic",
  },
  eye: {
    key: "eye",
    title: "Eye Injury or Sudden Visual Change",
    urgency: "Sight-threatening — attend the Eye Clinic today.",
    steps: [
      "For chemical exposure: irrigate the eye with clean running water for a full 20 minutes immediately.",
      "Do not rub the eye.",
      "Cover the eye loosely with a clean pad; do not press on it.",
      "Remove contact lenses if you can do so safely.",
      "Attend the KNUST Eye Clinic or Emergency Unit today.",
    ],
    doNot: [
      "Do not attempt to remove anything embedded in the eye.",
      "Do not use leftover eye drops or traditional remedies.",
      "Do not drive with impaired vision.",
    ],
    primaryContact: "clinic",
  },
  "head-injury": {
    key: "head-injury",
    title: "Head Injury Observation",
    urgency: "Needs assessment and 24-hour observation.",
    steps: [
      "Rest quietly and apply a cold pack to any swelling for 15 minutes.",
      "Have someone stay with you and check on you for the next 24 hours.",
      "Take paracetamol only — avoid ibuprofen and aspirin.",
      "Attend the clinic today for a neurological check.",
      "Go to the Emergency Unit immediately for repeated vomiting, worsening headache, drowsiness, confusion, unequal pupils, fluid from the nose or ear, or any weakness.",
    ],
    doNot: [
      "Do not drink alcohol.",
      "Do not return to sport or heavy training until cleared.",
      "Do not sleep alone tonight.",
    ],
    primaryContact: "clinic",
  },
  wound: {
    key: "wound",
    title: "Wound Care / Bite",
    urgency: "Same-day wound review — infection and tetanus risk.",
    steps: [
      "Wash the wound under clean running water with soap for at least 5 minutes (15 minutes for animal bites).",
      "Pat dry and cover with a clean, dry dressing.",
      "Attend the clinic today — you may need antibiotics, a tetanus booster, or rabies prophylaxis.",
      "Mark the edge of any spreading redness with a pen so change can be tracked.",
      "Keep the area raised and rested where possible.",
    ],
    doNot: [
      "Do not apply herbs, engine oil, powders or toothpaste.",
      "Do not close a bite wound tightly with plaster.",
      "Do not ignore an animal bite — rabies is fatal once symptoms start.",
    ],
    primaryContact: "clinic",
  },
  respiratory: {
    key: "respiratory",
    title: "Persistent Cough",
    urgency: "Needs TB screening if longer than two weeks.",
    steps: [
      "Book a clinic appointment for a chest examination and TB screening.",
      "Stay hydrated; warm honey and lemon eases throat irritation.",
      "Avoid smoke, dust and shared enclosed spaces where possible.",
      "Cover your cough and wash hands to protect roommates.",
      "Return sooner if you cough blood, lose weight, or develop night sweats or breathlessness.",
    ],
    doNot: [
      "Do not take antibiotics without assessment.",
      "Do not suppress a productive cough with sedating syrups.",
    ],
    primaryContact: "clinic",
  },
  urinary: {
    key: "urinary",
    title: "Urinary Symptoms",
    urgency: "Book a clinic appointment for urinalysis.",
    steps: [
      "Drink 2–3 litres of water across the day.",
      "Take paracetamol for discomfort.",
      "Book an appointment for urinalysis and antibiotics if indicated.",
      "Avoid caffeine, alcohol and very spicy food until symptoms settle.",
      "Go urgently if you develop fever, back or flank pain, or vomiting — this suggests kidney involvement.",
    ],
    doNot: [
      "Do not take a partial course of leftover antibiotics.",
      "Do not hold urine for long periods.",
    ],
    primaryContact: "clinic",
  },
  "mental-health": {
    key: "mental-health",
    title: "Psychological Support",
    urgency: "Support is confidential and available on campus.",
    steps: [
      "Book a session with the KNUST Counselling Centre — it is free and confidential for students.",
      "Keep a regular sleep window, even during exam pressure.",
      "Try box breathing when overwhelmed: in for 4, hold 4, out for 4, hold 4 — for 2 minutes.",
      "Tell one trusted person how you are feeling this week.",
      "Reduce caffeine and late-night screen use, which worsen anxiety and insomnia.",
      "Seek help immediately if you begin to have thoughts of harming yourself.",
    ],
    doNot: [
      "Do not use alcohol or unprescribed sedatives to sleep.",
      "Do not isolate yourself from friends and study groups.",
    ],
    primaryContact: "counselling",
  },
  skin: {
    key: "skin",
    title: "Skin Rash Care",
    urgency: "Needs visual examination for accurate treatment.",
    steps: [
      "Keep the area clean and dry; pat rather than rub after washing.",
      "Avoid scratching — trim nails and cover the area lightly if needed.",
      "Use an unscented emollient; stop any new soap, cream or detergent you recently started.",
      "Book a clinic appointment — bring the photograph you uploaded here.",
      "Return urgently if it spreads rapidly, blisters, becomes painful, or you develop a fever.",
    ],
    doNot: [
      "Do not apply steroid creams to an undiagnosed rash.",
      "Do not use skin-bleaching products or unlabelled creams.",
    ],
    primaryContact: "clinic",
  },
  dental: {
    key: "dental",
    title: "Dental Pain",
    urgency: "Book the Dental Clinic — swelling can spread quickly.",
    steps: [
      "Rinse with warm salt water (half a teaspoon in a glass) three times a day.",
      "Take paracetamol, and ibuprofen with food if suitable for you.",
      "Avoid very hot, cold or sugary food on that side.",
      "Book the KNUST Dental Clinic as soon as possible.",
      "Go urgently if there is facial swelling, difficulty swallowing or opening the mouth, or fever.",
    ],
    doNot: [
      "Do not place aspirin directly on the gum.",
      "Do not ignore facial swelling — it can compromise the airway.",
    ],
    primaryContact: "clinic",
  },
  general: {
    key: "general",
    title: "General Self-Care",
    urgency: "Monitor and review if symptoms change.",
    steps: [
      "Rest, and drink 2–3 litres of fluid across the day.",
      "Eat light, regular meals even if your appetite is reduced.",
      "Take paracetamol as directed for pain or fever.",
      "Keep a short daily note of your symptoms so you can spot a change.",
      "Book a clinic appointment if symptoms persist beyond 48 hours or worsen at any point.",
    ],
    doNot: [
      "Do not take antibiotics without a clinician's assessment.",
      "Do not push through worsening symptoms to attend lectures.",
    ],
    primaryContact: "clinic",
  },
};

export function getProtocol(key?: string | null): FirstAidProtocol {
  if (!key) return FIRST_AID.general;
  return FIRST_AID[key] ?? FIRST_AID.general;
}
