"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Page } from "@/lib/types";
import { FileText, Plus, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { useState } from "react";

type PageTreeItemProps = {
  page: Page;
  activePageId: string | null;
  depth: number;
  onSelect: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onDelete: (id: string) => void;
};

export default function PageTreeItem({
  page,
  activePageId,
  depth,
  onSelect,
  onAddChild,
  onDelete,
}: PageTreeItemProps) {
  const [expanded, setExpanded] = useState(true);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: page.id,
    data: { type: "page", page },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    paddingLeft: `${12 + depth * 16}px`,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={`group flex items-center gap-1 px-2 py-1 rounded-md cursor-pointer text-sm hover:bg-[var(--bg-hover)] ${
          activePageId === page.id ? "bg-[var(--bg-hover)]" : ""
        }`}
        onClick={() => onSelect(page.id)}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
          className="p-0.5 opacity-0 group-hover:opacity-100 hover:bg-gray-200 rounded"
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        <span {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing flex items-center gap-1.5 flex-1 min-w-0">
          <FileText size={14} className="text-[var(--text-secondary)] shrink-0" />
          <span className="truncate">{page.title || "Untitled"}</span>
        </span>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddChild(page.id);
          }}
          className="p-0.5 opacity-0 group-hover:opacity-100 hover:bg-gray-200 rounded shrink-0"
        >
          <Plus size={14} />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(page.id);
          }}
          className="p-0.5 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded shrink-0"
        >
          <Trash2 size={14} className="text-red-500" />
        </button>
      </div>
    </div>
  );
}
