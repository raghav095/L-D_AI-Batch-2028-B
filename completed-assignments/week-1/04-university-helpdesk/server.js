import "dotenv/config";
import { createApp } from "./app.js";
import { getHelpdeskAgent, getModelName } from "./agentClient.js";
import { createHelpdeskRunner } from "./helpdeskService.js";

getHelpdeskAgent();
console.log("University Helpdesk Agent initialized for model:", getModelName());

const answerQuestion = createHelpdeskRunner(getHelpdeskAgent);
const app = createApp(answerQuestion);

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`University Helpdesk Agent listening on port ${PORT}`);
});
