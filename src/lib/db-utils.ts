import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

export function resolveParentId(parentId: string | null): string | null {
  if (!parentId) return null;
  const parent = db.select().from(schema.pages).where(eq(schema.pages.id, parentId)).get();
  return parent ? parentId : null;
}
