import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const existing = db.select().from(schema.pages).where(eq(schema.pages.id, params.id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  let parentId: string | null = body.parentId ?? null;

  if (parentId) {
    const parent = db.select().from(schema.pages).where(eq(schema.pages.id, parentId)).get();
    if (!parent) {
      parentId = null;
    }
  }

  db.update(schema.pages)
    .set({
      parentId,
      order: body.order ?? existing.order,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.pages.id, params.id))
    .run();

  const updated = db.select().from(schema.pages).where(eq(schema.pages.id, params.id)).get();
  return NextResponse.json(updated);
}
