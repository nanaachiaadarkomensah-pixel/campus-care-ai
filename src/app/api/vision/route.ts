import { NextResponse } from "next/server";
import { VISION_PROMPT } from "@/lib/system-prompt";
import { getVisionModel, hasAiProvider } from "@/lib/ai-provider";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

interface Body {
  /** data URL */
  image?: string;
  note?: string;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const image = body.image;
  if (!image || !image.startsWith("data:image/")) {
    return NextResponse.json({ error: "An image data URL is required." }, { status: 400 });
  }

  // Rough base64 → bytes check before we spend a model call.
  const approxBytes = Math.floor((image.length - image.indexOf(",") - 1) * 0.75);
  if (approxBytes > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image is larger than 8 MB. Please upload a smaller photograph." },
      { status: 413 },
    );
  }

  if (!hasAiProvider()) {
    return NextResponse.json({
      findings:
        "Image received and attached to your triage record. Automated vision assessment is not configured on this deployment, so a clinician at the KNUST Students' Clinic will review the photograph in person. I've factored the fact that you have a visible skin, eye or wound change into the triage questions that follow — please describe in words what you can see: the colour, whether it is spreading, and whether it is painful, itchy or discharging.",
      engine: "offline" as const,
    });
  }

  try {
    const { generateText } = await import("ai");

    const result = await generateText({
      model: getVisionModel(),
      system: VISION_PROMPT,
      temperature: 0.2,
      maxRetries: 1,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: body.note?.trim()
                ? `Student's description: ${body.note.trim()}\n\nAssess the attached photograph.`
                : "Assess the attached photograph.",
            },
            { type: "image", image },
          ],
        },
      ],
    });

    return NextResponse.json({ findings: result.text, engine: "llm" as const });
  } catch (error) {
    console.error("[vision] assessment failed:", error);
    return NextResponse.json({
      findings:
        "The image could not be analysed automatically just now, but it has been attached to your triage record for clinician review. Please also describe in words what you can see — the colour, whether it is spreading, and whether it is painful, itchy or discharging.",
      engine: "offline" as const,
      degraded: true,
    });
  }
}
