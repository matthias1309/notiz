"use client";

import { Extension, Range } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion from "@tiptap/suggestion";

export type SlashCommandItem = {
  title: string;
  description: string;
  icon: string;
  command: (props: { editor: import("@tiptap/core").Editor; range: Range }) => void;
};

export const slashCommandPluginKey = new PluginKey("slash-command");

function createItemEl(item: SlashCommandItem, index: number): HTMLDivElement {
  const el = document.createElement("div");
  el.className = `slash-menu-item ${index === 0 ? "is-selected" : ""}`;
  el.innerHTML = `<span>${item.icon}</span><span><strong>${item.title}</strong><br/><small>${item.description}</small></span>`;
  return el;
}

function moveSelection(dom: HTMLDivElement, direction: 1 | -1) {
  const selected = dom.querySelector(".is-selected");
  const allItems = dom.querySelectorAll(".slash-menu-item");
  const current = Array.from(allItems).indexOf(selected as Element);
  const next = direction === 1
    ? Math.min(current + 1, allItems.length - 1)
    : Math.max(current - 1, 0);
  allItems.forEach((el, i) => el.classList.toggle("is-selected", i === next));
}

const SlashCommand = Extension.create<{ items: SlashCommandItem[] }>({
  name: "slash-command",

  addOptions() {
    return { items: [] };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        pluginKey: slashCommandPluginKey,
        char: "/",
        command: ({ editor, range, props }) => {
          props.command({ editor, range });
        },
        items: ({ query }) => {
          return this.options.items.filter((item) =>
            item.title.toLowerCase().includes(query.toLowerCase())
          ).slice(0, 10);
        },
        render: () => {
          let dom: HTMLDivElement | null = null;

          function renderItems(props: { editor: import("@tiptap/core").Editor; range: Range; items: SlashCommandItem[] }) {
            if (!dom) return;
            dom.innerHTML = "";

            props.items.forEach((item, index) => {
              const el = createItemEl(item, index);

              el.addEventListener("mousedown", (e) => {
                e.preventDefault();
                item.command({ editor: props.editor, range: props.range });
              });

              el.addEventListener("mouseenter", () => {
                dom?.querySelectorAll(".slash-menu-item").forEach((e, i) => {
                  e.classList.toggle("is-selected", i === index);
                });
              });

              dom!.appendChild(el);
            });
          }

          return {
            onStart: (props) => {
              dom = document.createElement("div");
              dom.className = "slash-menu";
              renderItems(props);
              document.body.appendChild(dom);
            },

            onUpdate: (props) => {
              if (!dom) return;
              renderItems(props);

              const { view } = props.editor;
              const coords = view.coordsAtPos(props.range.from);
              dom.style.position = "absolute";
              dom.style.left = `${Math.min(coords.left, window.innerWidth - 220)}px`;
              dom.style.top = `${coords.bottom + 4}px`;
            },

            onExit: () => {
              if (dom && dom.parentNode) {
                dom.parentNode.removeChild(dom);
              }
              dom = null;
            },

            onKeyDown: (props) => {
              if (!dom) return false;
              const key = props.event.key;

              if (key === "ArrowDown" || key === "ArrowUp") {
                props.event.preventDefault();
                moveSelection(dom, key === "ArrowDown" ? 1 : -1);
                return true;
              }

              if (key === "Enter") {
                props.event.preventDefault();
                const selected = dom.querySelector(".is-selected") as HTMLElement | null;
                selected?.click();
                return true;
              }

              return false;
            },
          };
        },
      }),
    ];
  },
});

export default SlashCommand;
