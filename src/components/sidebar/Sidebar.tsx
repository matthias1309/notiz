"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DndContext,
  DragEndEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { Page } from "@/lib/types";
import { fetchPages, createPage, deletePage, movePage } from "@/lib/api";
import PageTree from "./PageTree";
import { Plus, Search } from "lucide-react";
import SearchDialog from "../search/SearchDialog";

type SidebarProps = {
  activePageId: string | null;
  onSelectPage: (id: string) => void;
};

export default function Sidebar({ activePageId, onSelectPage }: SidebarProps) {
  const [pages, setPages] = useState<Page[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const loadPages = useCallback(async () => {
    const data = await fetchPages();
    setPages(data);
  }, []);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleCreatePage = async (parentId?: string) => {
    const page = await createPage({
      title: "Untitled",
      parentId: parentId ?? null,
      order: pages.length,
    });
    setPages((prev) => [...prev, page]);
    onSelectPage(page.id);
  };

  const handleDeletePage = async (id: string) => {
    await deletePage(id);
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activePage = pages.find((p) => p.id === active.id);
    const overPage = pages.find((p) => p.id === over.id);
    if (!activePage || !overPage) return;

    const siblings = pages.filter((p) => p.parentId === activePage.parentId);
    const oldIndex = siblings.findIndex((p) => p.id === active.id);
    const newIndex = siblings.findIndex((p) => p.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(siblings, oldIndex, newIndex);
    setPages((prev) =>
      prev.map((p) => {
        const updated = reordered.find((r) => r.id === p.id);
        return updated ? { ...p, order: updated.order } : p;
      })
    );

    for (let i = 0; i < reordered.length; i++) {
      await movePage(reordered[i].id, {
        parentId: activePage.parentId,
        order: i,
      });
    }
  };

  return (
    <>
      <aside className="w-60 bg-[var(--bg-secondary)] border-r border-[var(--border)] flex flex-col h-full">
        <div className="p-3 flex items-center justify-between">
          <span className="font-semibold text-sm">Notion App</span>
          <button
            onClick={() => handleCreatePage()}
            className="p-1 hover:bg-[var(--bg-hover)] rounded"
          >
            <Plus size={16} />
          </button>
        </div>

        <button
          onClick={() => setSearchOpen(true)}
          className="mx-2 mb-2 flex items-center gap-2 px-2 py-1.5 text-sm text-[var(--text-secondary)] border border-[var(--border)] rounded-md hover:bg-[var(--bg-hover)]"
        >
          <Search size={14} />
          <span>Search</span>
          <kbd className="ml-auto text-xs text-[var(--text-secondary)]">⌘K</kbd>
        </button>

        <div className="flex-1 overflow-y-auto px-1">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={pages.map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              <PageTree
                pages={pages}
                activePageId={activePageId}
                onSelect={onSelectPage}
                onAddChild={(parentId) => handleCreatePage(parentId)}
                onDelete={handleDeletePage}
              />
            </SortableContext>
          </DndContext>
        </div>
      </aside>

      {searchOpen && (
        <SearchDialog
          onClose={() => setSearchOpen(false)}
          onSelectPage={(id) => {
            setSearchOpen(false);
            onSelectPage(id);
          }}
        />
      )}
    </>
  );
}
