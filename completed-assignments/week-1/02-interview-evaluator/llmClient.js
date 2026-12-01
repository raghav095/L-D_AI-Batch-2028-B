import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

let cachedLlm = null;

export function getModelName() {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}

/**
 * Returns a reusable LangChain ChatGoogle model client.
 */
export function getChatModel() {
  if (cachedLlm) {
    return cachedLlm;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error("Missing GEMINI_API_KEY in environment");
  }
  cachedLlm = new ChatGoogle({
    model: getModelName(),
    apiKey: apiKey.trim(),
    temperature: 0.2,
    maxOutputTokens: 1024,
  });
  return cachedLlm;
}
