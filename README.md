# Chemiewelten

Ein Chemie-Lernspiel für Kinder von etwa 10 bis 14 Jahren, als Pixel-Art-Web-App (PWA). Schwesterprojekt von [Lernwelten](https://github.com/hilderonny/lernwelten), mit denselben Grundsätzen, aber zum Anfassen:

- **Moleküle bauen:** Atome an ihren Andockstellen verbinden, Einfach-, Doppel- und Dreifachbindungen.
- **Laborbank:** Stoffe ins Glas geben, erhitzen, rühren, Katalysator dazu, beobachten, was passiert.
- **Gleichungs-Waage:** Reaktionsgleichungen ausgleichen, bis beide Seiten gleich schwer sind.
- **Freies Labor:** ohne Aufgabe kombinieren und entdecken. Was du herstellst, steht danach im Regal und lässt sich weiter verwenden.
- **Reaktionsbuch und Periodensystem:** füllen sich mit allem, was du entdeckst.

Gelernt wird in **Gebieten** (z. B. „Laborführerschein“, „Moleküle bauen“), die wie in Lernwelten als Karte mit Lektionen erscheinen. Das erste Gebiet bringt dir die Bedienung Schritt für Schritt bei.

**Fair:** keine Käufe, keine Währung, keine Tageslimits, keine Wartezeiten, keine Serien. Herzen gelten nur in einer Lektion und füllen sich durchs Lernen wieder auf. Alles läuft lokal im Browser, ohne Konto und ohne Server.

## Stand
Das Grundgerüst steht (M1): Gebiete, Karte, Lektionen mit Lernkarten und Aufgaben, Herzen, Level, Abzeichen, Erfolge, Spielstand-Export, dazu die eigene Pixel-Grafik (Labor-Karte, Forscherfigur, Navigations-Icons, Abzeichen „Laborführerschein“). Labor, Periodensystem und Reaktionsbuch sind schon in der Navigation, kommen aber erst mit M2 und M3. Die Meilensteine stehen in `plans/`, die Entwürfe in `plans/mockups.png`.

Der Spielstand liegt im Browser unter einem eigenen Schlüssel (`chemiewelten.save`) und kommt Lernwelten nicht in die Quere, auch wenn beide unter derselben Adresse laufen.

## Befehle

```
npm install
npm run dev        # Entwicklungsserver
npm test           # Tests
npm run validate   # Inhalte prüfen
npm run build      # Produktions-Build nach dist/
```

Inhalte prüfen: `npm run dev`, dann `#/review?area=<gebiet>`. Styleguide: `#/styleguide`. Wie neue Inhalte entstehen, steht in `docs/inhalte-erstellen.md`.

## Aufbau

- `src/content/`: Gebiete und Lektionen (JSON), Erfolge, Schemas
- `src/lib/`: Spielregeln (`progression.js`) und Antwortprüfung (`grade.js`)
- `src/stores/game.js`: Spielstand
- `src/pixel/`, `src/map/`: Pixel-Grafik und Gebietskarten
- `plans/`: Meilensteine · `docs/`: Architektur, Annahmen, Inhaltsregeln
