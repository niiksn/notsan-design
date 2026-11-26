# Änderungen

## 1.0.0 — 2026-11-26

Erste Fassung, zusammengeführt aus `design-system.html` (v2.0) und den Lernseiten der NotSan Library.

- Tokens vereinheitlicht: Schriftgrößen der Startseite (`--text-xs` 0.6875 → 0.8125 rem usw.) an das Design System angeglichen; `--color-text-muted` einheitlich `#5a7d9e` (`#3e5b7a` war auf dem Hintergrund zu kontrastarm); in Palette „Jan“ warmer Text aus `schockformen.html` übernommen, `--color-text-muted` dort auf `#8a7548` aufgehellt.
- Neu: `--color-on-accent`, `--glow-color`, `--nav-bg` – damit Buttons, Glow und Navigation in allen Paletten stimmen.
- Logo: reines Textlogo „NotSan Library“ (`.ns-logo`). Das Zeichen (Kreuz über offenem Buch) nur als Favicon/App-Symbol.
- Neu: `.ns-logo`, `.ns-drawer` (Handy-Menü als `<dialog>`), `.ns-tabs`, `.ns-steps`, `.ns-table`, `.ns-footer`, `.ns-scanner`, `.alert-accent`, `.card-error`.
- `notsan.js`: Tooltips per Tastatur bedienbar und mit Escape schließbar, Lightbox als `<dialog>`, Scroll-Reveal, Handy-Menü, Meldung an LippOS. Inhalte nur per `textContent`.
- Bewegung nur bei `prefers-reduced-motion: no-preference`.
