# AGENTS.md — Notion-like Notizen App

## Stack
- **Next.js 14** (App Router), **React 18**, **TypeScript**, **TailwindCSS**
- **TipTap** (ProseMirror) für den Block-Editor
- **SQLite** via `better-sqlite3`, **Drizzle ORM**
- **@dnd-kit** für Drag & Drop (Sidebar-Seitenbaum)

## Commands
| Befehl | Aktion |
|---|---|
| `npm run dev` | Dev-Server starten (localhost:3000) |
| `npm run build` | Production-Build + TypeCheck |
| `npm run lint` | ESLint |
| `npm run db:migrate` | SQLite-Tabellen anlegen (muss vor erstem Start laufen) |
| `npm run db:studio` | Drizzle Studio (GUI für SQLite) |

## Architektur

```
src/
├── app/
│   ├── layout.tsx            # Root-Layout (full-height flex)
│   ├── page.tsx              # Dashboard (letzte Seiten, "New Page"-Button)
│   ├── page/[id]/page.tsx    # Seiten-Editor (Sidebar + Titel + BlockEditor)
│   └── api/
│       ├── pages/route.ts           # GET (alle), POST (neu)
│       ├── pages/[id]/route.ts      # GET (page+blocks), PUT, DELETE
│       ├── pages/[id]/move/route.ts # PUT (parentId + order ändern)
│       ├── blocks/route.ts          # POST (neuer Block)
│       ├── blocks/[id]/route.ts     # PUT, DELETE
│       ├── blocks/reorder/route.ts  # PUT (Batch-Order-Update)
│       └── search/route.ts          # GET ?q= (Volltextsuche)
├── components/
│   ├── editor/
│   │   ├── BlockEditor.tsx   # TipTap-Integration + Slash-Commands
│   │   └── FormatToolbar.tsx  # Bold, Italic, Strike, Code, Listen, Quote
│   ├── sidebar/
│   │   ├── Sidebar.tsx        # Seitenleiste inkl. DndContext
│   │   ├── PageTree.tsx       # Rekursiver Baum (parentId-basiert)
│   │   └── PageTreeItem.tsx   # Drag & Drop-fähiger Eintrag
│   └── search/
│       └── SearchDialog.tsx   # ⌘K-Suche
├── db/
│   ├── schema.ts              # Drizzle: pages + blocks Tabellen
│   ├── index.ts               # DB-Client (better-sqlite3, WAL + foreign_keys)
│   └── migrate.ts             # DDL für SQLite (manuell ausführen)
└── lib/
    ├── types.ts               # Page, Block Interfaces
    ├── api.ts                 # API-Client-Funktionen (fetch-Wrapper)
    └── slash-command.ts       # TipTap Slash-Command Extension
```

## Wichtige Details

### Datenbank
- SQLite-Datei liegt in `data/notion.db` (git-ignored)
- WAL-Modus + Foreign Keys aktiviert
- `npm run db:migrate` muss **vor** erstem `npm run dev` laufen
- Bei Schema-Änderungen: `drizzle.config.ts` anpassen, dann `npx drizzle-kit generate` + `npm run db:migrate`

### API-Routen sind Server-seitig (Next.js Route Handler)
- Verwenden `better-sqlite3` synchron — kein `await` nötig
- Alle Endpunkte erwarten/generieren ISO-Datumsstrings
- Pages haben `parentId` (Selbstreferenz) + `order` für Baumstruktur
- Blocks haben `pageId` (FK → pages, ON DELETE CASCADE) + `order`

### Editor (TipTap)
- Slash-Commands via `/`-Taste: Text, H1-H3, Bullet List, Ordered List, Code Block, Quote, Divider
- FormatToolbar für Inline-Formatierung (Bold, Italic, Strike, Code, Listen, Quote)
- Speichert bei `onUpdate` den ersten Block automatisch
- Content wird als ProseMirror-JSON persistiert

### Drag & Drop
- Seiten im Sidebar-Baum via @dnd-kit (SortableContext)
- PointerSensor mit 8px Distanz-Aktivierung (verhindert versehentliches Ziehen)
- Beim Drag-Ende werden `parentId` + `order` der Geschwister aktualisiert

### Suche
- ⌘K öffnet SearchDialog
- Durchsucht `pages.title` und `blocks.content` via SQL `LIKE`
- 200ms Debounce
- Pfeiltasten + Enter-Navigation

### Conventions
- `"use client"` in allen interaktiven Komponenten (Sidebar, Editor, Search)
- API fetch-Wrapper in `src/lib/api.ts` — keine direkten fetch-Aufrufe in Komponenten
- Keine Server Components (bis auf layout.tsx)
- Icons: `lucide-react`
