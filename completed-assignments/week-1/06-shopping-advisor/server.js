import "dotenv/config";
import { createApp } from "./app.js";
import { getModelName, getShoppingAgent } from "./agentClient.js";
import { createShoppingAdvisor } from "./shoppingService.js";

getShoppingAgent();
console.log("Shopping Advisor Agent initialized for model:", getModelName());

const adviseShopping = createShoppingAdvisor(getShoppingAgent);
const app = createApp(adviseShopping);

const PORT = process.env.PORT || 3006;
app.listen(PORT, () => {
  console.log(`Shopping Advisor Agent listening on port ${PORT}`);
});
