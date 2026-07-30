import type { RiskTier } from "./types";

/* ============================================================
   Institutional constants — KNUST Students' Clinic (UHS)
   ============================================================ */

export const APP_NAME = "Campus Care";
export const APP_TAGLINE = "Intelligent Student Health Triage Assistant";
export const APP_FULL_NAME = "CampusCare AI";

export const KNUST = {
  clinicName: "KNUST Students' Clinic (University Hospital)",
  bookingUrl: "https://uhsdev.knust.edu.gh/book-appointment",
  portalUrl: "https://uhsdev.knust.edu.gh",
  universityUrl: "https://www.knust.edu.gh",
  /** Emergency lines — verify against current UHS directory before production use. */
  emergencyPhone: "+233322060319",
  emergencyPhoneDisplay: "+233 32 206 0319",
  ambulancePhone: "193",
  nationalEmergency: "112",
  securityPhone: "+233322060331",
  securityPhoneDisplay: "+233 32 206 0331",
  location: "University Hospital, KNUST Campus, Kumasi, Ashanti Region, Ghana",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=KNUST+University+Hospital+Kumasi",
  openingHours: "OPD: Mon–Fri, 8:00am – 4:30pm · Emergency: 24 hours",
} as const;

export const DISCLAIMER =
  "CampusCare AI is an AI triage assistant, not a doctor. This report is a preliminary triage assessment only — it is not a medical diagnosis. Always confirm with a licensed clinician at the KNUST Students' Clinic. In a life-threatening emergency, seek immediate in-person care.";

export const SHORT_DISCLAIMER =
  "AI triage support only — not a medical diagnosis. Always confirm with a clinician.";

/* ============================================================
   4-tier triage classification
   ============================================================ */

export interface RiskTierMeta {
  tier: RiskTier;
  label: string;
  shortLabel: string;
  summary: string;
  action: string;
  /** Tailwind class bundles */
  badge: string;
  ring: string;
  text: string;
  bg: string;
  bar: string;
  dot: string;
  hex: string;
  showBooking: boolean;
  showLocation: boolean;
  emergency: boolean;
  targetWait: string;
}

export const RISK_TIERS: Record<RiskTier, RiskTierMeta> = {
  low: {
    tier: "low",
    label: "Low Risk",
    shortLabel: "Low",
    summary: "Your symptoms suggest a mild, self-limiting condition.",
    action: "Basic self-care at your hall. Monitor symptoms for 24–48 hours.",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30",
    ring: "ring-emerald-500/30",
    text: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500",
    bar: "from-emerald-400 to-emerald-600",
    dot: "bg-emerald-500",
    hex: "#059669",
    showBooking: false,
    showLocation: false,
    emergency: false,
    targetWait: "Self-care · review in 48h",
  },
  moderate: {
    tier: "moderate",
    label: "Moderate Risk",
    shortLabel: "Moderate",
    summary: "Your symptoms warrant assessment by a clinician.",
    action: "Book a medical evaluation at the KNUST Students' Clinic within 24–48 hours.",
    badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30",
    ring: "ring-amber-500/30",
    text: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500",
    bar: "from-amber-300 to-amber-500",
    dot: "bg-amber-500",
    hex: "#D97706",
    showBooking: true,
    showLocation: false,
    emergency: false,
    targetWait: "Seen within 24–48 hours",
  },
  high: {
    tier: "high",
    label: "High Risk",
    shortLabel: "High",
    summary: "Your symptoms need urgent in-person evaluation.",
    action: "Go to the KNUST Students' Clinic today — do not wait for symptoms to settle.",
    badge: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/30",
    ring: "ring-orange-500/40",
    text: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-500",
    bar: "from-orange-400 to-orange-600",
    dot: "bg-orange-500",
    hex: "#EA580C",
    showBooking: true,
    showLocation: true,
    emergency: false,
    targetWait: "Seen today · within 4 hours",
  },
  critical: {
    tier: "critical",
    label: "Critical Emergency",
    shortLabel: "Critical",
    summary: "Potentially life-threatening features detected.",
    action: "Emergency care now. Call the KNUST emergency line and go to the hospital immediately.",
    badge: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30",
    ring: "ring-red-500/50",
    text: "text-red-600 dark:text-red-400",
    bg: "bg-red-600",
    bar: "from-red-500 to-red-700",
    dot: "bg-red-600",
    hex: "#DC2626",
    showBooking: false,
    showLocation: true,
    emergency: true,
    targetWait: "Immediate · call now",
  },
};

export const RISK_ORDER: RiskTier[] = ["low", "moderate", "high", "critical"];

export function isHigherTier(a: RiskTier, b: RiskTier) {
  return RISK_ORDER.indexOf(a) > RISK_ORDER.indexOf(b);
}

export function maxTier(...tiers: RiskTier[]): RiskTier {
  return tiers.reduce<RiskTier>(
    (acc, t) => (RISK_ORDER.indexOf(t) > RISK_ORDER.indexOf(acc) ? t : acc),
    "low",
  );
}

/* ============================================================
   Clinic departments used for routing
   ============================================================ */

export const DEPARTMENTS = [
  "General Outpatient (OPD)",
  "Emergency & Accident Unit",
  "Laboratory & Diagnostics",
  "Dental Clinic",
  "Eye Clinic",
  "Physiotherapy",
  "Counselling & Mental Health Unit",
  "Pharmacy",
  "Maternal & Reproductive Health",
] as const;

/* ============================================================
   Common presenting complaints on campus — used as quick-start chips
   ============================================================ */

export const COMMON_COMPLAINTS = [
  { label: "Fever & chills", icon: "thermometer" },
  { label: "Headache", icon: "brain" },
  { label: "Sore throat & cough", icon: "wind" },
  { label: "Stomach pain", icon: "activity" },
  { label: "Skin rash", icon: "scan" },
  { label: "Body weakness", icon: "battery-low" },
  { label: "Injury / sprain", icon: "bandage" },
  { label: "Anxiety / stress", icon: "heart-pulse" },
] as const;
