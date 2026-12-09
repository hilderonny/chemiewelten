# Inhalte erstellen

Die Inhalte von Chemiewelten schreiben Claude-Code-Sessions mit Projekt-Skills. Du gibst die Richtung vor und prüfst alles, bevor es veröffentlicht wird.

## Ablauf für ein Gebiet

1. **Gebiet anlegen oder gliedern:** `/gebiet-gliedern <gebiet>`, z. B. `/gebiet-gliedern molekuele`.
   Claude fragt kurz nach Titel, Alter, Voraussetzungen und Themen, schreibt `area.json` und `outline.json` und zeigt dir die Gliederung als Tabelle. Du gibst sie frei oder bittest um Änderungen.
2. **Lektionen schreiben:** `/lektionen-erstellen <gebiet>` (läuft nach der Freigabe meist direkt weiter).
   Claude schreibt die Lektionen, prüft sie mit `npm run validate` und `npm test` und trägt sie in `area.json` ein.
3. **Prüfen:** `npm run dev`, dann `http://localhost:5173/#/review?area=<gebiet>`. Dort siehst du alle Lernkarten und Aufgaben mit Lösung, Erklärung und Warnungen.
4. **Grafik:** Abzeichen-Symbol und andere Pixel-Grafiken mit `/pixel-art <was>`, z. B. `/pixel-art badge molekuele`. Ansehen unter `#/styleguide`.

## Wo liegt was?

- `src/content/areas.json`: Reihenfolge der Gebiete und Standard-Farben
- `src/content/areas/<gebiet>/area.json`: Titel, Beschreibung, Alter, Freischaltung, Lektionsliste
- `src/content/areas/<gebiet>/outline.json`: Gliederung (wird von der App nicht geladen)
- `src/content/areas/<gebiet>/lessons/<lektion>.json`: die Lektionen
- `docs/content-guide.md`: verbindliche Regeln für alle Inhalte (Englisch, für Claude)

## Wichtig

- IDs von Gebieten und Lektionen stehen in Spielständen. Einmal veröffentlicht, nie umbenennen.
- Altersangaben sind Empfehlungen, keine Sperren.
- Gefährliche Reaktionen gibt es nur im virtuellen Labor, mit Erklärung warum.
