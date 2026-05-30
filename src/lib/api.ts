import { Page, Block } from "./types";

export async function fetchPages(): Promise<Page[]> {
  const res = await fetch("/api/pages");
  return res.json();
}

export async function createPage(data: Partial<Page>): Promise<Page> {
  const res = await fetch("/api/pages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updatePage(id: string, data: Partial<Page>): Promise<Page> {
  const res = await fetch(`/api/pages/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deletePage(id: string): Promise<void> {
  await fetch(`/api/pages/${id}`, { method: "DELETE" });
}

export async function movePage(
  id: string,
  data: { parentId: string | null; order: number }
): Promise<Page> {
  const res = await fetch(`/api/pages/${id}/move`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchPage(id: string): Promise<{ page: Page; blocks: Block[] }> {
  const res = await fetch(`/api/pages/${id}`);
  return res.json();
}

export async function createBlock(data: Partial<Block>): Promise<Block> {
  const res = await fetch("/api/blocks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateBlock(id: string, data: Partial<Block>): Promise<Block> {
  const res = await fetch(`/api/blocks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteBlock(id: string): Promise<void> {
  await fetch(`/api/blocks/${id}`, { method: "DELETE" });
}

export async function reorderBlocks(blocks: { id: string; order: number }[]): Promise<void> {
  await fetch("/api/blocks/reorder", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ blocks }),
  });
}

export async function search(
  q: string
): Promise<{ pages: Page[]; blocks: Block[] }> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
  return res.json();
}
