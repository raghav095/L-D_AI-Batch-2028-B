import "dotenv/config";
import { createApp } from "./app.js";
import { getChatModel, getModelName } from "./llmClient.js";
import { createInterviewEvaluator } from "./evaluatorService.js";

getChatModel();
console.log("LangChain ChatGoogle initialized for model:", getModelName());

const evaluateInterview = createInterviewEvaluator(getChatModel);
const app = createApp(evaluateInterview);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Interview Feedback System listening on port ${PORT}`);
});
