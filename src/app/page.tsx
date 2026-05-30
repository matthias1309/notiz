"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchPages, createPage } from "@/lib/api";
import { Page } from "@/lib/types";
import { FileText, Plus } from "lucide-react";
import Sidebar from "@/components/sidebar/Sidebar";

export default function Dashboard() {
  const [pages, setPages] = useState<Page[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchPages().then(setPages);
  }, []);

  const handleCreatePage = async () => {
    const page = await createPage({ title: "Untitled", order: pages.length });
    setPages((prev) => [...prev, page]);
    router.push(`/page/${page.id}`);
  };

  const recentPages = [...pages]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10);

  return (
    <>
      <Sidebar activePageId={null} onSelectPage={(id) => router.push(`/page/${id}`)} />
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="max-w-md w-full">
          <h1 className="text-2xl font-semibold mb-6">Notion App</h1>

          <button
            onClick={handleCreatePage}
            className="w-full flex items-center gap-3 px-4 py-3 border border-[var(--border)] rounded-lg hover:bg-[var(--bg-hover)] transition-colors"
          >
            <Plus size={20} className="text-[var(--text-secondary)]" />
            <span>New page</span>
          </button>

          {recentPages.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-3">
                Recent pages
              </h2>
              <div className="flex flex-col gap-1">
                {recentPages.map((page) => (
                  <button
                    key={page.id}
                    onClick={() => router.push(`/page/${page.id}`)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--bg-hover)] text-left"
                  >
                    <FileText size={16} className="text-[var(--text-secondary)] shrink-0" />
                    <span className="truncate">{page.title || "Untitled"}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
