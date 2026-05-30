import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const existing = db.select().from(schema.blocks).where(eq(schema.blocks.id, params.id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };

  if (body.type !== undefined) updates.type = body.type;
  if (body.content !== undefined) updates.content = body.content;
  if (body.order !== undefined) updates.order = body.order;

  db.update(schema.blocks).set(updates).where(eq(schema.blocks.id, params.id)).run();

  const updated = db.select().from(schema.blocks).where(eq(schema.blocks.id, params.id)).get();
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const existing = db.select().from(schema.blocks).where(eq(schema.blocks.id, params.id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Block not found" }, { status: 404 });
  }

  db.delete(schema.blocks).where(eq(schema.blocks.id, params.id)).run();
  return NextResponse.json({ success: true });
}
