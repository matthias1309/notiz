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

function renderTree(
  pages: Page[],
  parentId: string | null,
  depth: number,
  activePageId: string | null,
  onSelect: (id: string) => void,
  onAddChild: (parentId: string) => void,
  onDelete: (id: string) => void
) {
  const children = pages
    .filter((p) => p.parentId === parentId)
    .sort((a, b) => a.order - b.order);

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
