"use client";

import { Page } from "@/lib/types";
import PageTreeItem from "./PageTreeItem";

type PageTreeProps = {
  pages: Page[];
  activePageId: string | null;
  onSelect: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onDelete: (id: string) => void;
};

function buildTree(pages: Page[]): Page[] {
  const map = new Map<string, Page>();
  const roots: Page[] = [];

  for (const page of pages) {
    map.set(page.id, { ...page });
  }

  for (const page of pages) {
    if (page.parentId && map.has(page.parentId)) {
      continue;
    }
    roots.push(page);
  }

  return roots.sort((a, b) => a.order - b.order);
}

function getChildren(pages: Page[], parentId: string | null): Page[] {
  return pages
    .filter((p) => p.parentId === parentId)
    .sort((a, b) => a.order - b.order);
}

function renderTree(
  pages: Page[],
  parentId: string | null,
  depth: number,
  activePageId: string | null,
  onSelect: (id: string) => void,
  onAddChild: (parentId: string) => void,
  onDelete: (id: string) => void
) {
  const children = getChildren(pages, parentId);

  return children.map((page) => (
    <div key={page.id}>
      <PageTreeItem
        page={page}
        activePageId={activePageId}
        depth={depth}
        onSelect={onSelect}
        onAddChild={onAddChild}
        onDelete={onDelete}
      />
      {renderTree(pages, page.id, depth + 1, activePageId, onSelect, onAddChild, onDelete)}
    </div>
  ));
}

export default function PageTree(props: PageTreeProps) {
  return (
    <div className="flex flex-col gap-0.5">
      {renderTree(
        props.pages,
        null,
        0,
        props.activePageId,
        props.onSelect,
        props.onAddChild,
        props.onDelete
      )}
    </div>
  );
}
