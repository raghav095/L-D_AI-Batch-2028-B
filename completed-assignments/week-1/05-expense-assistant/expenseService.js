export function validateExpenseRequest(body) {
  const { prompt, allowExpenseMutation } = body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return { valid: false, error: "A non-empty prompt string is required." };
  }
  if (allowExpenseMutation !== undefined && typeof allowExpenseMutation !== "boolean") {
    return { valid: false, error: "allowExpenseMutation, when provided, must be a boolean." };
  }
  return {
    valid: true,
    data: {
      prompt: prompt.trim(),
      allowExpenseMutation: allowExpenseMutation === true,
    },
  };
}

export function extractMessageText(message) {
  if (!message) return "";
  if (typeof message.text === "string" && message.text.trim()) {
    return message.text.trim();
  }
  if (typeof message.content === "string") {
    return message.content.trim();
  }
  if (Array.isArray(message.content)) {
    return message.content
      .map((block) => {
        if (typeof block === "string") return block;
        if (block && typeof block.text === "string") return block.text;
        return "";
      })
      .join("\n")
      .trim();
  }
  return "";
}

export function createExpenseChatHandler(invokeAgent) {
  return async function handleExpenseChat(input) {
    const result = await invokeAgent(input);
    const text = extractMessageText(result?.messages?.at(-1));
    if (!text) {
      throw new Error("Empty response from expense agent");
    }
    return text;
  };
}
