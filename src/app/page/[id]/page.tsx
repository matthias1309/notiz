"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { fetchPage, updatePage } from "@/lib/api";
import { Page, Block } from "@/lib/types";
import Sidebar from "@/components/sidebar/Sidebar";
import BlockEditor from "@/components/editor/BlockEditor";

export default function PageView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [page, setPage] = useState<Page | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPage(id)
      .then((data) => {
        setPage(data.page);
        setBlocks(data.blocks);
      })
      .catch((err) => {
        console.error("Failed to fetch page:", err);
        router.push("/");
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleTitleChange = async (title: string) => {
    if (!page) return;
    await updatePage(page.id, { title });
    setPage((prev) => (prev ? { ...prev, title } : prev));
  };

  return (
    <>
      <Sidebar activePageId={id} onSelectPage={(pageId) => router.push(`/page/${pageId}`)} />
      <main className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-[var(--text-secondary)]">Loading...</p>
          </div>
        ) : page ? (
          <div className="max-w-3xl mx-auto px-4 pt-8">
            {page.icon && <span className="text-3xl mb-2 block">{page.icon}</span>}
            <input
              type="text"
              defaultValue={page.title}
              onBlur={(e) => handleTitleChange(e.target.value)}
              className="w-full text-3xl font-bold outline-none bg-transparent mb-4"
              placeholder="Untitled"
            />
            <BlockEditor key={page.id} blocks={blocks} />
          </div>
        ) : null}
      </main>
    </>
  );
}
