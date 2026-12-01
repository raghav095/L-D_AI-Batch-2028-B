import "dotenv/config";
import { createApp } from "./app.js";
import { createExpenseAgentService, getModelName } from "./agentClient.js";
import { createExpenseChatHandler } from "./expenseService.js";

const { invokeAgent } = createExpenseAgentService();
console.log("Smart Expense Agent initialized for model:", getModelName());

const handleExpenseChat = createExpenseChatHandler(invokeAgent);
const app = createApp(handleExpenseChat);

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Smart Expense Assistant listening on port ${PORT}`);
});
