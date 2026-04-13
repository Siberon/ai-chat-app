import dotenv from "dotenv";

dotenv.config();

const CHAT_PROVIDERS = ["mock", "openai"] as const;
type ChatProvider = (typeof CHAT_PROVIDERS)[number];

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getChatProvider(): ChatProvider {
  const value = process.env.CHAT_PROVIDER?.trim() || "mock";

  if (CHAT_PROVIDERS.includes(value as ChatProvider)) {
    return value as ChatProvider;
  }

  throw new Error(
    `Invalid CHAT_PROVIDER: ${value}. Expected one of: ${CHAT_PROVIDERS.join(", ")}.`
  );
}

const chatProvider = getChatProvider();

export const env = {
  port: Number(process.env.PORT ?? 3001),
  webOrigin: process.env.WEB_ORIGIN?.trim() || "http://localhost:3000",
  chatProvider,
  openAiApiKey: chatProvider === "openai" ? getRequiredEnv("OPENAI_API_KEY") : undefined,
  openAiModel: process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini"
};
