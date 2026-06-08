import { db, schema, ensureDb } from "@/db";
import { eq } from "drizzle-orm";

export async function resolveParentId(parentId: string | null): Promise<string | null> {
  if (!parentId) return null;
  await ensureDb();
  const parent = db.select().from(schema.pages).where(eq(schema.pages.id, parentId)).get();
  return parent ? parentId : null;
}
