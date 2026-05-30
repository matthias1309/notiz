# Notiz

Notion-ähnliche Notizen-App mit Block-Editor, verschachtelten Seiten, Drag & Drop und Volltextsuche.

## Tech-Stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript**
- **TipTap** (ProseMirror) — Block-Editor mit Slash-Commands
- **SQLite** via `better-sqlite3` + **Drizzle ORM**
- **@dnd-kit** — Drag & Drop für Seitenbaum
- **TailwindCSS** — Styling

## Setup

```bash
npm install
npm run db:migrate   # SQLite-Tabellen anlegen (einmalig)
npm run dev          # → http://localhost:3000
```

## Commands

| Befehl | Aktion |
|---|---|
| `npm run dev` | Dev-Server starten |
| `npm run build` | Production-Build + TypeCheck |
| `npm run lint` | ESLint |
| `npm test` | Tests ausführen |
| `npm run test:watch` | Tests im Watch-Modus |
| `npm run db:migrate` | SQLite-Tabellen anlegen |
| `npm run db:studio` | Drizzle Studio (DB-GUI) |

## Features

- **Block-Editor** — Schreib mit `/` für Slash-Commands (Text, H1–H3, Bullet List, Code, Quote, Divider)
- **Text-Formatierung** — Bold, Italic, Strike, Code, Listen, Quote via Toolbar
- **Verschachtelte Seiten** — Seiten können Eltern/Kinder sein (unendlich tief)
- **Drag & Drop** — Seiten im Sidebar-Baum verschieben
- **Volltextsuche** — ⌘K öffnet die Suche (durchsucht Titel + Block-Inhalte)
- **Persistenz** — Daten liegen in `data/notion.db` (SQLite, WAL-Modus)

## Architektur

```
src/
├── app/               # Next.js App Router (Pages + API)
├── components/
│   ├── editor/        # BlockEditor, FormatToolbar
│   ├── sidebar/       # Sidebar, PageTree (Drag & Drop)
│   └── search/        # SearchDialog (⌘K)
├── db/                # Schema, DB-Client, Migration
└── lib/               # Typen, API-Client, Slash-Command
```
