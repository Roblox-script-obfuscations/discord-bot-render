import pg from "pg";
import { config } from "./config.js";

const { Pool } = pg;
export const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: process.env.PGSSLMODE === "disable" ? false : { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000
});

export async function initializeDatabase(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS dm_messages (
      id BIGSERIAL PRIMARY KEY,
      discord_user_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS dm_messages_user_created_idx
      ON dm_messages (discord_user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS user_memories (
      discord_user_id TEXT PRIMARY KEY,
      summary TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

export async function saveMessage(userId: string, role: "user" | "assistant", content: string): Promise<void> {
  await pool.query(
    "INSERT INTO dm_messages (discord_user_id, role, content) VALUES ($1, $2, $3)",
    [userId, role, content]
  );
}

export async function loadRecentMessages(userId: string, limit: number) {
  const result = await pool.query(
    `SELECT role, content FROM (
       SELECT role, content, created_at, id
       FROM dm_messages WHERE discord_user_id = $1
       ORDER BY created_at DESC, id DESC LIMIT $2
     ) recent ORDER BY created_at ASC, id ASC`,
    [userId, limit]
  );
  return result.rows as Array<{ role: "user" | "assistant"; content: string }>;
}

export async function loadMemory(userId: string): Promise<string> {
  const result = await pool.query(
    "SELECT summary FROM user_memories WHERE discord_user_id = $1",
    [userId]
  );
  return (result.rows[0]?.summary as string | undefined) ?? "";
}

export async function countMessages(userId: string): Promise<number> {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM dm_messages WHERE discord_user_id = $1",
    [userId]
  );
  return result.rows[0].count as number;
}

export async function loadMessagesForSummary(userId: string, limit: number) {
  const result = await pool.query(
    `SELECT role, content FROM dm_messages
     WHERE discord_user_id = $1
     ORDER BY created_at DESC, id DESC LIMIT $2`,
    [userId, limit]
  );
  return (result.rows as Array<{ role: "user" | "assistant"; content: string }>).reverse();
}

export async function saveMemory(userId: string, summary: string): Promise<void> {
  await pool.query(
    `INSERT INTO user_memories (discord_user_id, summary, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (discord_user_id)
     DO UPDATE SET summary = EXCLUDED.summary, updated_at = NOW()`,
    [userId, summary]
  );
}
