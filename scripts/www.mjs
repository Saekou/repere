// Prépare le dossier www : le moteur de carte est embarqué dans l'application.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';

mkdirSync('www', { recursive: true });
for (const f of ['maplibre-gl.js', 'maplibre-gl.css']) copyFileSync(`node_modules/maplibre-gl/dist/${f}`, `www/${f}`);
const html = readFileSync('src/index.html', 'utf8')
  .replaceAll('https://cdn.jsdelivr.net/npm/maplibre-gl@5/dist/', './');
if (html.includes('cdn.jsdelivr.net/npm/maplibre')) throw new Error('Lien externe restant');
writeFileSync('www/index.html', html);
