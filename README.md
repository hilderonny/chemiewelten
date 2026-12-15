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
Das Grundgerüst steht (M1): Gebiete, Karte, Lektionen mit Lernkarten und Aufgaben, Herzen, Level, Abzeichen, Erfolge, Spielstand-Export, dazu die eigene Pixel-Grafik (Labor-Karte, Forscherfigur, Navigations-Icons, Abzeichen „Laborführerschein“). Mit M2 kamen die Chemie-Daten (alle 118 Elemente, 105 Stoffe, 78 Reaktionen) und die drei interaktiven Aufgabentypen dazu: Molekül bauen, Laborbank und Gleichungs-Waage, jeweils mit Coach-Schritten, die die Bedienung erklären. Zum Ausprobieren gibt es die Beispiellektion „Erste Experimente“ im Laborführerschein. Mit M3 öffnet sich nach dem Laborführerschein das **freie Labor**: Stoffe aus den Lektionen frei kombinieren; was neu entsteht, kommt ins Regal und ins **Reaktionsbuch** (mit kostenlosen Tipps für noch Unentdecktes). Das **Periodensystem** zeigt alle 118 Elemente und füllt sich mit den Elementen aus deinen Stoffen. Für Entdeckungen gibt es Erfolge. Mit M4 sind die ersten vier Gebiete fertig (32 Lektionen), danach kamen „Säuren und Laugen“, „Nachweise und Fällungen“, „Küchenchemie“, „Metalle und Elektronen“ und „Kohlenstoff-Welt“ dazu (insgesamt 72 Lektionen in 9 Gebieten):

| Gebiet | Alter | Öffnet nach | Inhalt |
|---|---|---|---|
| Laborführerschein | 10–14 | – | Sicherheit und alle Geräte der Laborbank, Molekül-Baukasten und Waage, mit Prüfung |
| Stoffe und Teilchen | 10–12 | Laborführerschein | Eigenschaften, Zustände, Teilchenmodell, Lösen, Gemische, Trennen |
| Moleküle bauen | 10–14 | Laborführerschein | Strichformeln, Kohlenstoff-Ketten, Ethanol und Isomere, Doppel- und Dreifachbindungen |
| Feuer und Verbrennung | 11–14 | Stoffe und Teilchen | Feuerdreieck, Sauerstoff, Brennstoffe, Oxide, Gleichungen ausgleichen, Löschen |
| Säuren und Laugen | 11–14 | Stoffe und Teilchen | Anzeiger, pH-Wert, Neutralisation, Säuren mit Metallen und Kalk, wie Laugen entstehen |
| Nachweise und Fällungen | 11–14 | Säuren und Laugen | Gase nachweisen, Fällungen (Chlorid, Sulfat, Goldregen), Stärke, Wasser, Edelgase und Gold |
| Küchenchemie | 10–12 | Säuren und Laugen | Rotkohl, Backpulver, Brausepulver, Stärke, Zucker, Salzkristalle, Putzen – mit Versuchen für zu Hause (nur mit Erwachsenen) |
| Metalle und Elektronen | 12–14 | Feuer und Verbrennung, Säuren und Laugen | Edel und unedel, Elektronen wandern, Redoxreihe, Kupferkreislauf, Metalle gewinnen, Rost, Strom und Batterie |
| Kohlenstoff-Welt | 12–14 | Moleküle bauen, Feuer und Verbrennung | Alkane, Methanol, Ethen und Ethin, Essigsäure, Isomere, Kohlenstoff im Alltag |

Die Meilensteine stehen in `plans/`, die Entwürfe in `plans/mockups.png`.

Der Spielstand liegt im Browser unter einem eigenen Schlüssel (`chemiewelten.save`) und kommt Lernwelten nicht in die Quere, auch wenn beide unter derselben Adresse laufen.

## Befehle

```
npm install
npm run dev        # Entwicklungsserver
npm test           # Tests
npm run validate   # Inhalte prüfen
npm run e2e        # alle Lektionen im Browser durchspielen (einmalig vorher: npx playwright install chromium)
npm run build      # Produktions-Build nach dist/
```

Inhalte prüfen: `npm run dev`, dann `#/review?area=<gebiet>`. Styleguide: `#/styleguide`. Wie neue Inhalte entstehen, steht in `docs/inhalte-erstellen.md`.

## Aufbau

- `src/content/`: Gebiete und Lektionen (JSON), Chemie-Daten (`chem/`), Erfolge, Schemas
- `src/lib/`: Spielregeln (`progression.js`), Antwortprüfung (`grade.js`) und Chemie-Regeln (`chem.js`)
- `src/components/exercises/`: Aufgaben, Molekül-Baukasten, Laborbank, Gleichungs-Waage, Coach
- `src/stores/game.js`: Spielstand
- `src/pixel/`, `src/map/`: Pixel-Grafik und Gebietskarten
- `plans/`: Meilensteine · `docs/`: Architektur, Annahmen, Inhaltsregeln
