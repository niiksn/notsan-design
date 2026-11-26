#!/usr/bin/env node
// Komplette neue Website im NotSan-Design anlegen (Startseite mit Themenübersicht + Suche).
//   node tools/neue-website.mjs --ziel ../MeinProjekt [--marke "Mein Projekt"] [--titel "Wissen."] [--untertitel "Klar strukturiert."]
//        [--beschreibung "…"] [--bereich "…"] [--palette teal|niklas|jan] [--cdn] [--beispiele]
// Ergebnis: index.html, start.js, inhalte.js, assets/design/ (ohne --cdn). --beispiele legt je eine Lern- und Medikamentenseite an.
import path from 'node:path';
import { argumente, vorlage, fuelle, gibtEs, designKopieren, inhalteLesen, inhalteSchreiben, themaEintragen, writeFile, mkdir, copyFile, ROOT, CDN, LOKAL, PALETTEN } from './vorlage.mjs';

export async function neueWebsite(a) {
  if (!a.ziel) throw new Error('Bitte --ziel angeben (Ordner der neuen Website).');
  if (a.palette && !PALETTEN.has(a.palette)) throw new Error('Palette muss teal, niklas oder jan sein.');
  const ziel = path.resolve(a.ziel);
  if (await gibtEs(path.join(ziel, 'index.html')) && !a.ueberschreiben) throw new Error(`${ziel}/index.html gibt es schon (--ueberschreiben zum Ersetzen).`);
  await mkdir(ziel, { recursive: true });
  const werte = {
    TITEL: a.titel || 'Medizinisches Wissen.', UNTERTITEL: a.untertitel || 'Klar strukturiert.',
    BESCHREIBUNG: a.beschreibung || 'Lernplattform für die Notfallsanitäter-Ausbildung — alles an einem Ort.',
    BEREICH: a.bereich || 'NotSan Ausbildung — Wissensplattform',
    ...(a.marke && { MARKE: a.marke }), PALETTE: a.palette || '', DESIGN: a.cdn ? CDN : LOKAL,
  };
  await writeFile(path.join(ziel, 'index.html'), fuelle(await vorlage('startseite'), werte));
  await copyFile(new URL('templates/start.js', ROOT), path.join(ziel, 'start.js'));
  if (!(await gibtEs(path.join(ziel, 'inhalte.js')))) await copyFile(new URL('templates/inhalte.js', ROOT), path.join(ziel, 'inhalte.js'));
  if (!a.cdn) await designKopieren(ziel);
  if (a.beispiele) {
    const d = await inhalteLesen(path.join(ziel, 'inhalte.js'));
    const seiten = [['lernseite', 'Beispielthema', 'beispielthema.html', 'anatomie', 'Anatomie & Physiologie'], ['medikament', 'Beispielmedikament', 'beispielmedikament.html', 'medikamente', 'Medikamente']];
    for (const [v, titel, datei, gruppe, bereich] of seiten) {
      await writeFile(path.join(ziel, datei), fuelle(await vorlage(v), { TITEL: titel, BEREICH: bereich, ...(a.marke && { MARKE: a.marke }), PALETTE: a.palette || '', DESIGN: a.cdn ? CDN : LOKAL }));
      themaEintragen(d.daten, gruppe, titel, datei);
    }
    await inhalteSchreiben(path.join(ziel, 'inhalte.js'), d);
  }
  return ziel;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = argumente();
  if (a.hilfe || a.help) { console.log('Aufruf: node tools/neue-website.mjs --ziel ../MeinProjekt [--marke "Mein Projekt"] [--palette jan] [--beispiele]'); process.exit(0); }
  try { const z = await neueWebsite(a); console.log('Website angelegt: ' + z + '\nNächster Schritt: Seiten mit tools/neue-seite.mjs --ziel ' + (a.ziel) + ' --gruppe … anlegen.'); }
  catch (e) { console.error(e.message); process.exit(1); }
}
