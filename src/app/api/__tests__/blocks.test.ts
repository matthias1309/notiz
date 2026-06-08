import { vi, describe, it, expect, beforeAll } from "vitest";
vi.mock("@/db", async () => {
  const { default: createMockDb } = await import("./mock-db.js");
  return createMockDb();
});

import { NextRequest } from "next/server";
const { POST: createBlock } = await import("@/app/api/blocks/route");
const { PUT: updateBlock, DELETE: deleteBlock } = await import("@/app/api/blocks/[id]/route");
const { PUT: reorderBlocks } = await import("@/app/api/blocks/reorder/route");
const { POST: createPage } = await import("@/app/api/pages/route");

describe("Blocks API", () => {
  let pageId = "";
  let blockId = "";

  beforeAll(async () => {
    const req = new NextRequest("http://localhost:3000/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Block Test", order: 0 }),
    });
    const res = await createPage(req);
    const body = await res.json();
    pageId = body.id;
  });

  it("POST /api/blocks — erzeugt einen neuen Block", async () => {
    const req = new NextRequest("http://localhost:3000/api/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pageId,
        type: "heading",
        content: '{"type":"doc","content":[{"type":"heading","attrs":{"level":2}}]}',
        order: 1,
      }),
    });

    const res = await createBlock(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.type).toBe("heading");
    expect(body.pageId).toBe(pageId);
    blockId = body.id;
  });

  it("PUT /api/blocks/[id] — aktualisiert Block-Content", async () => {
    const req = new NextRequest(`http://localhost:3000/api/blocks/${blockId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Saved"}]}]}',
      }),
    });

    const res = await updateBlock(req, { params: Promise.resolve({ id: blockId }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    const parsed = JSON.parse(body.content);
    expect(parsed.content[0].content[0].text).toBe("Saved");
  });

  it("DELETE /api/blocks/[id] — löscht einen Block", async () => {
    const delReq = new NextRequest(`http://localhost:3000/api/blocks/${blockId}`, {
      method: "DELETE",
    });
    const delRes = await deleteBlock(delReq, { params: Promise.resolve({ id: blockId }) });
    expect(delRes.status).toBe(200);

    const putReq = new NextRequest(`http://localhost:3000/api/blocks/${blockId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "{}" }),
    });
    const putRes = await updateBlock(putReq, { params: Promise.resolve({ id: blockId }) });
    expect(putRes.status).toBe(404);
  });

  it("PUT /api/blocks/reorder — aktualisiert die Reihenfolge", async () => {
    const b1Req = new NextRequest("http://localhost:3000/api/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, type: "paragraph", content: "{}", order: 0 }),
    });
    const b1 = await (await createBlock(b1Req)).json();

    const b2Req = new NextRequest("http://localhost:3000/api/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, type: "paragraph", content: "{}", order: 1 }),
    });
    const b2 = await (await createBlock(b2Req)).json();

    const reorderReq = new NextRequest("http://localhost:3000/api/blocks/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        blocks: [
          { id: b1.id, order: 1 },
          { id: b2.id, order: 0 },
        ],
      }),
    });

    const res = await reorderBlocks(reorderReq);
    expect(res.status).toBe(200);
  });
});
