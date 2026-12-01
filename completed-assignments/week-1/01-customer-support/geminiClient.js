import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

let cachedClient = null;

/**
 * Returns a reusable Gemini SDK client configured from environment variables.
 */
export function getGeminiClient() {
  if (cachedClient) {
    return cachedClient;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error("Missing GEMINI_API_KEY in environment");
  }
  cachedClient = new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { timeout: 15000 },
  });
  return cachedClient;
}

export function getModelName() {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}
