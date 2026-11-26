# NotSan Design — Briefing für KI-Assistenten

Du erstellst oder überarbeitest Seiten der **NotSan Library** (Lernplattform für die Notfallsanitäter-Ausbildung, Deutsch). Halte dich exakt an dieses Design System.

## Arbeitsweise

- **Neue Website:** `node tools/neue-website.mjs --ziel <Ordner> --marke "<Name>" [--palette …]` – erzeugt `index.html` (Startseite mit Themenübersicht + Suche), `start.js`, `inhalte.js`, `assets/design/`.
- **Neue Seite:** `node tools/neue-seite.mjs --vorlage lernseite|medikament --titel "…" --ziel <Ordner> --gruppe <gruppe>` – legt die Seite aus der Vorlage an und trägt sie in `inhalte.js` ein. Danach nur die Platzhalter-Inhalte ersetzen, Abschnitte nach Bedarf löschen oder duplizieren.
- Ohne Node: Vorlage aus `templates/` kopieren und die `{{PLATZHALTER}}` ersetzen (`{{DESIGN}}` = `assets/design/`, `{{PALETTE}}` = leer oder ` data-theme="niklas"`).
- Vorlagen und Starter nicht von Hand auseinanderlaufen lassen: Änderungen an Seiten-Grundgerüsten in `templates/`, dann `node tools/build.mjs`.

## Pflicht

- Neue Seiten immer aus den Vorlagen in `templates/` aufbauen. Design über `assets/design/notsan-core.css` + `notsan.js` (Kopie aus `dist/`) oder per jsDelivr (`https://cdn.jsdelivr.net/gh/niiksn/notsan-design@1/dist/…`, braucht ein Release `v1.x.x`).
- **Keine eigenen Kopien** von Tokens oder Standard-Komponenten in die Seite schreiben. Nur seitenspezifisches CSS, und darin Farben/Abstände/Schriften ausschließlich über `var(--…)`.
- Palette nur am `<html>` setzen: ohne Attribut = Teal (Standard), `data-theme="niklas"` = Lila, `data-theme="jan"` = Gelb. „Verwende Palette Niklas/Jan“ heißt genau das.
- Logo = nur Text: `<a class="ns-logo" href="index.html"><span class="ns-logo-text">NotSan<span> Library</span></span></a>`. **Kein Bildzeichen** in Navigation, Kopf oder Fuß (das Kreuz-Zeichen ist nur Favicon).
- Sprache der Oberfläche: Deutsch. `lang="de"`.
- Bewegung nur unter `@media (prefers-reduced-motion: no-preference)`; ohne Animation muss alles sichtbar im Endzustand stehen.
- Inhalte per `textContent` einfügen, nie `innerHTML` mit Daten. Keine Inline-Handler (`onclick=`) in neuen Seiten – `addEventListener` verwenden.
- Bis 768 px einspaltig; Navigation wird zum Menü (`.nav-menu-btn` + `<dialog class="ns-drawer">`).

## Tokens (Standard · Teal)

```
Hintergrund  --color-bg #080f1a · --color-bg-elevated #0d1626 · --color-bg-subtle #111e33 · --color-bg-surface #162040
Rahmen       --color-border #1e2f4a · --color-border-strong #263d60 · --color-border-accent #004d6a
Akzent       --color-accent #00b4c8 · -bright #00d4eb · -dim #006878 · -glow rgba(0,180,200,.12) · --color-on-accent #040c16
Sekundär     --color-secondary #4a9eff
Text         --color-text-primary #e8f0fa · -secondary #7a9abd · -muted #5a7d9e · -label #7aa5c0
Status       --color-success #22c08a (Normalbefund) · --color-warning #f0a040 (Grenzwert) · --color-error #e05070 (kritisch) · --color-info #4a9eff
Schrift      --font-display Libre Baskerville 700 · --font-body IBM Plex Sans 300 · --font-mono IBM Plex Mono
Größen       --text-xs .8125rem … --text-4xl 3.75rem · --space-1 .25rem … --space-10 8rem
Radien       --radius-sm 3px · -md 6px · -lg 10px · -xl 16px · -full
Bewegung     --ease-out cubic-bezier(.16,1,.3,1) · --duration-fast 100ms · -normal 220ms · -slow 420ms · -slower 700ms
```

Vollständig: `dist/tokens.json`.

## Typografie

- Überschriften: Libre Baskerville 700, Laufweite −0.02em, Zeilenhöhe 1.15. Hervorhebung im Hero: `<em>` kursiv in Akzentfarbe.
- Overlines/Labels: IBM Plex Mono, Versalien, Laufweite 0.22em (`.section-label`, `.hero-eyebrow`, `.sub-label`).
- Fließtext: IBM Plex Sans 300, Zeilenhöhe 1.85, max. 66 Zeichen.

## Komponenten

`.card` (+ `-accent`, `-warning`, `-error`, `-info`) · `.info-box` · `.ns-steckbrief` (dl mit dt/dd, `.ns-voll` = ganze Breite) · `.ns-dosis` · `.ns-quiz` (Optionen als `<button class="ns-quiz-option">`, richtige mit `data-richtig`, Erklärung `hidden`) · `.ns-accordion` (`<details>`, keine Überschriften im `<summary>`) · `.ns-quellen` (Quellenliste, bei medizinischen Inhalten Pflicht) · `.badge-*` · `.alert-*` (Icon + `.alert-title` + `.alert-desc`) · `.btn-*` · `.stat-card` (Laborwert mit Trend ↑↓→ und Referenzbereich) · `.progress-track/.progress-fill` · `.topic-tag` · `.ns-tabs/.ns-tab` + `.ns-tabpanel` (Startzustand im HTML: `aria-selected` am ersten Reiter, `hidden` an den übrigen Panels) · `.ns-steps` (nummerierter Ablauf) · `.ns-table` · `.hero` + `.hero-stats` · `.section` + `.section-label` „01 — Titel“.

Fachbegriffe: `<span class="term" data-tooltip="Titel: Erklärung in 2–3 Sätzen">Begriff</span>`.
Grafiken: `<figure class="diagram-wrap"><svg role="img" aria-label="…">…</svg><figcaption class="diagram-caption">Abb. 1 — …</figcaption></figure>` – Klick öffnet die Lightbox.

## Stil

Zurückhaltend, präzise, klinisch. Keine bunten Verläufe, keine verspielten Effekte. Akzentfarbe sparsam. Medizinische Inhalte fachlich korrekt und mit Quellenangabe, wo sinnvoll.

## Medizinische Inhalte

- Dosierungen nie erfinden: Platzhalter stehen lassen, wenn keine geprüfte Quelle vorliegt, und immer auf die gültigen SAA/BPR des Rettungsdienstbereichs verweisen.
- Jede Lernseite bekommt eine Quellenliste (`.ns-quellen`).
