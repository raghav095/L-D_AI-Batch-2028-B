import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { ChatGoogle } from "@langchain/google";

let cachedLlm = null;

export function getModelName() {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}

function resolveVertexCredentials() {
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (!credPath) return null;

  const resolvedPath = path.resolve(credPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`GOOGLE_APPLICATION_CREDENTIALS file not found at ${resolvedPath}`);
  }
  const credentials = JSON.parse(fs.readFileSync(resolvedPath, "utf8"));
  const location = process.env.GOOGLE_CLOUD_LOCATION?.trim() || "us-central1";
  return { credentials, location };
}

/**
 * Returns a reusable LangChain ChatGoogle model client.
 * Supports either GEMINI_API_KEY (AI Studio) or GOOGLE_APPLICATION_CREDENTIALS (Vertex AI).
 */
export function getChatModel() {
  if (cachedLlm) {
    return cachedLlm;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    cachedLlm = new ChatGoogle({
      model: getModelName(),
      apiKey,
      temperature: 0.2,
      maxOutputTokens: 1024,
    });
    return cachedLlm;
  }

  const vertexConfig = resolveVertexCredentials();
  if (vertexConfig) {
    cachedLlm = new ChatGoogle({
      model: getModelName(),
      vertexai: true,
      location: vertexConfig.location,
      credentials: vertexConfig.credentials,
      temperature: 0.2,
      maxOutputTokens: 1024,
    });
    return cachedLlm;
  }

  throw new Error(
    "Missing credentials: set GEMINI_API_KEY or GOOGLE_APPLICATION_CREDENTIALS in environment"
  );
}
