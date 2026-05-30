import initSqlJs from "sql.js";
import { drizzle } from "drizzle-orm/sql-js";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

const dbPath = process.env.TEST_DB_PATH
  ? process.env.TEST_DB_PATH
  : path.join(process.cwd(), "data", "notion.db");

export let db: ReturnType<typeof drizzle>;
let sqliteInstance: any = null;
let initPromise: Promise<void> | null = null;

async function init() {
  const SQL = await initSqlJs();
  if (process.env.TEST_DB_MODE === "memory") {
    sqliteInstance = new SQL.Database();
  } else if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    sqliteInstance = new SQL.Database(buffer);
  } else {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    sqliteInstance = new SQL.Database();
  }
  sqliteInstance.run("PRAGMA foreign_keys = ON");
  db = drizzle(sqliteInstance, { schema });
}

export async function ensureDb() {
  if (db) return;
  if (!initPromise) initPromise = init();
  await initPromise;
}

export function saveDb() {
  if (!sqliteInstance) return;
  if (process.env.TEST_DB_MODE === "memory") return;
  const data = sqliteInstance.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

export { schema };
