# Starter-Website (NotSan Design 1.1.0)

Fertige, eigenständige Website im NotSan-Design – den ganzen Ordner auf den Webserver kopieren (z. B. nach `SITES_DIR/MeinProjekt`).

- `index.html` – Startseite mit Themenübersicht und Suche (liest `inhalte.js`)
- `beispielthema.html`, `beispielmedikament.html` – Beispielseiten aus den Vorlagen
- `assets/design/` – Design (CSS, JS, Favicon), Kopie aus `dist/`

Wird automatisch von `node tools/build.mjs` erzeugt – Änderungen hier gehen beim nächsten Bauen verloren.
Eigene Website: `node tools/neue-website.mjs --ziel ../MeinProjekt --marke "Mein Projekt"`.
