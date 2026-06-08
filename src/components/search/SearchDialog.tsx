"use client";

import { useState, useEffect, useRef } from "react";
import { search } from "@/lib/api";
import { Page, Block } from "@/lib/types";
import { FileText, Type, Search as SearchIcon, X } from "lucide-react";

type SearchDialogProps = {
  onClose: () => void;
  onSelectPage: (id: string) => void;
};

export default function SearchDialog({ onClose, onSelectPage }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [pages, setPages] = useState<Page[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      return;
    }

    const timer = setTimeout(async () => {
      const result = await search(query);
      setPages(result.pages);
      setBlocks(result.blocks);
      setSelectedIndex(0);
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  type SearchResult = { id: string; label: string; type: "page" | "block"; pageId?: string };

  const results: SearchResult[] = [
    ...pages.map((p) => ({ id: p.id, label: p.title, type: "page" as const })),
    ...blocks.map((b) => ({
      id: b.id,
      label: `Block: ${b.type}`,
      type: "block" as const,
      pageId: b.pageId,
    })),
  ];

  function navigateTo(result: SearchResult) {
    onSelectPage(result.type === "page" ? result.id : result.pageId!);
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = results[selectedIndex];
      if (selected) navigateTo(selected);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/30"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-2xl border border-[var(--border)] w-[520px] max-h-[400px] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[var(--border)]">
          <SearchIcon size={16} className="text-[var(--text-secondary)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages and blocks..."
            className="flex-1 text-sm outline-none bg-transparent"
          />
          <button onClick={onClose} className="p-0.5 hover:bg-[var(--bg-hover)] rounded">
            <X size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-1">
          {results.length === 0 && query.trim() && (
            <p className="text-sm text-[var(--text-secondary)] text-center py-6">
              No results found
            </p>
          )}

          {results.map((result, index) => (
            <div
              key={`${result.type}-${result.id}`}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer text-sm ${
                index === selectedIndex ? "bg-[var(--bg-hover)]" : ""
              }`}
              onClick={() => navigateTo(result)}
            >
              {result.type === "page" ? (
                <FileText size={14} className="text-[var(--text-secondary)] shrink-0" />
              ) : (
                <Type size={14} className="text-[var(--text-secondary)] shrink-0" />
              )}
              <span className="truncate">
                {result.label}
              </span>
              <span className="ml-auto text-xs text-[var(--text-secondary)]">
                {result.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
