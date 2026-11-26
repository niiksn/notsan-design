# NotSan Design

Das gemeinsame Design System der **NotSan Library** (`n-lippitz.de/NotSanLibrary/`) – „Clinical Precision“: Dark Navy, Medical Teal, Libre Baskerville + IBM Plex. Damit lassen sich **komplette Websites und einzelne Lernseiten** in diesem Stil bauen.

- **Doku mit allen Bausteinen:** [`docs/index.html`](docs/index.html)
- **Fertige Beispiel-Website:** [`starter/`](starter/) – Ordner kopieren, fertig
- **Vorlagen:** [`templates/`](templates/) – Startseite, Lernseite, Medikament
- **Briefing für KI-Assistenten:** [`AGENTS.md`](AGENTS.md)

## Website erstellen (Schnellstart)

Voraussetzung: [Node.js](https://nodejs.org) ab Version 18, keine weiteren Pakete.

```sh
git clone https://github.com/niiksn/notsan-design.git
cd notsan-design

# 1. Neue Website (Startseite mit Themenübersicht und Suche)
node tools/neue-website.mjs --ziel ../MeinProjekt --marke "Rettungs Wiki" --palette jan

# 2. Seiten anlegen und gleich in der Übersicht eintragen
node tools/neue-seite.mjs --vorlage lernseite  --titel "Herz"       --ziel ../MeinProjekt --gruppe anatomie
node tools/neue-seite.mjs --vorlage medikament --titel "Adrenalin" --ziel ../MeinProjekt --gruppe medikamente
```

Danach die Platzhalter-Inhalte der Seiten ersetzen und den Ordner `MeinProjekt` auf den Webserver kopieren (bei LippOS: `SITES_DIR/MeinProjekt` bzw. über „Seiten hochladen“). Die Website ist **eigenständig**: das Design liegt in `assets/design/`, es wird kein CDN gebraucht.

Ohne Kommandozeile: den Ordner [`starter/`](starter/) kopieren und die Beispielseiten anpassen.

| Werkzeug | Optionen |
|---|---|
| `tools/neue-website.mjs` | `--ziel` (Pflicht), `--marke` („Erstes Wort“ normal, Rest in Akzentfarbe), `--titel`, `--untertitel`, `--beschreibung`, `--bereich`, `--palette teal\|niklas\|jan`, `--beispiele`, `--cdn`, `--ueberschreiben` |
| `tools/neue-seite.mjs` | `--titel` (Pflicht), `--vorlage lernseite\|medikament`, `--ziel`, `--datei`, `--gruppe` (Eintrag in `inhalte.js`, unbekannte Gruppe wird angelegt), `--untertitel`, `--beschreibung`, `--bereich`, `--marke`, `--palette`, `--cdn`, `--ueberschreiben` |

`--cdn` verweist statt auf `assets/design/` auf jsDelivr (`@1`). Das funktioniert erst, wenn es im Repo ein Release `v1.x.x` gibt.

### Die Startseite und `inhalte.js`

Die Startseite (`index.html` + `start.js`) baut die Themenübersicht, Brotkrumen und Suche aus `inhalte.js`. Bereiche enthalten Gruppen (oder Lehrjahre), Gruppen enthalten Themen; ein Thema mit `"seite"` wird grün verlinkt, ohne `"seite"` als „folgt noch“ angezeigt. `werkzeuge` erscheinen als Links im Fuß. LippOS liest dieselbe Datei für die Themenleiste der NotSan Library.

## Einbinden

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/niiksn/notsan-design@1/dist/notsan.css">
<script src="https://cdn.jsdelivr.net/gh/niiksn/notsan-design@1/dist/notsan.js" defer></script>
<link rel="icon" href="https://cdn.jsdelivr.net/gh/niiksn/notsan-design@1/dist/favicon.svg" type="image/svg+xml">
```

| Datei | Inhalt |
|---|---|
| `dist/notsan.css` | Tokens + Grundlagen + Komponenten + Animationen, lädt die Webfonts mit (`@import`) |
| `dist/notsan-core.css` | dasselbe **ohne** Webfonts – schneller, wenn die Seite die Google-Fonts selbst per `<link>` lädt (so macht es die Vorlage) |
| `dist/tokens.css` | nur die CSS-Variablen (inkl. Paletten) |
| `dist/tokens.json` | die Variablen maschinenlesbar |
| `dist/notsan.js` | Tooltips (`.term`), Lightbox (`.diagram-wrap`), Scroll-Reveal (`.reveal`), Handy-Menü (`.ns-drawer`), Meldung an LippOS |
| `assets/` | Favicon und App-Symbol (`logo-mark*.svg`), Textlogo als SVG (`logo*.svg`) |

**Hinweis:** jsDelivr liefert `@1` erst, wenn im Repo ein Release `v1.x.x` angelegt ist (GitHub → Releases → „Draft a new release“). Ohne Release die Dateien aus `dist/` neben die Seite legen (macht `tools/neue-website.mjs` automatisch).

**Versionen:** `@1` = immer die neueste 1.x-Version (Korrekturen und neue Bausteine, nichts bricht). `@1.0.0` = eingefroren. Brechende Änderungen bekommen eine neue Hauptversion (`@2`).
jsDelivr hält Dateien zwischen; nach einem neuen Release dauert es bis zu 12 Stunden, bis `@1` den neuen Stand liefert (sofort: Purge unter `https://purge.jsdelivr.net/gh/niiksn/notsan-design@1/dist/notsan.css`).

## Paletten

Standard ist **Teal**. Zwei Alternativen werden nur beim Erstellen einer Seite gesetzt – Nutzer können nicht umschalten:

```html
<html lang="de">                       <!-- Standard · Teal -->
<html lang="de" data-theme="niklas">   <!-- Lila / Violet -->
<html lang="de" data-theme="jan">      <!-- Gelb / Amber -->
```

`data-theme` funktioniert auch auf einem Teilbereich, z. B. `<section data-theme="jan">`.

## Logo

Das Logo ist ein **reines Textlogo**: „NotSan“ in IBM Plex Sans 500, „Library“ in der Akzentfarbe der Palette. Kein Bildzeichen in Navigation, Kopf oder Fuß.

```html
<a class="ns-logo" href="index.html" aria-label="NotSan Library – Startseite">
  <span class="ns-logo-text">NotSan<span> Library</span></span>
</a>
```

Größen: `.ns-logo` (Navigation), `.ns-logo-lg`, `.ns-logo-xl` (Startseite). Das Zeichen (Kreuz über offenem Buch, `assets/favicon.svg`, `assets/logo-mark.svg`) wird nur als Favicon/App-Symbol verwendet.

## Bausteine (Kurzüberblick)

| Bereich | Klassen |
|---|---|
| Layout | `.container`, `.section`, `.section-label`, `.section-title`, `.section-intro`, `.grid-2`, `.grid-3`, `.grid-auto` |
| Kopf | `.nav`, `.nav-links`, `.nav-menu-btn` + `<dialog class="ns-drawer">`, `.hero`, `.hero-eyebrow`, `.hero-stats`, `.ns-scanner` |
| Inhalte | `.card` (`-accent`, `-warning`, `-error`, `-info`), `.info-box`, `.badge` (`-teal`, `-blue`, `-success`, `-warning`, `-error`, `-neutral`), `.alert` (`-info`, `-success`, `-warning`, `-error`, `-accent`) |
| Medizin | `.stat-card`, `.stat-trend-*`, `.progress-track`/`.progress-fill`, `.topic-tag`, `.ns-steps`, `.ns-table`, `.ns-steckbrief`, `.ns-dosis`, `.ns-quellen` |
| Lernen | `.ns-tabs`/`.ns-tab` + `.ns-tabpanel` (Reiter), `.ns-accordion` (aus `<details>`), `.ns-quiz` (Wissens-Check) |
| Interaktiv | `.term[data-tooltip="Titel: Text"]`, `.diagram-wrap` + `.diagram-caption`, `.reveal` |
| Buttons | `.btn` + `-primary`, `-secondary`, `-ghost`, `-danger`, `-success`, `-sm`, `-lg` |
| Fuß | `.ns-footer`, `.ns-footer-inner`, `.ns-footer-meta`, `.ns-footer-tags` |

Ältere Namen aus den bestehenden Lernseiten funktionieren weiter: `.badge-gold`/`.badge-red`/`.badge-green`, `.alert-gold`, `.nav-logo`, `.nav-logo-text`, `#ds-tooltip`.

Nach dynamischem Einfügen von Inhalten: `NotSan.refresh()`.

### Reiter

```html
<div class="ns-tabs" role="tablist" aria-label="Zelltypen">
  <button class="ns-tab" role="tab" type="button" id="t-ery" aria-selected="true">Erythrozyten</button>
  <button class="ns-tab" role="tab" type="button" id="t-leu" aria-selected="false">Leukozyten</button>
</div>
<div class="ns-tabpanel" role="tabpanel" aria-labelledby="t-ery">…</div>
<div class="ns-tabpanel" role="tabpanel" aria-labelledby="t-leu" hidden>…</div>
```

### Wissens-Check

```html
<div class="ns-quiz">
  <p class="ns-quiz-frage">Welche Zellen haben keinen Kern?</p>
  <div class="ns-quiz-optionen">
    <button class="ns-quiz-option" type="button" data-richtig>Erythrozyten</button>
    <button class="ns-quiz-option" type="button">Lymphozyten</button>
  </div>
  <p class="ns-quiz-erklaerung" hidden>Warum …</p>
</div>
```

### Aufklappbar

```html
<div class="ns-accordion" role="group" aria-label="Häufige Fragen">
  <details><summary>Frage?</summary><div class="ns-accordion-inhalt"><p>Antwort.</p></div></details>
</div>
```

## Regeln

1. **Farben, Abstände, Schriften nur über Variablen** (`var(--color-accent)` statt `#00b4c8`), sonst greifen die Paletten nicht.
2. Überschriften Libre Baskerville 700, Fließtext IBM Plex Sans 300, Werte/Labels IBM Plex Mono in Versalien.
3. **Bewegung nur mit `prefers-reduced-motion: no-preference`** – alles Bewegte muss ohne Animation im Endzustand stehen.
4. Bis 768 px einspaltig, Navigation wird zum Menü (`.nav-menu-btn` + `.ns-drawer`).
5. Status-Farben haben feste Bedeutung: Grün = Normalbefund, Orange = Grenzwert/Hinweis, Rot = kritisch/Kontraindikation, Blau = Information/Leitlinie.
6. Texte, die eingefügt werden, nie per `innerHTML`, sondern per `textContent`.

## Bestehende Seite umstellen

1. Den kompletten `:root { … }`-Block und alle Regeln, die es hier schon gibt (`.nav`, `.card`, `.badge`, `.alert`, `.btn`, `.term`, `#ds-tooltip`, `.diagram-wrap`, `.lightbox` …), aus dem `<style>` der Seite löschen.
2. Die Einbinde-Zeilen oben in den `<head>` setzen, Palette per `data-theme` am `<html>`.
3. Eigene Tooltip-/Lightbox-/Reveal-Skripte der Seite entfernen – `notsan.js` übernimmt das.
4. Nur seitenspezifische Teile (z. B. Reagenzglas, Diagramme) im `<style>` lassen, Farben dort über `var(--…)`.

## Weiterentwickeln

Quellen liegen in `src/` (Design) und `templates/` (Seiten), gebaut wird ohne Abhängigkeiten:

```sh
node tools/build.mjs        # schreibt dist/ und erzeugt starter/ neu
```

Danach Version in `package.json` erhöhen, `CHANGELOG.md` ergänzen, committen, taggen (`git tag v1.1.0 && git push --tags`).

## LippOS

LippOS (`niiksn/lippos`) zeigt die Library als eigenes Programm „NotSan Library“. Läuft eine Seite dort im Fenster, meldet `notsan.js` per `postMessage` Titel und Pfad (`{ type: 'notsan:seite', titel, pfad, abschnitt }`), damit LippOS Fenstertitel und Seitenliste mitführt. Es werden keine personenbezogenen Daten übertragen.
