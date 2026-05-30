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
| `npm test` | Vitest (CI-Modus, einmalig) |
| `npm run test:watch` | Vitest (Watch-Modus) |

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

### Deployment (Uberspace)

#### Einmaliges Setup via SSH
```bash
uberspace web domain add matt-maxx.de
uberspace tools version use node 22
git clone git@github.com:matthias1309/notiz.git ~/notes-app
cd ~/notes-app && npm install --build-from-source && npm run build && mkdir -p data && npm run db:migrate
```

#### Daemon einrichten (`~/etc/services.d/notes.ini`)
```ini
[program:notes]
directory=/home/mattmaxx/notes-app
command=npm run start
autostart=true
autorestart=true
environment=NODE_ENV=production,PORT=8500
startsecs=30
stopwaitsecs=10
```

#### Daemon starten
```bash
supervisorctl reread && supervisorctl update
```

#### Web Backend setzen
```bash
uberspace web backend set /notes --http --port 8500 --remove-prefix
```

#### Automatisiertes Deployment
- GitHub Actions bei `git push` auf `main`
- rsync Source → `npm install` → `npm run build` → `db:migrate` → `supervisorctl restart notes`
- Benötigt GitHub Secret `SSH_PRIVATE_KEY`

### Conventions
- `"use client"` in allen interaktiven Komponenten (Sidebar, Editor, Search)
- API fetch-Wrapper in `src/lib/api.ts` — keine direkten fetch-Aufrufe in Komponenten
- Keine Server Components (bis auf layout.tsx)
- Icons: `lucide-react`

# Clean Code Guidelines & Coding Standards

Dieses Projekt folgt den Clean-Code-Prinzipien. Bitte halte dich bei Code-Vorschlägen, Refactorings und neuen Features an die folgenden Regeln:

## 1. Grundprinzipien
- **KISS (Keep It Simple, Stupid):** Wähle die einfachste Lösung. Vermeide Über-Engineering.
- **DRY (Don’t Repeat Yourself):** Keine Logik-Duplikate. Abstrahiere wiederkehrende Muster.
- **YAGNI (You Ain’t Gonna Need It):** Implementiere keine Features "auf Vorrat".
- **Boy Scout Rule:** Hinterlasse den Code sauberer, als du ihn vorgefunden hast.

## 2. Benennung (Naming)
- **Aussagekraft:** Namen müssen den Zweck erfüllen (`elapsedTimeInDays` statt `d`).
- **Aussprechbar & Suchbar:** Vermeide kryptische Abkürzungen.
- **Konsistenz:** Nutze projektweite Begriffe (z. B. bleibe bei `getUser` statt mal `fetchUser` oder `retrieveUser` zu mischen).
- **Domain-Driven:** Nutze Begriffe aus der Fachdomäne des Projekts.

## 3. Funktionen & Methoden
- **Single Responsibility Principle (SRP):** Eine Funktion erledigt genau EINE Aufgabe.
- **Kürze:** Funktionen sollten kurz und linear lesbar sein.
- **Argumente:** Minimiere die Anzahl der Parameter (ideal 0-2). Nutze Objekte für viele Parameter.
- **Keine Seiteneffekte:** Funktionen sollten keine versteckten Änderungen an globalen Zuständen vornehmen.
- **Command-Query-Separation:** Eine Funktion ändert entweder einen Zustand ODER gibt einen Wert zurück, aber nicht beides.

## 4. Kommentare & Dokumentation
- **Self-Documenting Code:** Der Code sollte so klar sein, dass Kommentare (das "Was") überflüssig sind.
- **Warum, nicht Wie:** Kommentare erklären nur komplexe Hintergründe oder Design-Entscheidungen, die nicht aus dem Code ersichtlich sind.
- **Kein "Dead Code":** Auskommentierter Code wird sofort gelöscht (dafür gibt es Git).

## 5. Architektur & Design (SOLID)
- **S**ingle Responsibility: Jede Klasse hat nur einen Verantwortungsbereich.
- **O**pen/Closed: Module sind offen für Erweiterung, aber geschlossen für Modifikation.
- **L**iskov Substitution: Unterklassen müssen ihre Basisklassen ohne Fehler ersetzen können.
- **I**nterface Segregation: Nutze viele spezifische Interfaces statt eines großen "Gott-Interfaces".
- **D**ependency Inversion: Injektiere Abhängigkeiten; hänge von Abstraktionen ab, nicht von Details.

## 6. Fehlerbehandlung
- **Exceptions statt Error-Codes:** Nutze das Exception-Handling der Sprache.
- **Fail Fast:** Prüfe Vorbedingungen frühzeitig und wirf Fehler sofort.
- **Null-Checks vermeiden:** Nutze optionale Typen oder leere Kollektionen statt `null`.

## 7. Testing
- **FIRST-Prinzip:** Tests müssen Fast, Independent, Repeatable, Self-Validating und Timely sein.
- **Lesbarkeit:** Tests dienen als Dokumentation der Anforderungen.
