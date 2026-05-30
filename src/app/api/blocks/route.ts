export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db, schema, ensureDb, saveDb } from "@/db";
import { nanoid } from "nanoid";
import { DEFAULT_BLOCK_CONTENT } from "@/lib/constants";

export async function POST(request: NextRequest) {
  await ensureDb();
  const body = await request.json();
  const now = new Date().toISOString();
  const id = nanoid();

  const block = {
    id,
    pageId: body.pageId,
    type: body.type ?? "paragraph",
    content: body.content ?? DEFAULT_BLOCK_CONTENT,
    order: body.order ?? 0,
    createdAt: now,
    updatedAt: now,
  };

  db.insert(schema.blocks).values(block).run();
  saveDb();
  return NextResponse.json(block, { status: 201 });
}
