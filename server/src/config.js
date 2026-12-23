require("dotenv").config();

const PROVIDER_BASE_URLS = {
  groq: "https://api.groq.com/openai/v1",
  openrouter: "https://openrouter.ai/api/v1",
  together: "https://api.together.xyz/v1",
};

const DEFAULT_MODELS = {
  groq: "openai/gpt-oss-20b",
  openrouter: "meta-llama/llama-3.1-8b-instruct",
  together: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
};

const provider = (process.env.LLM_PROVIDER || "groq").toLowerCase();

if (!PROVIDER_BASE_URLS[provider]) {
  throw new Error(
    `Unknown LLM_PROVIDER "${provider}". Use "groq", "openrouter", or "together".`
  );
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  allowedOrigins: (process.env.ALLOWED_ORIGINS || "*")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  adminToken: process.env.ADMIN_TOKEN || "",
  llm: {
    provider,
    apiKey: process.env.LLM_API_KEY || "",
    model: process.env.LLM_MODEL || DEFAULT_MODELS[provider],
    baseUrl: PROVIDER_BASE_URLS[provider],
  },
};
