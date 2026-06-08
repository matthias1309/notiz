import { vi, describe, it, expect } from "vitest";
vi.mock("@/db", async () => {
  const { default: createMockDb } = await import("./mock-db.js");
  return createMockDb();
});

import { NextRequest } from "next/server";
const { GET: listPages, POST: createPage } = await import("@/app/api/pages/route");
const { GET: getPage, PUT: updatePage, DELETE: deletePage } = await import("@/app/api/pages/[id]/route");

describe("Pages API", () => {
  let pageId = "";

  it("POST /api/pages — erzeugt eine neue Page mit initialem Block", async () => {
    const req = new NextRequest("http://localhost:3000/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Test Page", order: 0 }),
    });

    const res = await createPage(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.title).toBe("Test Page");
    expect(body.id).toBeDefined();
    pageId = body.id;
  });

  it("GET /api/pages — listet alle Pages", async () => {
    const res = await listPages();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(1);
  });

  it("GET /api/pages/[id] — gibt Page + Blocks zurück", async () => {
    const req = new NextRequest(`http://localhost:3000/api/pages/${pageId}`);
    const res = await getPage(req, { params: Promise.resolve({ id: pageId }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.page.title).toBe("Test Page");
    expect(body.blocks.length).toBe(1);
    expect(body.blocks[0].type).toBe("paragraph");
  });

  it("PUT /api/pages/[id] — aktualisiert den Titel", async () => {
    const req = new NextRequest(`http://localhost:3000/api/pages/${pageId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Updated" }),
    });

    const res = await updatePage(req, { params: Promise.resolve({ id: pageId }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.title).toBe("Updated");
  });

  it("GET /api/pages/[id] — 404 für nicht-existente Page", async () => {
    const req = new NextRequest("http://localhost:3000/api/pages/nonexistent");
    const res = await getPage(req, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(res.status).toBe(404);
  });

  it("DELETE /api/pages/[id] — löscht eine Page", async () => {
    const delReq = new NextRequest(`http://localhost:3000/api/pages/${pageId}`, {
      method: "DELETE",
    });
    const delRes = await deletePage(delReq, { params: Promise.resolve({ id: pageId }) });
    expect(delRes.status).toBe(200);

    const getReq = new NextRequest(`http://localhost:3000/api/pages/${pageId}`);
    const getRes = await getPage(getReq, { params: Promise.resolve({ id: pageId }) });
    expect(getRes.status).toBe(404);
  });
});
