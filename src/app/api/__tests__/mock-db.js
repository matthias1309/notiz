const initSqlJs = require("sql.js");
const { drizzle } = require("drizzle-orm/sql-js");
const { sqliteTable, text, integer } = require("drizzle-orm/sqlite-core");

let SQL = null;
let initPromise = initSqlJs().then((s) => { SQL = s; });

module.exports = async function createMockDb() {
  if (!SQL) await initPromise;
  const pages = sqliteTable("pages", {
    id: text("id").primaryKey(),
    title: text("title").notNull().default("Untitled"),
    icon: text("icon"),
    parentId: text("parent_id"),
    order: integer("order").notNull().default(0),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  });

  const blocks = sqliteTable("blocks", {
    id: text("id").primaryKey(),
    pageId: text("page_id").notNull(),
    type: text("type").notNull().default("paragraph"),
    content: text("content").notNull().default("{}"),
    order: integer("order").notNull().default(0),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  });

  const sqlite = new SQL.Database();
  sqlite.run("PRAGMA foreign_keys = ON");

  sqlite.run(`
    CREATE TABLE IF NOT EXISTS pages (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL DEFAULT 'Untitled',
      icon TEXT,
      parent_id TEXT REFERENCES pages(id) ON DELETE CASCADE,
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  sqlite.run(`
    CREATE TABLE IF NOT EXISTS blocks (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      type TEXT NOT NULL DEFAULT 'paragraph',
      content TEXT NOT NULL DEFAULT '{}',
      "order" INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  return {
    db: drizzle(sqlite, { schema: { pages, blocks } }),
    schema: { pages, blocks },
    ensureDb: async () => {},
    saveDb: () => {},
  };
};
