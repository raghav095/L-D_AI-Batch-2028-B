import { tool } from "langchain";
import * as z from "zod";

export const INITIAL_EXPENSES = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 },
];

export const MONTHLY_BUDGET = 20000;

/**
 * Creates a deterministic expense store and read/write business functions.
 */
export function createExpenseStore(
  initialExpenses = INITIAL_EXPENSES,
  monthlyBudget = MONTHLY_BUDGET
) {
  const expenses = initialExpenses.map((item) => ({ ...item }));

  function getTotalExpenses() {
    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
    return {
      currency: "INR",
      totalSpent,
      transactionCount: expenses.length,
    };
  }

  function getCategoryExpenses(category) {
    if (typeof category !== "string" || !category.trim()) {
      return {
        found: false,
        currency: "INR",
        category: "",
        totalSpent: 0,
        message: "Category must be a non-empty string.",
      };
    }

    const normalized = category.trim().toLowerCase();
    const matching = expenses.filter((item) => item.category.toLowerCase() === normalized);

    if (matching.length === 0) {
      const availableCategories = [...new Set(expenses.map((item) => item.category))];
      return {
        found: false,
        currency: "INR",
        category: normalized,
        totalSpent: 0,
        availableCategories,
        message: `No recorded expenses found for category "${normalized}".`,
      };
    }

    const totalSpent = matching.reduce((sum, item) => sum + item.amount, 0);
    return {
      found: true,
      currency: "INR",
      category: normalized,
      totalSpent,
      transactionCount: matching.length,
    };
  }

  function getExpenseBreakdown() {
    const grouped = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});

    const breakdown = Object.entries(grouped)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
    return {
      currency: "INR",
      totalSpent,
      highestCategory: breakdown[0] || null,
      breakdown,
    };
  }

  function getBudgetStatus(proposedAmount) {
    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
    const remainingBudget = monthlyBudget - totalSpent;

    const status = {
      currency: "INR",
      monthlyBudget,
      totalSpent,
      remainingBudget,
      isOverBudget: remainingBudget < 0,
      overBudgetBy: remainingBudget < 0 ? Math.abs(remainingBudget) : 0,
    };

    if (proposedAmount !== undefined) {
      const projectedTotal = totalSpent + proposedAmount;
      const projectedRemaining = monthlyBudget - projectedTotal;
      status.proposedPurchase = {
        proposedAmount,
        canAffordWithinBudget: projectedRemaining >= 0,
        projectedTotalSpent: projectedTotal,
        projectedRemainingBudget: projectedRemaining,
        exceedsBudgetBy: projectedRemaining < 0 ? Math.abs(projectedRemaining) : 0,
      };
    }

    return status;
  }

  function addExpense({ category, amount, authorized }) {
    if (authorized !== true) {
      return {
        added: false,
        authorized: false,
        message:
          "Expense addition blocked: explicit user authorization (allowExpenseMutation: true) is required.",
      };
    }

    if (typeof category !== "string" || !category.trim()) {
      return {
        added: false,
        message: "Category must be a non-empty string.",
      };
    }

    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return {
        added: false,
        message: "Amount must be a positive finite number.",
      };
    }

    const nextId = expenses.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const record = {
      id: nextId,
      category: category.trim().toLowerCase(),
      amount,
    };
    expenses.push(record);

    return {
      added: true,
      currency: "INR",
      expense: record,
      note: "Stored in memory for this session; changes reset when the server restarts.",
    };
  }

  return {
    getTotalExpenses,
    getCategoryExpenses,
    getExpenseBreakdown,
    getBudgetStatus,
    addExpense,
  };
}

/**
 * Wraps the deterministic store methods into LangChain tools with Zod validation.
 */
export function createExpenseTools(store, { isMutationAuthorized = () => false } = {}) {
  const getTotalExpensesTool = tool(
    async () => {
      console.log("[Expense Tool Called] get_total_expenses:", JSON.stringify({}));
      return JSON.stringify(store.getTotalExpenses());
    },
    {
      name: "get_total_expenses",
      description: "Get the total expenditure in INR across all recorded expenses this month.",
      schema: z.object({}),
    }
  );

  const getCategoryExpensesTool = tool(
    async ({ category }) => {
      console.log("[Expense Tool Called] get_category_expenses:", JSON.stringify({ category }));
      return JSON.stringify(store.getCategoryExpenses(category));
    },
    {
      name: "get_category_expenses",
      description:
        "Get total spending in INR for a specific expense category (e.g., food, travel, shopping, entertainment, utilities).",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1, "Category must be a non-empty string")
          .describe("The expense category name to look up."),
      }),
    }
  );

  const getExpenseBreakdownTool = tool(
    async () => {
      console.log("[Expense Tool Called] get_expense_breakdown:", JSON.stringify({}));
      return JSON.stringify(store.getExpenseBreakdown());
    },
    {
      name: "get_expense_breakdown",
      description:
        "Get spending grouped by category in INR, sorted from highest to lowest, including the highest-spending category.",
      schema: z.object({}),
    }
  );

  const getBudgetStatusTool = tool(
    async ({ proposedAmount }) => {
      console.log("[Expense Tool Called] get_budget_status:", JSON.stringify({ proposedAmount }));
      return JSON.stringify(store.getBudgetStatus(proposedAmount));
    },
    {
      name: "get_budget_status",
      description:
        "Get the monthly budget, total spent, and remaining balance in INR. Optionally pass proposedAmount to check whether an additional purchase fits in the remaining budget.",
      schema: z.object({
        proposedAmount: z
          .number()
          .finite()
          .positive()
          .optional()
          .describe(
            "Optional positive INR amount for a hypothetical/proposed purchase to check against remaining budget."
          ),
      }),
    }
  );

  const addExpenseTool = tool(
    async ({ category, amount }) => {
      console.log("[Expense Tool Called] add_expense:", JSON.stringify({ category, amount }));
      const authorized = isMutationAuthorized();
      return JSON.stringify(store.addExpense({ category, amount, authorized }));
    },
    {
      name: "add_expense",
      description:
        "Add a new expense record in INR to in-memory storage. Only succeeds when the application request explicitly authorizes mutations.",
      schema: z.object({
        category: z
          .string()
          .trim()
          .min(1, "Category must be a non-empty string")
          .describe("Category for the new expense (e.g., food, travel)."),
        amount: z
          .number()
          .finite()
          .positive()
          .describe("Positive expense amount in INR."),
      }),
    }
  );

  return [
    getTotalExpensesTool,
    getCategoryExpensesTool,
    getExpenseBreakdownTool,
    getBudgetStatusTool,
    addExpenseTool,
  ];
}
