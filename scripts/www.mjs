// Prépare le dossier www : les bibliothèques sont embarquées dans l'application.
import { mkdirSync, copyFileSync, cpSync, readFileSync } from 'node:fs';

const config = readFileSync('src/config.js', 'utf8');
const jwt = config.match(/eyJ[\w-]+\.([\w-]+)\.[\w-]+/);
if (/sb_secret_\w/.test(config) || (jwt && Buffer.from(jwt[1], 'base64url').toString().includes('service_role'))) {
  throw new Error('Clé SECRÈTE détectée dans src/config.js : utilisez la clé publique, puis régénérez la clé secrète.');
}
mkdirSync('www', { recursive: true });
cpSync('src', 'www', { recursive: true });
for (const f of ['maplibre-gl.js', 'maplibre-gl.css']) copyFileSync(`node_modules/maplibre-gl/dist/${f}`, `www/${f}`);
copyFileSync('node_modules/@supabase/supabase-js/dist/umd/supabase.js', 'www/supabase.js');
