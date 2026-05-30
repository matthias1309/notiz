"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { fetchPage, updatePage } from "@/lib/api";
import { Page, Block } from "@/lib/types";
import Sidebar from "@/components/sidebar/Sidebar";
import BlockEditor from "@/components/editor/BlockEditor";

export default function PageView({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [page, setPage] = useState<Page | null>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchPage(params.id)
      .then((data) => {
        setPage(data.page);
        setBlocks(data.blocks);
      })
      .catch(() => {
        router.push("/");
      })
      .finally(() => setLoading(false));
  }, [params.id, router]);

  const handleTitleChange = async (title: string) => {
    if (!page) return;
    await updatePage(page.id, { title });
    setPage((prev) => (prev ? { ...prev, title } : prev));
  };

  if (loading) {
    return (
      <>
        <Sidebar activePageId={params.id} onSelectPage={(id) => router.push(`/page/${id}`)} />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-[var(--text-secondary)]">Loading...</p>
        </main>
      </>
    );
  }

  if (!page) {
    return null;
  }

  return (
    <>
      <Sidebar
        activePageId={params.id}
        onSelectPage={(id) => router.push(`/page/${id}`)}
      />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 pt-8">
          {page.icon && <span className="text-3xl mb-2 block">{page.icon}</span>}
          <input
            type="text"
            defaultValue={page.title}
            onBlur={(e) => handleTitleChange(e.target.value)}
            className="w-full text-3xl font-bold outline-none bg-transparent mb-4"
            placeholder="Untitled"
          />
        </div>
        <BlockEditor
          key={page.id}
          pageId={page.id}
          blocks={blocks}
          onBlocksChange={setBlocks}
        />
      </main>
    </>
  );
}
