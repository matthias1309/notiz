import { vi, describe, it, expect, beforeAll } from "vitest";
vi.mock("@/db", async () => {
  const { default: createMockDb } = await import("./mock-db.js");
  return createMockDb();
});

import { NextRequest } from "next/server";
const { GET: search } = await import("@/app/api/search/route");
const { POST: createPage } = await import("@/app/api/pages/route");

describe("Search API", () => {
  beforeAll(async () => {
    const titles = ["Meeting Notes", "Project Ideas", "Shopping List"];
    for (const title of titles) {
      const req = new NextRequest("http://localhost:3000/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, order: 0 }),
      });
      await createPage(req);
    }
  });

  it("GET /api/search?q=Meeting — findet passende Pages", async () => {
    const req = new NextRequest("http://localhost:3000/api/search?q=Meeting");
    const res = await search(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.pages.length).toBe(1);
    expect(body.pages[0].title).toBe("Meeting Notes");
  });

  it("GET /api/search?q=project — case-insensitive Suche", async () => {
    const req = new NextRequest("http://localhost:3000/api/search?q=project");
    const res = await search(req);
    const body = await res.json();
    expect(body.pages.length).toBe(1);
    expect(body.pages[0].title).toBe("Project Ideas");
  });

  it("GET /api/search?q= — leere Query gibt leeres Ergebnis", async () => {
    const req = new NextRequest("http://localhost:3000/api/search?q=");
    const res = await search(req);
    const body = await res.json();
    expect(body.pages.length).toBe(0);
    expect(body.blocks.length).toBe(0);
  });

  it("GET /api/search?q=xyz — kein Treffer", async () => {
    const req = new NextRequest("http://localhost:3000/api/search?q=xyz");
    const res = await search(req);
    const body = await res.json();
    expect(body.pages.length).toBe(0);
  });
});
