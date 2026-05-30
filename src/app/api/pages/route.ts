import { NextRequest, NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function GET() {
  const allPages = db.select().from(schema.pages).orderBy(schema.pages.order).all();
  return NextResponse.json(allPages);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const now = new Date().toISOString();
  const id = nanoid();

  let parentId: string | null = body.parentId ?? null;
  const order = body.order ?? 0;

  if (parentId) {
    const parent = db.select().from(schema.pages).where(eq(schema.pages.id, parentId)).get();
    if (!parent) {
      parentId = null;
    }
  }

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
  const defaultContent = '{"type":"doc","content":[{"type":"paragraph"}]}';
  db.insert(schema.blocks)
    .values({
      id: blockId,
      pageId: id,
      type: "paragraph",
      content: defaultContent,
      order: 0,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  return NextResponse.json(page, { status: 201 });
}
