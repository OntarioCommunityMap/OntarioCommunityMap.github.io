import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sources = [
  {
    file: 'toronto-source.geojson',
    url: 'https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/a6ce5495-8e2b-421a-ab11-964569416f31/resource/4a9bb96b-da5e-4c67-aaf4-3f8f4f311430/download/fire-station-locations-4326.geojson',
  },
  {
    file: 'hamilton-source.geojson',
    url: 'https://services.arcgis.com/rYz782eMbySr2srL/arcgis/rest/services/Fire_Stations/FeatureServer/5/query?where=1%3D1&outFields=*&outSR=4326&f=geojson',
  },
  {
    file: 'mississauga-source.geojson',
    url: 'https://services6.arcgis.com/hM5ymMLbxIyWTjn2/arcgis/rest/services/CITY_POI/FeatureServer/0/query?where=LANDMARKTYPE%3D%27FIREST%27&outFields=*&outSR=4326&f=geojson',
  },
  {
    file: 'brampton-source.geojson',
    url: 'https://services3.arcgis.com/rl7ACuZkiFsmDA2g/arcgis/rest/services/BFES_Fire_Stations/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson',
  },
  {
    file: 'caledon-source.geojson',
    url: 'https://services6.arcgis.com/ONZht79c8QWuX759/arcgis/rest/services/Points_of_Interest/FeatureServer/0/query?where=LM_TYPE%3D%27Fire%27%20AND%20MUN%3D%27Caledon%27&outFields=*&outSR=4326&f=geojson',
  },
  {
    file: 'ottawa-protective-source.geojson',
    url: 'https://maps.ottawa.ca/arcgis/rest/services/City_Facilities/MapServer/3/query?where=1%3D1&outFields=*&outSR=4326&f=geojson',
  },
  {
    file: 'niagara-falls-source.geojson',
    url: 'https://portal.niagarafalls.ca/arcgis/rest/services/Public/NF_EmergencyServices/MapServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson',
  },
  {
    file: 'markham-source.geojson',
    url: 'https://utility.arcgis.com/usrsvcs/servers/02532059bb684e40baa15313b8ab3bb3/rest/services/OpenData/OD_FIRE_STN/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson',
  },
];

for (const source of sources) {
  const response = await fetch(source.url);
  if (!response.ok) throw new Error(`${source.file}: HTTP ${response.status}`);
  const raw = await response.text();
  const data = JSON.parse(raw);
  if (data.type !== 'FeatureCollection' || !Array.isArray(data.features) || data.features.length === 0) {
    throw new Error(`${source.file}: unexpected GeoJSON response`);
  }
  await fs.writeFile(path.join(root, 'data', source.file), `${JSON.stringify(data)}\n`);
  console.log(`Downloaded ${source.file}: ${data.features.length} features.`);
}
const rosterUrl = 'https://data.ontario.ca/dataset/62e83cbc-0731-4d66-abdc-2f2b31bcd76c/resource/6783a586-6b05-4a73-9663-e60a6963c91e/download/municipalities_-_en_2026-0526.csv';
const rosterResponse = await fetch(rosterUrl);
if (!rosterResponse.ok) throw new Error(`Ontario municipalities roster: HTTP ${rosterResponse.status}`);
const roster = await rosterResponse.text();
if (!roster.startsWith('Municipality,Municipal status,Geographic area')) throw new Error('Unexpected Ontario municipality CSV');
await fs.writeFile(path.join(root, 'data', 'ontario-municipalities-source.csv'), roster);
console.log('Downloaded Ontario municipality roster.');
console.log('Review source changes, municipal station lists and manual additions, then run npm run data:build.');
