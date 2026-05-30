import { Extension } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion from "@tiptap/suggestion";

export type SlashCommandItem = {
  title: string;
  description: string;
  icon: string;
  command: (props: { editor: import("@tiptap/core").Editor; range: import("@tiptap/core").Range }) => void;
};

export const slashCommandPluginKey = new PluginKey("slash-command");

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
          let items: SlashCommandItem[] = [];

          return {
            onStart: (props) => {
              dom = document.createElement("div");
              dom.className = "slash-menu";

              items = props.items as SlashCommandItem[];

              const updateItems = () => {
                if (!dom) return;
                dom.innerHTML = "";
                items.forEach((item, index) => {
                  const itemEl = document.createElement("div");
                  itemEl.className = `slash-menu-item ${index === 0 ? "is-selected" : ""}`;
                  itemEl.innerHTML = `<span>${item.icon}</span><span><strong>${item.title}</strong><br/><small>${item.description}</small></span>`;
                  itemEl.addEventListener("mousedown", (e) => {
                    e.preventDefault();
                    item.command({ editor: props.editor, range: props.range });
                  });
                  itemEl.addEventListener("mouseenter", () => {
                    dom?.querySelectorAll(".slash-menu-item").forEach((el, i) => {
                      el.classList.toggle("is-selected", i === index);
                    });
                  });
                  dom!.appendChild(itemEl);
                });
              };

              updateItems();
              document.body.appendChild(dom);
            },

            onUpdate: (props) => {
              items = props.items as SlashCommandItem[];
              const selectedIndex = 0;
              if (dom) {
                dom.innerHTML = "";
                items.forEach((item, index) => {
                  const itemEl = document.createElement("div");
                  itemEl.className = `slash-menu-item ${index === selectedIndex ? "is-selected" : ""}`;
                  itemEl.innerHTML = `<span>${item.icon}</span><span><strong>${item.title}</strong><br/><small>${item.description}</small></span>`;
                  itemEl.addEventListener("mousedown", (e) => {
                    e.preventDefault();
                    item.command({ editor: props.editor, range: props.range });
                  });
                  dom!.appendChild(itemEl);
                });
              }

              if (dom) {
                const { view } = props.editor;
                const coords = view.coordsAtPos(props.range.from);
                dom.style.position = "absolute";
                dom.style.left = `${Math.min(coords.left, window.innerWidth - 220)}px`;
                dom.style.top = `${coords.bottom + 4}px`;
              }
            },

            onExit: () => {
              if (dom && dom.parentNode) {
                dom.parentNode.removeChild(dom);
              }
              dom = null;
            },

            onKeyDown: (props) => {
              if (!dom) return false;

              const selectedEl = dom.querySelector(".is-selected");
              const allItems = dom.querySelectorAll(".slash-menu-item");

              if (props.event.key === "ArrowDown") {
                props.event.preventDefault();
                const currentIndex = Array.from(allItems).indexOf(selectedEl as Element);
                const nextIndex = Math.min(currentIndex + 1, allItems.length - 1);
                allItems.forEach((el, i) => el.classList.toggle("is-selected", i === nextIndex));
                return true;
              }

              if (props.event.key === "ArrowUp") {
                props.event.preventDefault();
                const currentIndex = Array.from(allItems).indexOf(selectedEl as Element);
                const prevIndex = Math.max(currentIndex - 1, 0);
                allItems.forEach((el, i) => el.classList.toggle("is-selected", i === prevIndex));
                return true;
              }

              if (props.event.key === "Enter") {
                props.event.preventDefault();
                (selectedEl as HTMLElement)?.click();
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
