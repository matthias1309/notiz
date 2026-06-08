export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db, schema, ensureDb, saveDb } from "@/db";
import { nanoid } from "nanoid";
import { DEFAULT_BLOCK_CONTENT } from "@/lib/constants";
import { resolveParentId } from "@/lib/db-utils";

export async function GET() {
  await ensureDb();
  const allPages = db.select().from(schema.pages).orderBy(schema.pages.order).all();
  return NextResponse.json(allPages);
}

export async function POST(request: NextRequest) {
  await ensureDb();
  const body = await request.json();
  if (body.title !== undefined && typeof body.title !== "string") {
    return NextResponse.json({ error: "title must be a string" }, { status: 400 });
  }
  const now = new Date().toISOString();
  const id = nanoid();

  const order = typeof body.order === "number" ? body.order : 0;
  const parentId = await resolveParentId(body.parentId ?? null);

  const page = {
    id,
    title: body.title ?? "Untitled",
    icon: body.icon ?? null,
    parentId,
    order,
    createdAt: now,
    updatedAt: now,
  };

  db.insert(schema.pages).values(page).run();

  const blockId = nanoid();
  db.insert(schema.blocks)
    .values({
      id: blockId,
      pageId: id,
      type: "paragraph",
      content: DEFAULT_BLOCK_CONTENT,
      order: 0,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  saveDb();
  return NextResponse.json(page, { status: 201 });
}
