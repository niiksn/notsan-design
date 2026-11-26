// Baut dist/ aus src/ – ohne Abhängigkeiten:  node tools/build.mjs
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const teile = ['tokens.css', 'base.css', 'components.css', 'animations.css'];
const FONTS = "@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=IBM+Plex+Mono:wght@300;400;500&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap');";
const kopf = (name) => `/*! NotSan Design ${pkg.version} – ${name} – https://github.com/niiksn/notsan-design */\n`;

await mkdir(new URL('dist/', root), { recursive: true });
const css = (await Promise.all(teile.map((t) => readFile(new URL('src/' + t, root), 'utf8')))).join('\n');
await writeFile(new URL('dist/notsan-core.css', root), kopf('ohne Webfonts') + css);
await writeFile(new URL('dist/notsan.css', root), kopf('mit Webfonts') + FONTS + '\n\n' + css);
await writeFile(new URL('dist/tokens.css', root), kopf('nur Tokens') + await readFile(new URL('src/tokens.css', root), 'utf8'));
const js = (await readFile(new URL('src/notsan.js', root), 'utf8')).replace(/version: '[^']*'/, `version: '${pkg.version}'`);
await writeFile(new URL('dist/notsan.js', root), kopf('Verhalten') + js);

// tokens.json (maschinenlesbar) aus src/tokens.css
const tok = await readFile(new URL('src/tokens.css', root), 'utf8');
const block = (sel) => {
  const m = tok.match(new RegExp(sel.replace(/[[\]"]/g, (c) => '\\' + c) + '\\s*\\{([\\s\\S]*?)\\n\\}'));
  return m ? Object.fromEntries([...m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((x) => [x[1], x[2].trim()])) : {};
};
const json = { name: 'NotSan Design', version: pkg.version, standard: block(':root'), paletten: { niklas: block('[data-theme="niklas"]'), jan: block('[data-theme="jan"]') } };
await writeFile(new URL('dist/tokens.json', root), JSON.stringify(json, null, 2) + '\n');
for (const f of ['logo.svg', 'logo-mark.svg', 'favicon.svg']) await copyFile(new URL('assets/' + f, root), new URL('dist/' + f, root));
console.log('dist/ gebaut – Version', pkg.version);

// starter/: fertige Beispiel-Website (eigenständig, ohne CDN) aus den Vorlagen
const { rm } = await import('node:fs/promises');
const { neueWebsite } = await import('./neue-website.mjs');
await rm(new URL('starter/', root), { recursive: true, force: true });
await neueWebsite({ ziel: new URL('starter/', root).pathname, beispiele: true, ueberschreiben: true });
await writeFile(new URL('starter/LIESMICH.md', root), `# Starter-Website (NotSan Design ${pkg.version})

Fertige, eigenständige Website im NotSan-Design – den ganzen Ordner auf den Webserver kopieren (z. B. nach \`SITES_DIR/MeinProjekt\`).

- \`index.html\` – Startseite mit Themenübersicht und Suche (liest \`inhalte.js\`)
- \`beispielthema.html\`, \`beispielmedikament.html\` – Beispielseiten aus den Vorlagen
- \`assets/design/\` – Design (CSS, JS, Favicon), Kopie aus \`dist/\`

Wird automatisch von \`node tools/build.mjs\` erzeugt – Änderungen hier gehen beim nächsten Bauen verloren.
Eigene Website: \`node tools/neue-website.mjs --ziel ../MeinProjekt --marke "Mein Projekt"\`.
`);
console.log('starter/ gebaut');
