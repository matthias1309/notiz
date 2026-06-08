export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { db, schema, ensureDb } from "@/db";
import { like, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  await ensureDb();

  const q = request.nextUrl.searchParams.get("q") || "";

  if (!q.trim()) {
    return NextResponse.json({ pages: [], blocks: [] });
  }

  const escaped = q.replace(/[%_]/g, "\\$&");
  const searchTerm = `%${escaped}%`;

  const matchingPages = db
    .select()
    .from(schema.pages)
    .where(like(schema.pages.title, sql`${searchTerm} ESCAPE '\\'`))
    .orderBy(schema.pages.updatedAt)
    .limit(20)
    .all();

  const matchingBlocks = db
    .select()
    .from(schema.blocks)
    .where(like(schema.blocks.content, sql`${searchTerm} ESCAPE '\\'`))
    .orderBy(schema.blocks.updatedAt)
    .limit(20)
    .all();

  return NextResponse.json({ pages: matchingPages, blocks: matchingBlocks });
}
