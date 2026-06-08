export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db, schema, ensureDb, saveDb } from "@/db";
import { eq } from "drizzle-orm";
import { resolveParentId } from "@/lib/db-utils";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;
  const body = await request.json();
  const existing = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const parentId = await resolveParentId(body.parentId ?? null);

  db.update(schema.pages)
    .set({
      parentId,
      order: body.order ?? existing.order,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.pages.id, id))
    .run();

  saveDb();

  const updated = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();
  return NextResponse.json(updated);
}
