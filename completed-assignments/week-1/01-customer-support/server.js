import "dotenv/config";
import { createApp } from "./app.js";
import { getGeminiClient, getModelName } from "./geminiClient.js";
import { createSupportReplyGenerator } from "./supportService.js";

// Verify API key early without printing secret value.
getGeminiClient();
console.log("Gemini SDK client initialized for model:", getModelName());

const generateReply = createSupportReplyGenerator(getGeminiClient, getModelName);
const app = createApp(generateReply);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Customer Support Assistant listening on port ${PORT}`);
});
