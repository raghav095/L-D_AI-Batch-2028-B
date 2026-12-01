import express from "express";
import { validateExpenseRequest } from "./expenseService.js";

export function createApp(handleExpenseChat) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/expenses/chat", async (req, res) => {
    const validation = validateExpenseRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    try {
      const response = await handleExpenseChat(validation.data);
      if (typeof response !== "string" || !response.trim()) {
        return res.status(502).json({ error: "AI service returned an empty response." });
      }
      return res.status(200).json({ response: response.trim() });
    } catch (error) {
      console.error("Expense assistant failed:", error.message);
      return res.status(502).json({ error: "AI service failed." });
    }
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON payload." });
    }
    console.error("Unhandled server error:", err);
    return res.status(500).json({ error: "Internal server error." });
  });

  return app;
}
