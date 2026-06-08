export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db, schema, ensureDb, saveDb } from "@/db";
import { eq } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;

  const page = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();

  if (!page) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const pageBlocks = db
    .select()
    .from(schema.blocks)
    .where(eq(schema.blocks.pageId, id))
    .orderBy(schema.blocks.order)
    .all();

  return NextResponse.json({ page, blocks: pageBlocks });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;
  const body = await request.json();
  if (body.title !== undefined && typeof body.title !== "string") {
    return NextResponse.json({ error: "title must be a string" }, { status: 400 });
  }
  const existing = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };

  if (body.title !== undefined) updates.title = body.title;
  if (body.icon !== undefined) updates.icon = body.icon;

  db.update(schema.pages).set(updates).where(eq(schema.pages.id, id)).run();
  saveDb();

  const updated = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureDb();
  const { id } = await params;

  const existing = db.select().from(schema.pages).where(eq(schema.pages.id, id)).get();

  if (!existing) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }

  db.delete(schema.pages).where(eq(schema.pages.id, id)).run();
  saveDb();
  return NextResponse.json({ success: true });
}
