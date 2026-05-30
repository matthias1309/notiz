"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useRef } from "react";
import { Block } from "@/lib/types";
import { updateBlock } from "@/lib/api";
import SlashCommand, { SlashCommandItem } from "@/lib/slash-command";
import FormatToolbar from "./FormatToolbar";

type BlockEditorProps = {
  pageId: string;
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
};

export default function BlockEditor({ blocks }: BlockEditorProps) {
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  const slashItems: SlashCommandItem[] = [
    {
      title: "Text",
      description: "Just start writing with plain text.",
      icon: "📝",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setParagraph().run();
      },
    },
    {
      title: "Heading 1",
      description: "Big section heading.",
      icon: "🔠",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run();
      },
    },
    {
      title: "Heading 2",
      description: "Medium section heading.",
      icon: "🔡",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run();
      },
    },
    {
      title: "Heading 3",
      description: "Small section heading.",
      icon: "🔤",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run();
      },
    },
    {
      title: "Bullet List",
      description: "Create a simple bullet list.",
      icon: "•",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run();
      },
    },
    {
      title: "Numbered List",
      description: "Create a list with numbering.",
      icon: "1",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run();
      },
    },
    {
      title: "Code",
      description: "Capture a code snippet.",
      icon: "💻",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setCodeBlock().run();
      },
    },
    {
      title: "Quote",
      description: "Capture a quote.",
      icon: "💬",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBlockquote().run();
      },
    },
    {
      title: "Divider",
      description: "Visually divide blocks.",
      icon: "—",
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHorizontalRule().run();
      },
    },
  ];

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: "Type '/' for commands, or start writing...",
      }),
      SlashCommand.configure({ items: slashItems }),
    ],
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      const currentBlocks = blocksRef.current;
      if (currentBlocks.length > 0) {
        const content = JSON.stringify(editor.getJSON());
        updateBlock(currentBlocks[0].id, { content }).catch(() => {});
      }
    },
  });

  useEffect(() => {
    if (!editor || blocks.length === 0) return;

    try {
      const content = JSON.parse(blocks[0].content);
      editor.commands.setContent(content);
    } catch {
      editor.commands.setContent({ type: "doc", content: [{ type: "paragraph" }] });
    }
  }, [editor, blocks]);

  useEffect(() => {
    return () => {
      editor?.destroy();
    };
  }, [editor]);

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      {editor && <FormatToolbar editor={editor} />}
      <EditorContent
        editor={editor}
        className="mt-4"
      />
    </div>
  );
}
