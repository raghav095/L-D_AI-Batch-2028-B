import "dotenv/config";
import { createApp } from "./app.js";
import { getCareerAgent, getModelName } from "./agentClient.js";
import { createCareerAnalyzer } from "./careerService.js";

getCareerAgent();
console.log("Career Research Agent initialized for model:", getModelName());

const analyzeCareer = createCareerAnalyzer(getCareerAgent);
const app = createApp(analyzeCareer);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Career Research Assistant listening on port ${PORT}`);
});
