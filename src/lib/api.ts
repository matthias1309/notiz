import { Page, Block } from "./types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export function fetchPages(): Promise<Page[]> {
  return request(`${BASE}/api/pages`);
}

export function createPage(data: Partial<Page>): Promise<Page> {
  return request(`${BASE}/api/pages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function updatePage(id: string, data: Partial<Page>): Promise<Page> {
  return request(`${BASE}/api/pages/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function deletePage(id: string): Promise<void> {
  const res = await fetch(`${BASE}/api/pages/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
}

export function movePage(
  id: string,
  data: { parentId: string | null; order: number }
): Promise<Page> {
  return request(`${BASE}/api/pages/${id}/move`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function fetchPage(id: string): Promise<{ page: Page; blocks: Block[] }> {
  return request(`${BASE}/api/pages/${id}`);
}

export function createBlock(data: Partial<Block>): Promise<Block> {
  return request(`${BASE}/api/blocks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function updateBlock(id: string, data: Partial<Block>): Promise<Block> {
  return request(`${BASE}/api/blocks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function deleteBlock(id: string): Promise<void> {
  const res = await fetch(`${BASE}/api/blocks/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
}

export async function reorderBlocks(blocks: { id: string; order: number }[]): Promise<void> {
  const res = await fetch(`${BASE}/api/blocks/reorder`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ blocks }),
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
}

export function search(
  q: string
): Promise<{ pages: Page[]; blocks: Block[] }> {
  return request(`${BASE}/api/search?q=${encodeURIComponent(q)}`);
}
