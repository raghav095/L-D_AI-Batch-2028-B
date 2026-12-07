export function validateShoppingRequest(body) {
  const { prompt } = body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return { valid: false, error: "A non-empty prompt string is required." };
  }
  return { valid: true, data: { prompt: prompt.trim() } };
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

export function logAgentToolCalls(messages = []) {
  for (const msg of messages) {
    const toolCalls = msg?.tool_calls ?? msg?.additional_kwargs?.tool_calls;
    if (Array.isArray(toolCalls) && toolCalls.length > 0) {
      for (const tc of toolCalls) {
        const name = tc?.name ?? tc?.function?.name ?? "unknown_tool";
        const args = tc?.args ?? tc?.function?.arguments ?? {};
        console.log(`[ShoppingAgent Trace] ${name}:`, JSON.stringify(args));
      }
    }
  }
}

export function createShoppingAdvisor(getAgent) {
  return async function adviseShopping({ prompt }) {
    const agent = getAgent();
    const result = await agent.invoke(
      { messages: [{ role: "user", content: prompt }] },
      { recursionLimit: 12 }
    );
    logAgentToolCalls(result?.messages);
    const text = extractMessageText(result?.messages?.at(-1));
    if (!text) {
      throw new Error("Empty response from shopping advisor agent");
    }
    return text;
  };
}
