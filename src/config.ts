import "dotenv/config";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function positiveInt(name: string, fallback: number): number {
  const parsed = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const config = {
  discordToken: required("DISCORD_BOT_TOKEN"),
  openaiApiKey: required("OPENAI_API_KEY"),
  databaseUrl: required("DATABASE_URL"),
  openaiModel: process.env.OPENAI_MODEL?.trim() || "gpt-5-mini",
  streamingUrl: process.env.STREAMING_URL?.trim() || "https://www.twitch.tv/",
  presenceText: process.env.PRESENCE_TEXT?.trim() || "Code:All | Select:None | Hack:None",
  memoryMode: (process.env.MEMORY_MODE?.trim() || "adaptive") as "adaptive" | "always" | "off",
  maxContextMessages: positiveInt("MAX_CONTEXT_MESSAGES", 20),
  summaryTriggerMessages: positiveInt("SUMMARY_TRIGGER_MESSAGES", 40),
  logLevel: process.env.LOG_LEVEL ?? "info"
};
