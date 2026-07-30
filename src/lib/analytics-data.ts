/* ============================================================
   Anonymised campus health analytics.

   Prototype dataset. In production these come from an aggregation
   query over triage_sessions with k-anonymity (suppress any cell
   with n < 5) so no individual student is re-identifiable.
   ============================================================ */

export type RangeKey = "7d" | "30d" | "90d" | "term";

export const RANGES: { key: RangeKey; label: string; weeks: number }[] = [
  { key: "7d", label: "Last 7 days", weeks: 1 },
  { key: "30d", label: "Last 30 days", weeks: 4 },
  { key: "90d", label: "Last 90 days", weeks: 12 },
  { key: "term", label: "Full semester", weeks: 16 },
];

/* ---------- Symptom categories = the 5 categorical series ---------- */

export const SYMPTOM_CATEGORIES = [
  { key: "febrile", label: "Fever / malaria-like", slot: 0 },
  { key: "respiratory", label: "Respiratory", slot: 1 },
  { key: "gastro", label: "Gastrointestinal", slot: 2 },
  { key: "mental", label: "Mental health", slot: 3 },
  { key: "musculoskeletal", label: "Injury / musculoskeletal", slot: 4 },
] as const;

export type SymptomKey = (typeof SYMPTOM_CATEGORIES)[number]["key"];

export interface WeeklyPoint {
  week: string;
  weekLabel: string;
  febrile: number;
  respiratory: number;
  gastro: number;
  mental: number;
  musculoskeletal: number;
  emergencies: number;
  sessions: number;
}

/* 16 weeks of a Ghanaian academic semester. The febrile line climbs
   through the rainy season and spikes in weeks 14–16, which is the
   trend the dashboard headline calls out. */
const WEEKLY: WeeklyPoint[] = [
  { week: "W1", weekLabel: "Week 1", febrile: 34, respiratory: 41, gastro: 22, mental: 18, musculoskeletal: 15, emergencies: 2, sessions: 138 },
  { week: "W2", weekLabel: "Week 2", febrile: 38, respiratory: 44, gastro: 25, mental: 21, musculoskeletal: 17, emergencies: 3, sessions: 152 },
  { week: "W3", weekLabel: "Week 3", febrile: 41, respiratory: 39, gastro: 31, mental: 24, musculoskeletal: 14, emergencies: 2, sessions: 158 },
  { week: "W4", weekLabel: "Week 4", febrile: 45, respiratory: 36, gastro: 38, mental: 26, musculoskeletal: 19, emergencies: 4, sessions: 171 },
  { week: "W5", weekLabel: "Week 5", febrile: 52, respiratory: 33, gastro: 44, mental: 29, musculoskeletal: 22, emergencies: 5, sessions: 189 },
  { week: "W6", weekLabel: "Week 6", febrile: 49, respiratory: 31, gastro: 41, mental: 34, musculoskeletal: 18, emergencies: 3, sessions: 182 },
  { week: "W7", weekLabel: "Week 7", febrile: 55, respiratory: 29, gastro: 36, mental: 41, musculoskeletal: 21, emergencies: 4, sessions: 195 },
  { week: "W8", weekLabel: "Week 8", febrile: 58, respiratory: 32, gastro: 33, mental: 52, musculoskeletal: 24, emergencies: 6, sessions: 212 },
  { week: "W9", weekLabel: "Week 9", febrile: 61, respiratory: 35, gastro: 29, mental: 47, musculoskeletal: 27, emergencies: 5, sessions: 218 },
  { week: "W10", weekLabel: "Week 10", febrile: 66, respiratory: 38, gastro: 31, mental: 43, musculoskeletal: 31, emergencies: 7, sessions: 231 },
  { week: "W11", weekLabel: "Week 11", febrile: 71, respiratory: 42, gastro: 35, mental: 39, musculoskeletal: 29, emergencies: 6, sessions: 244 },
  { week: "W12", weekLabel: "Week 12", febrile: 78, respiratory: 45, gastro: 39, mental: 46, musculoskeletal: 26, emergencies: 8, sessions: 261 },
  { week: "W13", weekLabel: "Week 13", febrile: 84, respiratory: 43, gastro: 42, mental: 58, musculoskeletal: 24, emergencies: 7, sessions: 278 },
  { week: "W14", weekLabel: "Week 14", febrile: 96, respiratory: 40, gastro: 45, mental: 71, musculoskeletal: 22, emergencies: 9, sessions: 302 },
  { week: "W15", weekLabel: "Week 15", febrile: 112, respiratory: 38, gastro: 48, mental: 84, musculoskeletal: 20, emergencies: 11, sessions: 331 },
  { week: "W16", weekLabel: "Week 16", febrile: 124, respiratory: 41, gastro: 51, mental: 92, musculoskeletal: 23, emergencies: 12, sessions: 358 },
];

export function weeklySeries(range: RangeKey): WeeklyPoint[] {
  const weeks = RANGES.find((r) => r.key === range)?.weeks ?? 16;
  return WEEKLY.slice(-Math.max(weeks, 2));
}

/* ---------- Presenting complaints (single-series bar) ---------- */

export interface ComplaintRow {
  symptom: string;
  count: number;
  /** percentage change vs the previous equivalent period */
  change: number;
}

const COMPLAINTS: Record<RangeKey, ComplaintRow[]> = {
  "7d": [
    { symptom: "Fever & chills", count: 124, change: 30 },
    { symptom: "Headache", count: 97, change: 12 },
    { symptom: "Anxiety / exam stress", count: 92, change: 41 },
    { symptom: "Cough & sore throat", count: 61, change: -6 },
    { symptom: "Abdominal pain", count: 51, change: 8 },
    { symptom: "Diarrhoea & vomiting", count: 38, change: 15 },
    { symptom: "Skin rash", count: 29, change: -3 },
    { symptom: "Sprain / injury", count: 23, change: 4 },
  ],
  "30d": [
    { symptom: "Fever & chills", count: 416, change: 24 },
    { symptom: "Anxiety / exam stress", count: 305, change: 38 },
    { symptom: "Headache", count: 288, change: 9 },
    { symptom: "Cough & sore throat", count: 162, change: -4 },
    { symptom: "Abdominal pain", count: 186, change: 11 },
    { symptom: "Diarrhoea & vomiting", count: 121, change: 13 },
    { symptom: "Skin rash", count: 94, change: 2 },
    { symptom: "Sprain / injury", count: 89, change: -7 },
  ],
  "90d": [
    { symptom: "Fever & chills", count: 992, change: 18 },
    { symptom: "Anxiety / exam stress", count: 673, change: 29 },
    { symptom: "Headache", count: 631, change: 7 },
    { symptom: "Abdominal pain", count: 468, change: 6 },
    { symptom: "Cough & sore throat", count: 452, change: -9 },
    { symptom: "Diarrhoea & vomiting", count: 311, change: 10 },
    { symptom: "Skin rash", count: 242, change: 3 },
    { symptom: "Sprain / injury", count: 228, change: -2 },
  ],
  term: [
    { symptom: "Fever & chills", count: 1064, change: 21 },
    { symptom: "Anxiety / exam stress", count: 725, change: 32 },
    { symptom: "Headache", count: 698, change: 8 },
    { symptom: "Abdominal pain", count: 590, change: 5 },
    { symptom: "Cough & sore throat", count: 607, change: -8 },
    { symptom: "Diarrhoea & vomiting", count: 344, change: 12 },
    { symptom: "Skin rash", count: 268, change: 1 },
    { symptom: "Sprain / injury", count: 261, change: -4 },
  ],
};

export function topComplaints(range: RangeKey) {
  return COMPLAINTS[range];
}

/* ---------- Triage tier distribution (status scale) ---------- */

export interface TierRow {
  tier: "low" | "moderate" | "high" | "critical";
  label: string;
  count: number;
  share: number;
}

const TIERS: Record<RangeKey, TierRow[]> = {
  "7d": [
    { tier: "low", label: "Low", count: 154, share: 43.0 },
    { tier: "moderate", label: "Moderate", count: 129, share: 36.0 },
    { tier: "high", label: "High", count: 63, share: 17.6 },
    { tier: "critical", label: "Critical", count: 12, share: 3.4 },
  ],
  "30d": [
    { tier: "low", label: "Low", count: 561, share: 45.0 },
    { tier: "moderate", label: "Moderate", count: 436, share: 35.0 },
    { tier: "high", label: "High", count: 210, share: 16.8 },
    { tier: "critical", label: "Critical", count: 39, share: 3.2 },
  ],
  "90d": [
    { tier: "low", label: "Low", count: 1298, share: 47.1 },
    { tier: "moderate", label: "Moderate", count: 934, share: 33.9 },
    { tier: "high", label: "High", count: 448, share: 16.3 },
    { tier: "critical", label: "Critical", count: 76, share: 2.7 },
  ],
  term: [
    { tier: "low", label: "Low", count: 1362, share: 47.8 },
    { tier: "moderate", label: "Moderate", count: 951, share: 33.4 },
    { tier: "high", label: "High", count: 453, share: 15.9 },
    { tier: "critical", label: "Critical", count: 81, share: 2.9 },
  ],
};

export function tierDistribution(range: RangeKey) {
  return TIERS[range];
}

/* ---------- Referral departments (single-series bar) ---------- */

export interface DepartmentRow {
  department: string;
  short: string;
  referrals: number;
}

const DEPARTMENTS_DATA: Record<RangeKey, DepartmentRow[]> = {
  "7d": [
    { department: "General Outpatient (OPD)", short: "General OPD", referrals: 118 },
    { department: "Laboratory & Diagnostics", short: "Laboratory", referrals: 96 },
    { department: "Counselling & Mental Health Unit", short: "Counselling", referrals: 74 },
    { department: "Emergency & Accident Unit", short: "Emergency", referrals: 31 },
    { department: "Pharmacy", short: "Pharmacy", referrals: 22 },
    { department: "Dental Clinic", short: "Dental", referrals: 14 },
    { department: "Eye Clinic", short: "Eye", referrals: 11 },
    { department: "Physiotherapy", short: "Physiotherapy", referrals: 9 },
  ],
  "30d": [
    { department: "General Outpatient (OPD)", short: "General OPD", referrals: 412 },
    { department: "Laboratory & Diagnostics", short: "Laboratory", referrals: 358 },
    { department: "Counselling & Mental Health Unit", short: "Counselling", referrals: 241 },
    { department: "Emergency & Accident Unit", short: "Emergency", referrals: 103 },
    { department: "Pharmacy", short: "Pharmacy", referrals: 88 },
    { department: "Dental Clinic", short: "Dental", referrals: 54 },
    { department: "Eye Clinic", short: "Eye", referrals: 41 },
    { department: "Physiotherapy", short: "Physiotherapy", referrals: 37 },
  ],
  "90d": [
    { department: "General Outpatient (OPD)", short: "General OPD", referrals: 968 },
    { department: "Laboratory & Diagnostics", short: "Laboratory", referrals: 812 },
    { department: "Counselling & Mental Health Unit", short: "Counselling", referrals: 524 },
    { department: "Emergency & Accident Unit", short: "Emergency", referrals: 228 },
    { department: "Pharmacy", short: "Pharmacy", referrals: 196 },
    { department: "Dental Clinic", short: "Dental", referrals: 128 },
    { department: "Eye Clinic", short: "Eye", referrals: 94 },
    { department: "Physiotherapy", short: "Physiotherapy", referrals: 82 },
  ],
  term: [
    { department: "General Outpatient (OPD)", short: "General OPD", referrals: 1042 },
    { department: "Laboratory & Diagnostics", short: "Laboratory", referrals: 884 },
    { department: "Counselling & Mental Health Unit", short: "Counselling", referrals: 571 },
    { department: "Emergency & Accident Unit", short: "Emergency", referrals: 247 },
    { department: "Pharmacy", short: "Pharmacy", referrals: 212 },
    { department: "Dental Clinic", short: "Dental", referrals: 139 },
    { department: "Eye Clinic", short: "Eye", referrals: 102 },
    { department: "Physiotherapy", short: "Physiotherapy", referrals: 91 },
  ],
};

export function departmentReferrals(range: RangeKey) {
  return DEPARTMENTS_DATA[range];
}

/* ---------- Headline metrics ---------- */

export interface MetricSummary {
  sessions: number;
  sessionsChange: number;
  emergencies: number;
  emergenciesChange: number;
  topSymptom: string;
  topSymptomChange: number;
  topDepartment: string;
  topDepartmentShare: number;
  medianSeconds: number;
  medianChange: number;
  bookingRate: number;
  bookingChange: number;
  voiceShare: number;
  imageShare: number;
}

export function metricSummary(range: RangeKey): MetricSummary {
  const weeks = weeklySeries(range);
  const sessions = weeks.reduce((sum, w) => sum + w.sessions, 0);
  const emergencies = weeks.reduce((sum, w) => sum + w.emergencies, 0);
  const complaints = topComplaints(range);
  const departments = departmentReferrals(range);
  const totalReferrals = departments.reduce((sum, d) => sum + d.referrals, 0);

  const changeByRange: Record<RangeKey, number> = { "7d": 18.4, "30d": 12.1, "90d": 9.6, term: 8.2 };

  return {
    sessions,
    sessionsChange: changeByRange[range],
    emergencies,
    emergenciesChange: range === "7d" ? 9.1 : range === "30d" ? 6.4 : 4.2,
    topSymptom: complaints[0].symptom,
    topSymptomChange: complaints[0].change,
    topDepartment: departments[0].short,
    topDepartmentShare: Math.round((departments[0].referrals / totalReferrals) * 1000) / 10,
    medianSeconds: 108,
    medianChange: -7.5,
    bookingRate: 62.4,
    bookingChange: 5.3,
    voiceShare: 31.8,
    imageShare: 18.6,
  };
}

/* ---------- Narrative insights ---------- */

export interface Insight {
  severity: "info" | "watch" | "alert";
  headline: string;
  body: string;
}

export function insights(range: RangeKey): Insight[] {
  const complaints = topComplaints(range);
  const febrile = complaints[0];

  return [
    {
      severity: "alert",
      headline: `${febrile.change}% spike in fever symptoms among students`,
      body: "Febrile presentations are the fastest-rising category and now lead all complaints. This is consistent with a seasonal malaria surge. Recommend pre-positioning rapid diagnostic test kits and extending laboratory hours.",
    },
    {
      severity: "watch",
      headline: "Mental-health presentations up sharply into the exam period",
      body: "Anxiety and sleep-disruption intake has more than doubled since week 8, tracking the assessment calendar. Counselling Unit capacity is the constraint to watch over the next three weeks.",
    },
    {
      severity: "info",
      headline: "Gastrointestinal cases cluster by hall of residence",
      body: "Diarrhoea and vomiting reports concentrate in a small number of halls, suggesting a shared food or water source rather than person-to-person spread. Recommend an environmental health inspection.",
    },
  ];
}
