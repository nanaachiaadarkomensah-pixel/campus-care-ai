import { createOpenAI } from "@ai-sdk/openai";

/* ============================================================
   Provider resolution.

   Supports:
   - OpenAI            → OPENAI_API_KEY
   - Google Gemini     → GEMINI_API_KEY (OpenAI-compatible endpoint)
   - Any OpenAI-compatible gateway → OPENAI_API_KEY + OPENAI_BASE_URL

   When no key is present the app transparently falls back to the
   built-in deterministic clinical rule engine, so the prototype is
   fully functional with zero configuration.
   ============================================================ */

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";

export function hasAiProvider() {
  return Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY);
}

export function providerName(): "openai" | "gemini" | "none" {
  if (process.env.OPENAI_API_KEY) return "openai";
  if (process.env.GEMINI_API_KEY) return "gemini";
  return "none";
}

function resolveConfig() {
  if (process.env.OPENAI_API_KEY) {
    return {
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
      textModel: process.env.AI_TEXT_MODEL || "gpt-4o",
      visionModel: process.env.AI_VISION_MODEL || "gpt-4o",
    };
  }
  return {
    apiKey: process.env.GEMINI_API_KEY as string,
    baseURL: process.env.GEMINI_BASE_URL || GEMINI_BASE_URL,
    textModel: process.env.AI_TEXT_MODEL || "gemini-2.0-flash",
    visionModel: process.env.AI_VISION_MODEL || "gemini-2.0-flash",
  };
}

function client() {
  const { apiKey, baseURL } = resolveConfig();
  return createOpenAI({
    apiKey,
    baseURL,
    compatibility: process.env.OPENAI_API_KEY ? "strict" : "compatible",
  });
}

export function getAiModel() {
  return client()(resolveConfig().textModel);
}

export function getVisionModel() {
  return client()(resolveConfig().visionModel);
}
