import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModelV1 } from "@ai-sdk/provider";

const openaiModelId = process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini";

function geminiModelId() {
  return process.env.GEMINI_CHAT_MODEL ?? "gemini-3.5-flash-lite";
}

function geminiLanguageModel(): LanguageModelV1 {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_GENERATIVE_AI_API_KEY is not set on the server");
  }
  return createGoogleGenerativeAI({ apiKey })(geminiModelId());
}

export function getChatLanguageModel(): LanguageModelV1 {
  const llmModel = process.env.LLM_MODEL ?? "openai";

  if (llmModel === "gemini" || llmModel === "anthropic") {
    return geminiLanguageModel();
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set on the server");
  }

  return createOpenAI({ apiKey })(openaiModelId);
}
