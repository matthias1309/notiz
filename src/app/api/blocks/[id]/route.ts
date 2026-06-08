export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db, schema, ensureDb, saveDb } from "@/db";
import { eq } from "drizzle-orm";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;
  const body = await request.json();
  if (body.content !== undefined && typeof body.content !== "string") {
    return NextResponse.json({ error: "content must be a string" }, { status: 400 });
  }
  const existing = db.select().from(schema.blocks).where(eq(schema.blocks.id, id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };

  if (body.type !== undefined) updates.type = body.type;
  if (body.content !== undefined) updates.content = body.content;
  if (body.order !== undefined) updates.order = body.order;

  db.update(schema.blocks).set(updates).where(eq(schema.blocks.id, id)).run();
  saveDb();

  const updated = db.select().from(schema.blocks).where(eq(schema.blocks.id, id)).get();
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;

  const existing = db.select().from(schema.blocks).where(eq(schema.blocks.id, id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  db.delete(schema.blocks).where(eq(schema.blocks.id, id)).run();
  saveDb();
  return NextResponse.json({ success: true });
}
