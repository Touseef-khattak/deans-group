// Copies MapLibre's self-contained web worker into public/ so the browser can load it.
// MapLibre v6 locates its worker via import.meta.url, which the bundler rewrites, so
// components/home/LocationsMap.tsx points it here with setWorkerUrl(). Runs on install.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('node_modules/maplibre-gl/package.json', 'utf8'));
mkdirSync('public/vendor', { recursive: true });
copyFileSync('node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs', 'public/vendor/maplibre-gl-worker.mjs');
console.log(`maplibre-gl ${version} worker → public/vendor/maplibre-gl-worker.mjs`);
