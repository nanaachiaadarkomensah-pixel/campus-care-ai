import { NextResponse } from "next/server";
import { z } from "zod";
import { buildSystemPrompt } from "@/lib/system-prompt";
import {
  applySafetyNet,
  buildRuleAssessment,
  detectSlots,
  progressFromSlots,
  runOfflineTurn,
} from "@/lib/triage-engine";
import { INTAKE_SLOTS, type ChatMessage, type StudentProfile } from "@/lib/types";
import { getAiModel, hasAiProvider } from "@/lib/ai-provider";

export const runtime = "nodejs";
export const maxDuration = 60;

/* ============================================================
   Structured output contract
   ============================================================ */

const slotEnum = z.enum([
  "chief_complaint",
  "onset_duration",
  "severity",
  "location",
  "associated_symptoms",
  "red_flags",
  "context_history",
]);

const assessmentSchema = z.object({
  riskTier: z
    .enum(["low", "moderate", "high", "critical"])
    .describe("Triage tier. Escalate when uncertain — under-triage is unacceptable."),
  headline: z
    .string()
    .describe(
      "Short clinical impression, e.g. 'Febrile illness — malaria screening required'. Never a definitive diagnosis.",
    ),
  confidence: z.number().min(0).max(100).describe("Confidence in the TRIAGE LEVEL, not a diagnosis."),
  chiefComplaint: z.string(),
  duration: z.string(),
  reportedSymptoms: z.array(z.string()).min(1),
  reasoning: z
    .array(z.string())
    .min(3)
    .describe("Explainable-AI bullets: why this tier was chosen, in plain English for a student."),
  firstAid: z.array(z.string()).min(3).describe("Concrete, safe, immediately actionable steps."),
  recommendedAction: z.string(),
  escalationSigns: z.array(z.string()).min(2).describe("Symptoms that mean 'go to hospital now'."),
  suggestedDepartment: z.string(),
  profileEscalation: z
    .string()
    .nullable()
    .describe("Set when the stored health profile raised the tier; otherwise null."),
  imageFindings: z.string().nullable().describe("Objective description of any attached image."),
});

const turnSchema = z.object({
  kind: z.enum(["question", "assessment"]),
  message: z
    .string()
    .describe(
      "What to say to the student. When kind='question' this ends with EXACTLY ONE question.",
    ),
  slotsFilled: z.array(slotEnum),
  quickReplies: z
    .array(z.string())
    .max(4)
    .optional()
    .describe("Up to 4 short tappable answer suggestions. Omit for open-ended questions."),
  assessment: assessmentSchema.nullable().optional(),
});

/* ============================================================
   Handler
   ============================================================ */

interface Body {
  messages: ChatMessage[];
  profile: StudentProfile | null;
  turn?: number;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  const profile = body.profile ?? null;
  const turn = body.turn ?? messages.filter((m) => m.role === "user").length;

  /* ---- No provider configured: run the rule engine. Fully functional. ---- */
  if (!hasAiProvider()) {
    return NextResponse.json(runOfflineTurn(messages, profile));
  }

  try {
    const { generateObject } = await import("ai");

    const result = await generateObject({
      model: getAiModel(),
      schema: turnSchema,
      system: buildSystemPrompt(profile, turn),
      messages: toCoreMessages(messages),
      temperature: 0.3,
      maxRetries: 1,
    });

    const raw = result.object;
    const slotsFilled = dedupeSlots(raw.slotsFilled, messages);

    if (raw.kind === "assessment" && raw.assessment) {
      const safe = applySafetyNet(raw.assessment, messages, profile);
      return NextResponse.json({
        kind: "assessment",
        message: raw.message,
        slotsFilled: INTAKE_SLOTS.map((s) => s.key),
        progress: 100,
        assessment: safe,
        engine: "llm",
      });
    }

    /* ---- Model wants to keep interviewing: safety-check first. ---- */
    const forced = forceEscalation(messages, profile);
    if (forced) return NextResponse.json(forced);

    return NextResponse.json({
      kind: "question",
      message: raw.message,
      slotsFilled,
      progress: progressFromSlots(slotsFilled),
      quickReplies: raw.quickReplies?.filter((q) => q.trim().length > 0).slice(0, 4),
      /* First slot the model still needs — recorded on the message so a
         later turn knows this question was asked and answered. */
      pendingSlot: INTAKE_SLOTS.map((s) => s.key).find((k) => !slotsFilled.includes(k)) ?? null,
      engine: "llm",
    });
  } catch (error) {
    console.error("[triage] LLM path failed, degrading to rule engine:", error);
    const fallback = runOfflineTurn(messages, profile);
    return NextResponse.json({
      ...fallback,
      notice:
        "The AI reasoning service is unavailable, so this response came from CampusCare's built-in clinical rule engine. Triage safety checks are unaffected.",
    });
  }
}

/* ============================================================
   Helpers
   ============================================================ */

/**
 * Even when the model chose to continue the interview, the deterministic
 * rule engine gets the final word on red flags. Emergency routing always
 * overrides more questions.
 */
function forceEscalation(messages: ChatMessage[], profile: StudentProfile | null) {
  const provisional = buildRuleAssessment(messages, profile);
  if (provisional.riskTier !== "critical") return null;

  return {
    kind: "assessment" as const,
    message:
      "I'm stopping the questions here. What you've described includes a red-flag feature that I cannot safely assess remotely, so this needs immediate in-person emergency care rather than a routine appointment. I'm opening Emergency Mode with first-aid steps and the KNUST emergency contacts now.",
    slotsFilled: INTAKE_SLOTS.map((s) => s.key),
    progress: 100,
    assessment: provisional,
    engine: "llm" as const,
  };
}

function dedupeSlots(modelSlots: string[], messages: ChatMessage[]) {
  const detected = detectSlots(messages);
  const valid = new Set(INTAKE_SLOTS.map((s) => s.key as string));
  const merged = [...detected, ...modelSlots.filter((s) => valid.has(s))];
  return Array.from(new Set(merged)) as (typeof INTAKE_SLOTS)[number]["key"][];
}

/** Convert our chat messages (with data-URL attachments) to AI SDK core messages. */
function toCoreMessages(messages: ChatMessage[]) {
  return messages
    .filter((m) => m.role !== "system")
    .map((m) => {
      if (m.role === "user" && m.attachments?.length) {
        return {
          role: "user" as const,
          content: [
            {
              type: "text" as const,
              text:
                m.content?.trim() ||
                "I've attached a photograph of the affected area. Please assess what is visible.",
            },
            ...m.attachments.map((a) => ({
              type: "image" as const,
              image: a.dataUrl,
            })),
          ],
        };
      }
      return {
        role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      };
    });
}
