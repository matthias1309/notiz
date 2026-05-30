# Anforderungen

## Pages

| ID | Anforderung | Status |
|---|---|---|
| R1 | Eine Page muss mit Titel, ID und Timestamps anlegbar sein | ✅ |
| R2 | Eine Page muss einer anderen Page als Kind untergeordnet werden können (parentId) | ✅ |
| R3 | Alle Pages müssen sortiert nach order abrufbar sein | ✅ |
| R4 | Der Titel einer Page muss aktualisierbar sein | ✅ |
| R5 | Beim Löschen einer Page müssen alle zugehörigen Blocks gelöscht werden (ON DELETE CASCADE) | ✅ |

## Blocks

| ID | Anforderung | Status |
|---|---|---|
| R6 | Ein Block muss mit Typ und JSON-Content zu einer Page angelegt werden können | ✅ |
| R7 | Der JSON-Content eines Blocks muss aktualisierbar sein | ✅ |
| R8 | Blocks einer Page müssen sortiert nach order abrufbar sein | ✅ |
| R9 | Ein Block muss gelöscht werden können | ✅ |

## Suche

| ID | Anforderung | Status |
|---|---|---|
| R10 | Pages müssen per LIKE-Query über den Titel durchsuchbar sein | ✅ |
