import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets."
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota")
  ) {
    return {
      status: 429,
      message:
        "Quota limit or paid-tier model restriction (429 RESOURCE_EXHAUSTED). This feature requires a billing-enabled API key — you can select one in Settings > Secrets.",
    };
  }

  if (
    lower.includes("403") ||
    lower.includes("permission_denied") ||
    lower.includes("api_key_invalid") ||
    lower.includes("not configured")
  ) {
    return {
      status: 403,
      message:
        "API key permission error (403 PERMISSION_DENIED). Verify or select a valid API key in Settings > Secrets.",
    };
  }

  if (lower.includes("404") || lower.includes("not_found")) {
    return {
      status: 404,
      message: `Requested model or interaction was not found (404): ${rawMessage}`,
    };
  }

  return {
    status: 500,
    message: rawMessage || "Unexpected error while calling Gemini API.",
  };
}

export { ThinkingLevel, Type };
