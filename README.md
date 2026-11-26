# NotSan Design

Das gemeinsame Design System der **NotSan Library** (`n-lippitz.de/NotSanLibrary/`) – „Clinical Precision“: Dark Navy, Medical Teal, Libre Baskerville + IBM Plex.

Alle Farben, Schriften, Komponenten, das Logo und das Verhalten (Tooltips, Lightbox, Menü …) liegen hier **an einer Stelle**. Lernseiten binden diese Dateien ein, statt das Design jedes Mal zu kopieren. Eine Änderung hier wirkt auf allen Seiten.

- **Doku mit allen Bausteinen:** [`docs/index.html`](docs/index.html) (lokal öffnen oder über GitHub Pages)
- **Vorlage für eine neue Lernseite:** [`templates/lernseite.html`](templates/lernseite.html)
- **Briefing für KI-Assistenten:** [`AGENTS.md`](AGENTS.md)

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
| `assets/` | Logo, Logo-Zeichen, Favicon – je Palette (`-niklas`, `-jan`) |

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

Kreuz (Notfallmedizin) über aufgeschlagenem Buch (Library) in einer abgerundeten Kachel. Inline als SVG übernimmt es automatisch die Akzentfarbe der Palette:

```html
<a class="ns-logo" href="index.html" aria-label="NotSan Library – Startseite">
  <svg class="ns-logo-mark" viewBox="0 0 64 64" aria-hidden="true"><rect class="ns-tile" x="2" y="2" width="60" height="60" rx="14" stroke-width="2"/><path class="ns-cross" d="M27.5 9h9v8.5h8.5v9h-8.5v8.5h-9v-8.5H19v-9h8.5z"/><path class="ns-book" stroke-width="1.8" stroke-linejoin="round" d="M10 41.5Q21 37 32 42.5V54Q21 48.5 10 53zM54 41.5Q43 37 32 42.5V54Q43 48.5 54 53z"/></svg>
  <span class="ns-logo-text">NotSan<span> Library</span></span>
</a>
```

Größen: `.ns-logo` (Navigation), `.ns-logo-lg`, `.ns-logo-xl` (Startseite, gestapelt). Unter 24 px das Favicon verwenden.

## Bausteine (Kurzüberblick)

| Bereich | Klassen |
|---|---|
| Layout | `.container`, `.section`, `.section-label`, `.section-title`, `.section-intro`, `.grid-2`, `.grid-3`, `.grid-auto` |
| Kopf | `.nav`, `.nav-links`, `.nav-menu-btn` + `<dialog class="ns-drawer">`, `.hero`, `.hero-eyebrow`, `.hero-stats`, `.ns-scanner` |
| Inhalte | `.card` (`-accent`, `-warning`, `-error`, `-info`), `.info-box`, `.badge` (`-teal`, `-blue`, `-success`, `-warning`, `-error`, `-neutral`), `.alert` (`-info`, `-success`, `-warning`, `-error`, `-accent`) |
| Medizin | `.stat-card`, `.stat-trend-*`, `.progress-track`/`.progress-fill`, `.topic-tag`, `.ns-tabs`/`.ns-tab`, `.ns-steps`, `.ns-table` |
| Interaktiv | `.term[data-tooltip="Titel: Text"]`, `.diagram-wrap` + `.diagram-caption`, `.reveal` |
| Buttons | `.btn` + `-primary`, `-secondary`, `-ghost`, `-danger`, `-success`, `-sm`, `-lg` |
| Fuß | `.ns-footer`, `.ns-footer-inner`, `.ns-footer-meta`, `.ns-footer-tags` |

Ältere Namen aus den bestehenden Lernseiten funktionieren weiter: `.badge-gold`/`.badge-red`/`.badge-green`, `.alert-gold`, `.nav-logo`, `.nav-logo-text`, `#ds-tooltip`.

Nach dynamischem Einfügen von Inhalten: `NotSan.refresh()`.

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

Quellen liegen in `src/`, gebaut wird ohne Abhängigkeiten:

```sh
node tools/build.mjs        # schreibt dist/
```

Danach Version in `package.json` erhöhen, `CHANGELOG.md` ergänzen, committen, taggen (`git tag v1.1.0 && git push --tags`).

## LippOS

LippOS (`niiksn/lippos`) zeigt die Library als eigenes Programm „NotSan Library“. Läuft eine Seite dort im Fenster, meldet `notsan.js` per `postMessage` Titel und Pfad (`{ type: 'notsan:seite', titel, pfad, abschnitt }`), damit LippOS Fenstertitel und Seitenliste mitführt. Es werden keine personenbezogenen Daten übertragen.
