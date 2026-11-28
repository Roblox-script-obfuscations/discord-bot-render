import { ActivityType, Client, GatewayIntentBits, Partials } from "discord.js";
import { config } from "./config.js";
import { initializeDatabase, loadMemory, loadRecentMessages, saveMessage, countMessages, loadMessagesForSummary, saveMemory, pool } from "./db.js";
import { generateReply, summarizeConversation } from "./ai.js";

const client = new Client({
  intents: [GatewayIntentBits.DirectMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel]
});

const inFlight = new Map<string, Promise<void>>();

function splitDiscordMessage(text: string): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += 1900) chunks.push(text.slice(i, i + 1900));
  return chunks.length ? chunks : ["（空の応答）"];
}

async function maybeSummarize(userId: string): Promise<void> {
  const count = await countMessages(userId);
  if (count < config.summaryTriggerMessages || count % 20 !== 0) return;

  const [oldMemory, messages] = await Promise.all([
    loadMemory(userId),
    loadMessagesForSummary(userId, 30)
  ]);
  const summary = await summarizeConversation(oldMemory, messages);
  if (summary) await saveMemory(userId, summary);
}

client.once("ready", () => {
  console.info(`Logged in as ${client.user?.tag ?? "Discord bot"}`);
  client.user?.setPresence({
    status: "online",
    activities: [{
      name: config.presenceText,
      type: ActivityType.Streaming,
      url: config.streamingUrl
    }]
  });
});

client.on("messageCreate", async (message) => {
  if (message.author.bot || message.webhookId || message.guild) return;
  if (!message.content.trim()) return;

  const userId = message.author.id;
  const previous = inFlight.get(userId) ?? Promise.resolve();

  const task = previous.then(async () => {
    await message.channel.sendTyping();
    await saveMessage(userId, "user", message.content);

    const [memory, history] = await Promise.all([
      loadMemory(userId),
      loadRecentMessages(userId, config.maxContextMessages)
    ]);

    // The latest message has already been persisted, so exclude it from history
    // to avoid sending it twice to the model.
    const priorHistory = history.slice(0, -1);
    const reply = await generateReply(memory, priorHistory, message.content);

    await saveMessage(userId, "assistant", reply);
    for (const chunk of splitDiscordMessage(reply)) {
      await message.reply({ content: chunk, allowedMentions: { parse: [] } });
    }
    await maybeSummarize(userId);
  }).catch(async (error: unknown) => {
    console.error("DM handling failed:", error instanceof Error ? error.message : "Unknown error");
    try {
      await message.reply({
        content: "ごめん、今ちょっと処理に失敗した。少し待ってからもう一度送ってみて。",
        allowedMentions: { parse: [] }
      });
    } catch {
      // The user may have closed the DM or disabled messages.
    }
  }).finally(() => {
    if (inFlight.get(userId) === task) inFlight.delete(userId);
  });

  inFlight.set(userId, task);
});

async function shutdown(signal: string): Promise<void> {
  console.info(`Received ${signal}; shutting down.`);
  client.destroy();
  await pool.end();
  process.exit(0);
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

await initializeDatabase();
await client.login(config.discordToken);
