#!/usr/bin/env node
// Neue Seite im NotSan-Design anlegen.
//   node tools/neue-seite.mjs --vorlage lernseite|medikament --titel "Herz" [--untertitel "…"] [--beschreibung "…"]
//        [--bereich "Anatomie & Physiologie"] [--palette teal|niklas|jan] [--marke "NotSan Library"]
//        [--ziel ../NotSanLibrary] [--datei herz.html] [--gruppe anatomie] [--cdn] [--ueberschreiben]
// --gruppe trägt die Seite zusätzlich in <ziel>/inhalte.js ein (Startseite + LippOS zeigen sie dann an).
// Ohne --cdn verweist die Seite auf assets/design/ im Zielordner (wird bei Bedarf angelegt).
import path from 'node:path';
import { argumente, vorlage, fuelle, dateiname, gibtEs, designKopieren, inhalteLesen, inhalteSchreiben, themaEintragen, writeFile, mkdir, CDN, LOKAL, PALETTEN } from './vorlage.mjs';

const a = argumente();
if (a.hilfe || a.help || !a.titel) {
  console.log('Aufruf: node tools/neue-seite.mjs --vorlage lernseite --titel "Herz" --ziel ../MeinOrdner [--gruppe anatomie] [--palette niklas]\nSiehe Kopf dieser Datei für alle Optionen.');
  process.exit(a.titel ? 0 : 1);
}
const vorlageName = a.vorlage || 'lernseite';
if (a.palette && !PALETTEN.has(a.palette)) { console.error('Palette muss teal, niklas oder jan sein.'); process.exit(1); }
const ziel = path.resolve(a.ziel || '.');
const datei = a.datei || dateiname(a.titel) + '.html';
if (!/^[\w.-]+\.html$/.test(datei)) { console.error('Ungültiger Dateiname: ' + datei); process.exit(1); }
const pfad = path.join(ziel, datei);
if (await gibtEs(pfad) && !a.ueberschreiben) { console.error(`${pfad} gibt es schon (--ueberschreiben zum Ersetzen).`); process.exit(1); }

await mkdir(ziel, { recursive: true });
const html = fuelle(await vorlage(vorlageName), {
  TITEL: a.titel,
  ...(a.untertitel && { UNTERTITEL: a.untertitel }),
  ...(a.beschreibung && { BESCHREIBUNG: a.beschreibung }),
  ...(a.bereich ? { BEREICH: a.bereich } : vorlageName === 'medikament' ? { BEREICH: 'Medikamente' } : {}),
  ...(a.marke && { MARKE: a.marke }),
  PALETTE: a.palette || '',
  DESIGN: a.cdn ? CDN : LOKAL,
});
await writeFile(pfad, html);
console.log('Angelegt: ' + pfad);
if (!a.cdn && !(await gibtEs(path.join(ziel, LOKAL, 'notsan-core.css')))) { await designKopieren(ziel); console.log('Design kopiert nach ' + path.join(ziel, LOKAL)); }
if (a.gruppe) {
  const inh = path.join(ziel, 'inhalte.js');
  if (!(await gibtEs(inh))) console.warn('Hinweis: keine inhalte.js im Zielordner – Seite nicht eingetragen.');
  else { const d = await inhalteLesen(inh); const g = themaEintragen(d.daten, a.gruppe, a.titel, datei); await inhalteSchreiben(inh, d); console.log(`In inhalte.js unter „${g}“ eingetragen.`); }
}
