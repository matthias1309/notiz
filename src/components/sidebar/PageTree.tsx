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

export default function PageTree({ pages, activePageId, onSelect, onAddChild, onDelete }: PageTreeProps) {
  function renderTree(parentId: string | null, depth: number) {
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
        {renderTree(page.id, depth + 1)}
      </div>
    ));
  }

  return (
    <div className="flex flex-col gap-0.5">
      {renderTree(null, 0)}
    </div>
  );
}