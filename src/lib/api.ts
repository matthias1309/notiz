import { Page, Block } from "./types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export async function fetchPages(): Promise<Page[]> {
  const res = await fetch(`${BASE}/api/pages`);
  return res.json();
}

export async function createPage(data: Partial<Page>): Promise<Page> {
  const res = await fetch(`${BASE}/api/pages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updatePage(id: string, data: Partial<Page>): Promise<Page> {
  const res = await fetch(`${BASE}/api/pages/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deletePage(id: string): Promise<void> {
  await fetch(`${BASE}/api/pages/${id}`, { method: "DELETE" });
}

export async function movePage(
  id: string,
  data: { parentId: string | null; order: number }
): Promise<Page> {
  const res = await fetch(`${BASE}/api/pages/${id}/move`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchPage(id: string): Promise<{ page: Page; blocks: Block[] }> {
  const res = await fetch(`${BASE}/api/pages/${id}`);
  return res.json();
}

export async function createBlock(data: Partial<Block>): Promise<Block> {
  const res = await fetch(`${BASE}/api/blocks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateBlock(id: string, data: Partial<Block>): Promise<Block> {
  const res = await fetch(`${BASE}/api/blocks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteBlock(id: string): Promise<void> {
  await fetch(`${BASE}/api/blocks/${id}`, { method: "DELETE" });
}

export async function reorderBlocks(blocks: { id: string; order: number }[]): Promise<void> {
  await fetch(`${BASE}/api/blocks/reorder`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ blocks }),
  });
}

export async function search(
  q: string
): Promise<{ pages: Page[]; blocks: Block[] }> {
  const res = await fetch(`${BASE}/api/search?q=${encodeURIComponent(q)}`);
  return res.json();
}
