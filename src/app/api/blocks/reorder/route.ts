import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { blocks: reorderedBlocks } = body;

  if (!Array.isArray(reorderedBlocks)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const now = new Date().toISOString();

  db.transaction((tx) => {
    for (const block of reorderedBlocks) {
      tx.update(schema.blocks)
        .set({ order: block.order, updatedAt: now })
        .where(eq(schema.blocks.id, block.id))
        .run();
    }
  });

  return NextResponse.json({ success: true });
}
