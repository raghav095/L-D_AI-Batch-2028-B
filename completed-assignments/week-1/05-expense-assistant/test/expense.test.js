import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../app.js";
import { createExpenseStore, createExpenseTools } from "../expenseTools.js";
import { validateExpenseRequest } from "../expenseService.js";

async function withServer(handleChat, fn) {
  const app = createApp(handleChat);
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("expense store calculations match all Week 1 reference totals", () => {
  const store = createExpenseStore();

  assert.equal(store.getTotalExpenses().totalSpent, 13500);
  assert.equal(store.getCategoryExpenses("food").totalSpent, 2200);
  assert.equal(store.getCategoryExpenses("travel").totalSpent, 1800);
  assert.equal(store.getCategoryExpenses("shopping").totalSpent, 5500);
  assert.equal(store.getCategoryExpenses("entertainment").totalSpent, 2200);
  assert.equal(store.getCategoryExpenses("utilities").totalSpent, 1800);

  const missing = store.getCategoryExpenses("rent");
  assert.equal(missing.found, false);

  const breakdown = store.getExpenseBreakdown();
  assert.equal(breakdown.highestCategory.category, "shopping");
  assert.equal(breakdown.highestCategory.amount, 5500);

  const budget = store.getBudgetStatus(8000);
  assert.equal(budget.monthlyBudget, 20000);
  assert.equal(budget.totalSpent, 13500);
  assert.equal(budget.remainingBudget, 6500);
  assert.equal(budget.proposedPurchase.canAffordWithinBudget, false);
  assert.equal(budget.proposedPurchase.exceedsBudgetBy, 1500);
});

test("LangChain expense tools validate Zod schemas and enforce authorization for add_expense", async () => {
  let authorized = false;
  const store = createExpenseStore();
  const tools = createExpenseTools(store, { isMutationAuthorized: () => authorized });

  const [totalTool, categoryTool, breakdownTool, budgetTool, addTool] = tools;

  assert.equal(JSON.parse(await totalTool.invoke({})).totalSpent, 13500);
  assert.equal(JSON.parse(await categoryTool.invoke({ category: "Food" })).totalSpent, 2200);
  assert.equal(JSON.parse(await breakdownTool.invoke({})).highestCategory.category, "shopping");
  assert.equal(JSON.parse(await budgetTool.invoke({ proposedAmount: 8000 })).proposedPurchase.exceedsBudgetBy, 1500);

  // Unauthorised add_expense must be blocked in backend logic
  const blocked = JSON.parse(await addTool.invoke({ category: "food", amount: 500 }));
  assert.equal(blocked.added, false);
  assert.equal(store.getTotalExpenses().totalSpent, 13500);

  // Invalid negative amount rejected by Zod schema
  await assert.rejects(async () => {
    await addTool.invoke({ category: "food", amount: -100 });
  });

  // Authorized add_expense updates in-memory store
  authorized = true;
  const added = JSON.parse(await addTool.invoke({ category: "food", amount: 500 }));
  assert.equal(added.added, true);
  assert.equal(store.getTotalExpenses().totalSpent, 14000);
});

test("POST /expenses/chat validates input and handles 400, 200, 502", async () => {
  assert.equal(validateExpenseRequest({ prompt: "" }).valid, false);
  assert.equal(validateExpenseRequest({ prompt: "Hi", allowExpenseMutation: "yes" }).valid, false);

  await withServer(
    async () => "Shopping is highest at INR 5,500; remaining budget is INR 6,500.",
    async (baseUrl) => {
      const bad = await fetch(`${baseUrl}/expenses/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "  " }),
      });
      assert.equal(bad.status, 400);

      const ok = await fetch(`${baseUrl}/expenses/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "Where am I spending the most money?" }),
      });
      assert.equal(ok.status, 200);
      const data = await ok.json();
      assert.match(data.response, /5,500/);
    }
  );

  await withServer(
    async () => {
      throw new Error("Boom");
    },
    async (baseUrl) => {
      const fail = await fetch(`${baseUrl}/expenses/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "How much have I spent?" }),
      });
      assert.equal(fail.status, 502);
    }
  );
});
