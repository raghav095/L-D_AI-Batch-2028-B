import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

let cachedClient = null;

function resolveVertexServiceAccount() {
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (!credPath) return null;

  const resolvedPath = path.resolve(credPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`GOOGLE_APPLICATION_CREDENTIALS file not found at ${resolvedPath}`);
  }
  process.env.GOOGLE_APPLICATION_CREDENTIALS = resolvedPath;
  const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, "utf8"));
  const project = process.env.GOOGLE_CLOUD_PROJECT?.trim() || serviceAccount.project_id;
  const location = process.env.GOOGLE_CLOUD_LOCATION?.trim() || "us-central1";
  if (!project) {
    throw new Error("Missing project_id in Vertex AI credentials or GOOGLE_CLOUD_PROJECT");
  }
  return { project, location };
}

/**
 * Returns a reusable Gemini SDK client configured from environment variables.
 * Supports either GEMINI_API_KEY (AI Studio) or GOOGLE_APPLICATION_CREDENTIALS (Vertex AI).
 */
export function getGeminiClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: 15000 },
    });
    return cachedClient;
  }

  const vertexConfig = resolveVertexServiceAccount();
  if (vertexConfig) {
    cachedClient = new GoogleGenAI({
      vertexai: true,
      project: vertexConfig.project,
      location: vertexConfig.location,
      httpOptions: { timeout: 15000 },
    });
    return cachedClient;
  }

  throw new Error(
    "Missing credentials: set GEMINI_API_KEY or GOOGLE_APPLICATION_CREDENTIALS in environment"
  );
}

export function getModelName() {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}
