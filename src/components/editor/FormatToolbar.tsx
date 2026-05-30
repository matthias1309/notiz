"use client";

import { Editor } from "@tiptap/core";
import { Bold, Italic, Strikethrough, Code, List, ListOrdered, Quote } from "lucide-react";

type FormatToolbarProps = {
  editor: Editor;
};

export default function FormatToolbar({ editor }: FormatToolbarProps) {
  const buttons = [
    {
      icon: Bold,
      action: () => editor.chain().focus().toggleBold().run(),
      active: editor.isActive("bold"),
      label: "Bold",
    },
    {
      icon: Italic,
      action: () => editor.chain().focus().toggleItalic().run(),
      active: editor.isActive("italic"),
      label: "Italic",
    },
    {
      icon: Strikethrough,
      action: () => editor.chain().focus().toggleStrike().run(),
      active: editor.isActive("strike"),
      label: "Strikethrough",
    },
    {
      icon: Code,
      action: () => editor.chain().focus().toggleCode().run(),
      active: editor.isActive("code"),
      label: "Code",
    },
    {
      icon: List,
      action: () => editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive("bulletList"),
      label: "Bullet List",
    },
    {
      icon: ListOrdered,
      action: () => editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive("orderedList"),
      label: "Ordered List",
    },
    {
      icon: Quote,
      action: () => editor.chain().focus().toggleBlockquote().run(),
      active: editor.isActive("blockquote"),
      label: "Quote",
    },
  ];

  return (
    <div className="flex items-center gap-0.5 px-1 py-1 border-b border-[var(--border)] bg-white">
      {buttons.map((btn) => (
        <button
          key={btn.label}
          onClick={btn.action}
          className={`p-1.5 rounded-md hover:bg-[var(--bg-hover)] ${
            btn.active ? "bg-[var(--bg-hover)] text-[var(--accent)]" : ""
          }`}
          title={btn.label}
        >
          <btn.icon size={16} />
        </button>
      ))}
    </div>
  );
}
