/* ============================================================
   CampusCare AI — shared domain types
   ============================================================ */

export type RiskTier = "low" | "moderate" | "high" | "critical";

export interface StudentProfile {
  fullName: string;
  studentId?: string;
  age: string;
  sex?: "male" | "female" | "prefer-not-to-say" | "";
  college?: string;
  hall?: string;
  allergies: string;
  existingConditions: string;
  currentMedications: string;
  emergencyContactName?: string;
  emergencyContact: string;
  bloodGroup?: string;
  updatedAt?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  provider: "google" | "demo";
}

export type MessageRole = "assistant" | "user" | "system";

export interface Attachment {
  id: string;
  /** data URL — kept client-side only, never persisted to a server in this prototype */
  dataUrl: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
  attachments?: Attachment[];
  /** set on assistant messages that were produced by the offline rule engine */
  offline?: boolean;
  /**
   * On an assistant question: which intake slot this question was asking about.
   * This is what lets the engine know a slot has been answered even when the
   * student's wording matches no keyword pattern — without it the interview
   * can re-ask the same question indefinitely.
   */
  slot?: IntakeSlot;
}

/** A single field the AI has captured during intake — drives the progress bar. */
export type IntakeSlot =
  | "chief_complaint"
  | "onset_duration"
  | "severity"
  | "location"
  | "associated_symptoms"
  | "red_flags"
  | "context_history";

export const INTAKE_SLOTS: { key: IntakeSlot; label: string }[] = [
  { key: "chief_complaint", label: "Chief complaint" },
  { key: "onset_duration", label: "Onset & duration" },
  { key: "severity", label: "Severity" },
  { key: "location", label: "Body location" },
  { key: "associated_symptoms", label: "Associated symptoms" },
  { key: "red_flags", label: "Red-flag screen" },
  { key: "context_history", label: "History & context" },
];

export interface TriageAssessment {
  riskTier: RiskTier;
  /** short human label, e.g. "Possible acute asthma exacerbation" */
  headline: string;
  /** 0-100 model/engine confidence in the *triage level*, not a diagnosis */
  confidence: number;
  chiefComplaint: string;
  duration: string;
  reportedSymptoms: string[];
  /** Explainable-AI bullets: "why the AI suggests this" */
  reasoning: string[];
  /** Immediate self-care or first-aid steps */
  firstAid: string[];
  recommendedAction: string;
  /** Warning signs that should escalate the student to emergency care */
  escalationSigns: string[];
  suggestedDepartment: string;
  /** true when profile data (asthma, allergy, etc.) raised the tier */
  profileEscalation?: string | null;
  imageFindings?: string | null;
}

export interface TriageSession {
  id: string;
  startedAt: string;
  completedAt?: string;
  messages: ChatMessage[];
  slotsFilled: IntakeSlot[];
  assessment?: TriageAssessment;
  usedVoice?: boolean;
  usedImage?: boolean;
  engine: "llm" | "offline";
}

/* ---------- API contract for /api/triage ---------- */

export interface TriageApiRequest {
  messages: Pick<ChatMessage, "role" | "content" | "attachments">[];
  profile: StudentProfile | null;
  turn: number;
}

export interface TriageApiResponse {
  /** "question" → keep interviewing; "assessment" → intake complete */
  kind: "question" | "assessment";
  message: string;
  slotsFilled: IntakeSlot[];
  progress: number;
  quickReplies?: string[];
  /** the slot the returned question is asking about — echo it back next turn */
  pendingSlot?: IntakeSlot | null;
  assessment?: TriageAssessment;
  engine: "llm" | "offline";
  /** present when the LLM path failed and we degraded gracefully */
  notice?: string;
}
