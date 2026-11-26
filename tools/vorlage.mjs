// Gemeinsame Helfer für die Werkzeuge (ohne Abhängigkeiten)
import { readFile, writeFile, mkdir, copyFile, access } from 'node:fs/promises';
import path from 'node:path';

export const ROOT = new URL('../', import.meta.url);
export const CDN = 'https://cdn.jsdelivr.net/gh/niiksn/notsan-design@1/dist/';
export const LOKAL = 'assets/design/';
export const VORLAGEN = { lernseite: 'lernseite.html', medikament: 'medikament.html', startseite: 'startseite.html' };
export const PALETTEN = new Set(['', 'teal', 'niklas', 'jan']);

// Kommandozeile: --name wert / --schalter
export function argumente(argv = process.argv.slice(2)) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const k = argv[i].slice(2);
    a[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  }
  return a;
}

export const dateiname = (titel) => String(titel).toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'seite';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Platzhalter füllen. werte: TITEL, UNTERTITEL, BESCHREIBUNG, BEREICH, MARKE, PALETTE, DESIGN, STAND
export function fuelle(html, werte) {
  const marke = werte.MARKE || 'NotSan Library';
  const teile = marke.trim().split(/\s+/);
  const w = {
    TITEL: 'Thema', UNTERTITEL: 'prägnanter Untertitel.', BESCHREIBUNG: 'Kurze Einleitung: worum es geht und warum es im Rettungsdienst wichtig ist.',
    BEREICH: 'NotSan Ausbildung', STAND: new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }),
    ...werte,
    MARKE: marke, MARKE_1: teile[0], MARKE_2: teile.slice(1).join(' ') || '',
  };
  const palette = werte.PALETTE && werte.PALETTE !== 'teal' ? ` data-theme="${werte.PALETTE}"` : '';
  return html
    .replace(/<!-- Vorlage[\s\S]*?-->\n/, '') // Vorlagen-Hinweis nicht in die fertige Seite übernehmen
    .replace(/\{\{PALETTE\}\}/g, palette)
    .replace(/\{\{DESIGN\}\}/g, werte.DESIGN || LOKAL)
    .replace(/\{\{(\w+)\}\}/g, (m, k) => (k in w ? esc(w[k]) : m));
}

export async function vorlage(name) {
  if (!VORLAGEN[name]) throw new Error(`Unbekannte Vorlage „${name}“. Möglich: ${Object.keys(VORLAGEN).join(', ')}`);
  return readFile(new URL('templates/' + VORLAGEN[name], ROOT), 'utf8');
}

export async function gibtEs(p) { try { await access(p); return true; } catch { return false; } }

// Design-Dateien (CSS, JS, Favicon) in einen Website-Ordner kopieren
export async function designKopieren(ziel) {
  const dir = path.join(ziel, LOKAL);
  await mkdir(dir, { recursive: true });
  for (const f of ['notsan-core.css', 'notsan.js', 'favicon.svg']) await copyFile(new URL('dist/' + f, ROOT), path.join(dir, f));
}

// inhalte.js lesen/schreiben (nur der JSON-Teil wird verändert, Kopfkommentar bleibt)
export async function inhalteLesen(datei) {
  const t = await readFile(datei, 'utf8');
  const m = /window\.NSL_INHALTE\s*=\s*\{/.exec(t);
  if (!m) throw new Error(datei + ': „window.NSL_INHALTE = {“ nicht gefunden.');
  const start = m.index + m[0].length - 1;
  const ende = t.lastIndexOf('}');
  return { kopf: t.slice(0, start), daten: JSON.parse(t.slice(start, ende + 1)) };
}
export async function inhalteSchreiben(datei, { kopf, daten }) {
  await writeFile(datei, kopf + JSON.stringify(daten, null, 2) + '\n;\n');
}
// Thema in eine Gruppe eintragen (Gruppe wird bei Bedarf im ersten Bereich angelegt)
export function themaEintragen(daten, gruppeId, titel, seite) {
  let gruppe = null;
  for (const b of daten.bereiche || []) for (const g of b.gruppen || []) if (g.id === gruppeId || g.label === gruppeId) gruppe = g;
  if (!gruppe) {
    const b = (daten.bereiche || []).find((x) => x.gruppen) || (daten.bereiche[0] = daten.bereiche[0] || { id: 'inhalte', label: 'Inhalte', gruppen: [] });
    b.gruppen = b.gruppen || [];
    gruppe = { id: dateiname(gruppeId), label: gruppeId, themen: [] };
    b.gruppen.push(gruppe);
  }
  const vorhanden = gruppe.themen.find((t) => t.titel.toLowerCase() === titel.toLowerCase());
  if (vorhanden) vorhanden.seite = seite; else gruppe.themen.push({ titel, seite });
  return gruppe.label;
}

export { writeFile, readFile, mkdir, copyFile };
