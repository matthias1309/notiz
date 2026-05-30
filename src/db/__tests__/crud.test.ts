import { describe, it, expect } from "vitest";
import { createTestDb } from "../test-utils";
import { eq, like } from "drizzle-orm";
import { nanoid } from "nanoid";

// Jeder Test ist in sich abgeschlossen (eigenes Setup, eigene IDs).
// getestete Anforderung steht im it("...")-String

function testDb() {
  const { db, schema } = createTestDb();
  return { db, schema };
}

function t() {
  return new Date().toISOString();
}

// ─── PAGES ───

describe("Pages", () => {
  it("R1: Eine Page muss mit Titel, ID und Timestamps anlegbar sein", () => {
    const { db, schema } = testDb();
    const id = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id, title: "Test", order: 0, createdAt: now, updatedAt: now })
      .run();

    const page = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();
    expect(page).toBeDefined();
    expect(page!.title).toBe("Test");
    expect(page!.createdAt).toBe(now);
  });

  it("R2: Eine Page muss einer anderen Page als Kind untergeordnet werden können (parentId)", () => {
    const { db, schema } = testDb();
    const parentId = nanoid();
    const childId = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id: parentId, title: "Parent", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.pages)
      .values({ id: childId, title: "Child", parentId, order: 1, createdAt: now, updatedAt: now })
      .run();

    const child = db.select().from(schema.pages).where(eq(schema.pages.id, childId)).get();
    expect(child!.parentId).toBe(parentId);
  });

  it("R3: Alle Pages müssen sortiert nach order abrufbar sein", () => {
    const { db, schema } = testDb();
    const now = t();
    const ids = [nanoid(), nanoid(), nanoid()];

    ids.forEach((id, i) => {
      db.insert(schema.pages)
        .values({ id, title: `P${i}`, order: i, createdAt: now, updatedAt: now })
        .run();
    });

    // Einen Eintrag mit order=2 zwischen 0 und 1 schieben
    db.update(schema.pages)
      .set({ order: 1 })
      .where(eq(schema.pages.id, ids[2]))
      .run();

    const all = db.select().from(schema.pages).orderBy(schema.pages.order).all();
    expect(all.length).toBe(3);
    for (let i = 1; i < all.length; i++) {
      expect(all[i].order).toBeGreaterThanOrEqual(all[i - 1].order);
    }
  });

  it("R4: Der Titel einer Page muss aktualisierbar sein", () => {
    const { db, schema } = testDb();
    const id = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id, title: "Old", order: 0, createdAt: now, updatedAt: now })
      .run();

    db.update(schema.pages)
      .set({ title: "New", updatedAt: t() })
      .where(eq(schema.pages.id, id))
      .run();

    const page = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();
    expect(page!.title).toBe("New");
  });

  it("R5: Beim Löschen einer Page müssen alle zugehörigen Blocks gelöscht werden (ON DELETE CASCADE)", () => {
    const { db, schema } = testDb();
    const pageId = nanoid();
    const blockId = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id: pageId, title: "Delete Me", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.blocks)
      .values({ id: blockId, pageId, type: "paragraph", content: "{}", order: 0, createdAt: now, updatedAt: now })
      .run();

    db.delete(schema.pages).where(eq(schema.pages.id, pageId)).run();

    expect(db.select().from(schema.pages).where(eq(schema.pages.id, pageId)).get()).toBeUndefined();
    expect(db.select().from(schema.blocks).where(eq(schema.blocks.id, blockId)).get()).toBeUndefined();
  });
});

// ─── BLOCKS ───

describe("Blocks", () => {
  it("R6: Ein Block muss mit Typ und JSON-Content zu einer Page angelegt werden können", () => {
    const { db, schema } = testDb();
    const pageId = nanoid();
    const blockId = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id: pageId, title: "P", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.blocks)
      .values({
        id: blockId,
        pageId,
        type: "paragraph",
        content: '{"type":"doc","content":[{"type":"paragraph"}]}',
        order: 0,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    const block = db.select().from(schema.blocks).where(eq(schema.blocks.id, blockId)).get();
    expect(block!.type).toBe("paragraph");
    expect(block!.pageId).toBe(pageId);
  });

  it("R7: Der JSON-Content eines Blocks muss aktualisierbar sein", () => {
    const { db, schema } = testDb();
    const pageId = nanoid();
    const blockId = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id: pageId, title: "P", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.blocks)
      .values({ id: blockId, pageId, type: "paragraph", content: "{}", order: 0, createdAt: now, updatedAt: now })
      .run();

    const newContent = '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Hi"}]}]}';
    db.update(schema.blocks)
      .set({ content: newContent, updatedAt: t() })
      .where(eq(schema.blocks.id, blockId))
      .run();

    const block = db.select().from(schema.blocks).where(eq(schema.blocks.id, blockId)).get();
    expect(JSON.parse(block!.content).content[0].content[0].text).toBe("Hi");
  });

  it("R8: Blocks einer Page müssen sortiert nach order abrufbar sein", () => {
    const { db, schema } = testDb();
    const pageId = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id: pageId, title: "P", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.blocks)
      .values({ id: nanoid(), pageId, type: "paragraph", content: "{}", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.blocks)
      .values({ id: nanoid(), pageId, type: "heading", content: "{}", order: 1, createdAt: now, updatedAt: now })
      .run();

    const blocks = db
      .select()
      .from(schema.blocks)
      .where(eq(schema.blocks.pageId, pageId))
      .orderBy(schema.blocks.order)
      .all();

    expect(blocks.length).toBe(2);
    expect(blocks[0].order).toBe(0);
    expect(blocks[1].order).toBe(1);
  });

  it("R9: Ein Block muss gelöscht werden können", () => {
    const { db, schema } = testDb();
    const pageId = nanoid();
    const blockId = nanoid();
    const now = t();

    db.insert(schema.pages)
      .values({ id: pageId, title: "P", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.blocks)
      .values({ id: blockId, pageId, type: "paragraph", content: "{}", order: 0, createdAt: now, updatedAt: now })
      .run();

    db.delete(schema.blocks).where(eq(schema.blocks.id, blockId)).run();

    expect(db.select().from(schema.blocks).where(eq(schema.blocks.id, blockId)).get()).toBeUndefined();
  });
});

// ─── SEARCH ───

describe("Suche", () => {
  it("R10: Pages müssen per LIKE-Query über den Titel durchsuchbar sein", () => {
    const { db, schema } = testDb();
    const now = t();

    db.insert(schema.pages)
      .values({ id: nanoid(), title: "Searchable Document", order: 0, createdAt: now, updatedAt: now })
      .run();
    db.insert(schema.pages)
      .values({ id: nanoid(), title: "Something Else", order: 1, createdAt: now, updatedAt: now })
      .run();

    const results = db
      .select()
      .from(schema.pages)
      .where(like(schema.pages.title, "%Searchable%"))
      .all();

    expect(results.length).toBe(1);
    expect(results[0].title).toBe("Searchable Document");
  });
});
