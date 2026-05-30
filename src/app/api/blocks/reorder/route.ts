export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db, schema, ensureDb, saveDb } from "@/db";
import { eq } from "drizzle-orm";

export async function PUT(request: NextRequest) {
  await ensureDb();
  const body = await request.json();
  const { blocks: reorderedBlocks } = body;

  if (!Array.isArray(reorderedBlocks)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const now = new Date().toISOString();

  for (const block of reorderedBlocks) {
    db.update(schema.blocks)
      .set({ order: block.order, updatedAt: now })
      .where(eq(schema.blocks.id, block.id))
      .run();
  }

  saveDb();
  return NextResponse.json({ success: true });
}
