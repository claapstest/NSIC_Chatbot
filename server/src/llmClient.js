const config = require("./config");

const LLM_TIMEOUT_MS = 30_000;

/**
 * Calls an OpenAI-compatible /chat/completions endpoint.
 * Groq and OpenRouter both implement this shape.
 *
 * @param {Array<{role: string, content: string}>} messages
 * @returns {Promise<string>} the assistant's reply text
 */
async function chatComplete(messages) {
  if (!config.llm.apiKey) {
    throw new Error("LLM_API_KEY is not configured");
  }

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${config.llm.apiKey}`,
  };

  if (config.llm.provider === "openrouter") {
    headers["HTTP-Referer"] = config.allowedOrigins[0] || "https://www.nsic.co.in";
    headers["X-Title"] = "NSIC Assistant";
  }

  const body = {
    model: config.llm.model,
    messages,
    temperature: 0.4,
    max_tokens: 1000,
  };

  if (/gpt-oss/.test(config.llm.model)) body.reasoning_effort = "low";

  const response = await fetchWithRetry(`${config.llm.baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `LLM request failed (${config.llm.provider}, ${response.status}): ${errorBody.slice(0, 500)}`
    );
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;

  if (typeof reply !== "string") {
    throw new Error("LLM response did not contain a message.");
  }

  return reply;
}

async function fetchWithRetry(url, options, maxRetries = 2) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, options);
    if (response.status !== 429 || attempt >= maxRetries) return response;

    const body = await response.text().catch(() => "");
    const suggested = /try again in ([\d.]+)s/i.exec(body);
    const waitMs = Math.min(suggested ? parseFloat(suggested[1]) * 1000 + 500 : 3000, 15000);
    await new Promise((resolve) => setTimeout(resolve, waitMs));

    options = { ...options, signal: AbortSignal.timeout(LLM_TIMEOUT_MS) };
  }
}

module.exports = { chatComplete };
