# Chemiewelten

**Was passiert, wenn du Wasserstoff und Sauerstoff mischst und den Brenner anmachst?** Probier es aus. Hier geht dabei nichts zu Bruch.

**Chemiewelten** ist ein Chemie-Spiel in Pixel-Art für alle von etwa 10 bis 14 Jahren und für alle, die gern experimentieren. Du baust Moleküle, mischst Stoffe, bringst Gleichungen ins Gleichgewicht und füllst Stück für Stück dein eigenes Reaktionsbuch. Vorwissen brauchst du keins.

▶️ **Jetzt spielen: <https://hilderonny.github.io/chemiewelten/>**

Das Spiel läuft direkt im Browser, auf Handy, Tablet und Computer, nach dem ersten Laden auch offline. Es ist kostenlos und braucht keine Anmeldung.

<table>
  <tr>
    <td><img src="docs/screenshots/lab.png" width="240" alt="Freies Labor: Über dem Becherglas lodert eine Flamme, die Knallgasprobe ist neu im Buch"></td>
    <td><img src="docs/screenshots/build.png" width="240" alt="Molekül-Baukasten mit einem fertigen Ethanol-Molekül"></td>
    <td><img src="docs/screenshots/map.png" width="240" alt="Pixel-Karte eines Gebiets mit Weg, Stationen und Forscherfigur"></td>
  </tr>
  <tr>
    <td align="center">Experimentieren</td>
    <td align="center">Moleküle bauen</td>
    <td align="center">Gebiete erkunden</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/balance.png" width="240" alt="Gleichungs-Waage im Gleichgewicht bei der Verbrennung von Methan"></td>
    <td><img src="docs/screenshots/book.png" width="240" alt="Reaktionsbuch mit entdeckten Reaktionen"></td>
    <td><img src="docs/screenshots/elements.png" width="240" alt="Periodensystem mit farbig markierten entdeckten Elementen"></td>
  </tr>
  <tr>
    <td align="center">Gleichungen ausgleichen</td>
    <td align="center">Reaktionen sammeln</td>
    <td align="center">Elemente entdecken</td>
  </tr>
</table>

## Das kannst du machen

- 🧪 **Im freien Labor experimentieren:** Gib bis zu drei Stoffe ins Glas, erhitze, rühre, schalte Licht oder Strom dazu und schau, was passiert. Was du herstellst, kommt ins Regal und wird zur Zutat für das nächste Experiment.
- ⚛️ **Moleküle bauen:** Verbinde Atome mit Einfach-, Doppel- und Dreifachbindungen, vom Wasser bis zum Ethanol.
- ⚖️ **Gleichungen ausgleichen:** Verändere die Mengen, bis die Waage gerade steht.
- 📖 **Das Reaktionsbuch füllen:** 78 Reaktionen warten auf dich. Kommst du nicht weiter, gibt es kostenlose Tipps.
- 🔬 **Elemente sammeln:** Mit deinen Stoffen färbt sich nach und nach das Periodensystem.
- 🏅 **Aufsteigen:** Sammle Sterne, Level, Abzeichen und Erfolge.

## So fängst du an

Du startest im Gebiet **Laborführerschein**. Dort lernst du Schritt für Schritt alle Geräte kennen. Danach öffnen sich das freie Labor und die nächsten Gebiete.

## Neun Gebiete, 72 Lektionen

| Gebiet | Alter | Das erwartet dich | Öffnet nach |
|---|---|---|---|
| **Laborführerschein** | 10–14 | Sicherheit, Laborbank, Baukasten und Waage, mit Prüfung | sofort offen |
| **Stoffe und Teilchen** | 10–12 | Eigenschaften, Zustände, Lösen, Mischen und Trennen | Laborführerschein |
| **Moleküle bauen** | 10–14 | Strichformeln, Kohlenstoff-Ketten, Isomere, Mehrfachbindungen | Laborführerschein |
| **Feuer und Verbrennung** | 11–14 | Feuerdreieck, Brennstoffe, Oxide und Löschen | Stoffe und Teilchen |
| **Säuren und Laugen** | 11–14 | Farbanzeiger, pH-Wert, Neutralisation, Kalk | Stoffe und Teilchen |
| **Nachweise und Fällungen** | 11–14 | Gase erkennen, Goldregen, Stärke und Edelgase | Säuren und Laugen |
| **Küchenchemie** | 10–12 | Rotkohl, Backpulver, Brause und Salzkristalle | Säuren und Laugen |
| **Metalle und Elektronen** | 12–14 | Redoxreihe, Kupferkreislauf, Rost und Batterie | Feuer und Verbrennung, Säuren und Laugen |
| **Kohlenstoff-Welt** | 12–14 | Alkane, Ethen und Ethin, Essigsäure, Isomere | Moleküle bauen, Feuer und Verbrennung |

Die Altersangaben sind Empfehlungen, keine Sperren.

## Fair spielen, ohne Druck

- keine Käufe, keine Werbung, keine Spielwährung
- keine Tageslimits, keine Wartezeiten, keine Serien, die reißen können
- Herzen gelten nur in einer Lektion und füllen sich durch richtige Antworten wieder auf
- was du entdeckt oder verdient hast, bleibt dir

## Für Eltern und Lehrkräfte

- **Datenschutz:** kein Konto und kein Server für Spielstände. Der Spielstand bleibt im Browser des Geräts und lässt sich als Datei sichern und auf ein anderes Gerät übertragen.
- **Sicherheit:** Gefährliche Reaktionen finden nur im Spiel statt, und das Spiel erklärt, warum. Versuche für zu Hause gibt es in der Küchenchemie. **Nur zusammen mit Erwachsenen ausprobieren.**
- **Mit KI erstellt:** Lektionen, Pixel-Art und Code entstehen mit Claude Code. Die App selbst ruft keine KI auf.

Chemiewelten ist das Schwesterprojekt von [Lernwelten](https://github.com/hilderonny/lernwelten), der Lern-App für Programmieren, Sprachen, Geschichte und mehr.

## Für Entwickler

Voraussetzung: Node.js ab Version 22.

```bash
npm install
npm run dev        # Entwicklungsserver
npm test           # Tests
npm run validate   # Inhalte prüfen
npm run e2e        # alle Lektionen im Browser durchspielen (einmalig vorher: npx playwright install chromium)
npm run build      # Produktions-Build nach dist/
npm run check      # Tests, Inhaltsprüfung und Build in einem
```

Technik: Vue 3, Vite, Pinia, Vue Router, vite-plugin-pwa, Zod und Vitest. Ein Push auf `main` veröffentlicht die App über GitHub Pages. Im Entwicklungsserver gibt es zusätzlich die Inhaltsprüfung `#/review?area=<gebiet>` und den Styleguide `#/styleguide`.

Der Spielstand liegt unter dem eigenen Schlüssel `chemiewelten.save` und kommt Lernwelten nicht in die Quere, auch wenn beide unter derselben Adresse laufen.

| Ordner | Inhalt |
|---|---|
| `src/content/` | Gebiete und Lektionen (JSON), Chemie-Daten (`chem/`), Erfolge, Schemas |
| `src/lib/` | Spielregeln (`progression.js`), Antwortprüfung (`grade.js`), Chemie-Regeln (`chem.js`) |
| `src/components/exercises/` | Aufgaben, Molekül-Baukasten, Laborbank, Gleichungs-Waage, Coach |
| `src/stores/game.js` | Spielstand |
| `src/pixel/`, `src/map/` | Pixel-Grafik und Gebietskarten |

Mehr dazu: [Architektur](docs/architecture.md) · [Inhalte erstellen](docs/inhalte-erstellen.md) · [Inhaltsregeln](docs/content-guide.md) · [Annahmen](docs/assumptions.md) · [Meilensteine](plans/)

## Lizenz

[0BSD](LICENSE): frei nutzbar, veränderbar und weitergebbar, ohne Bedingungen.
