/**
 * Copy NTG quote GeoJSON from site folders into DataRequest_Outlines/ for the map viewer.
 * Run from site-viewer-esri-sdk: node scripts/sync-data-request-outlines.mjs
 */
import { copyFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');
const projectRoot = join(repoRoot, '..');
const outExisting = join(repoRoot, 'DataRequest_Outlines', 'Existing_Solar_300m');
const outGreenfield = join(repoRoot, 'DataRequest_Outlines', 'Greenfield_500M');

const MERGED_SOURCES = [
  ['Site 9 - Gunbalanya - Oenpelli', 'Gunbalanya_DataRequest_merged_WGS84.geojson'],
  ['Site 10 - Galiwinku - Elcho Is', 'Galiwinku_DataRequest_merged_WGS84.geojson'],
  ['Site 12 - Milyakburra - Bickerton Is', 'Milyakburra_DataRequest_merged_WGS84.geojson'],
  ['Site 16 - Minjilang - Croker Is', 'Minjilang_DataRequest_merged_WGS84.geojson'],
  ['Site 18 - Ngukurr', 'Ngukurr_DataRequest_merged_WGS84.geojson'],
  ['Site 19 - Maningrida', 'Maningrida_DataRequest_merged_WGS84.geojson'],
  ['Site 27 - Wurrumiyanga - Nguiu', 'Wurrumiyanga_DataRequest_merged_WGS84.geojson'],
  ['Site 28 - Yuendumu', 'Yuendumu_DataRequest_merged_WGS84.geojson'],
];

const MERGED_REPLACE_300M = new Set([
  'Gunbalanya_DataRequest_300m_WGS84.geojson',
  'Galiwinku_DataRequest_300m_WGS84.geojson',
  'Milyakburra_DataRequest_300m_WGS84.geojson',
  'Minjilang_DataRequest_300m_WGS84.geojson',
  'Ngukurr_DataRequest_300m_WGS84.geojson',
  'Maningrida_DataRequest_300m_WGS84.geojson',
  'Wurrumiyanga_DataRequest_300m_WGS84.geojson',
  'Yuendumu_DataRequest_300m_WGS84.geojson',
]);

function copy(src, dest) {
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
  console.log('copied', dest.split(/[/\\]/).pop());
}

mkdirSync(outExisting, { recursive: true });
mkdirSync(outGreenfield, { recursive: true });

for (const [folder, fileName] of MERGED_SOURCES) {
  const src = join(projectRoot, folder, fileName);
  const dest = join(outExisting, fileName);
  copy(src, dest);
  const oldOnly = join(outExisting, fileName.replace('_merged_', '_300m_'));
  if (existsSync(oldOnly)) {
    rmSync(oldOnly);
    console.log('removed', oldOnly.split(/[/\\]/).pop());
  }
}

for (const name of MERGED_REPLACE_300M) {
  const p = join(outExisting, name);
  if (existsSync(p)) {
    rmSync(p);
    console.log('removed', name);
  }
}

const gfRoot = join(projectRoot, 'Greenfield Sites');
for (const folder of readdirSync(gfRoot, { withFileTypes: true })) {
  if (!folder.isDirectory() || !folder.name.startsWith('Site ')) continue;
  const dir = join(gfRoot, folder.name);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith('_DataRequest_500m_WGS84.geojson')) continue;
    copy(join(dir, entry.name), join(outGreenfield, entry.name));
  }
}

console.log('done');