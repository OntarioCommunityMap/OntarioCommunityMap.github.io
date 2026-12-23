import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const addresses = JSON.parse(await fs.readFile(path.join(root, 'data/durham-addresses.json'), 'utf8'));
const endpoint = 'https://maps.durham.ca/arcgis/rest/services/Locators/DurhamRegion_2024_Address_Locator/GeocodeServer/findAddressCandidates';

async function locate(station) {
  const params = new URLSearchParams({ SingleLine: `${station.address}, ${station.city}`, outSR: '4326', f: 'json' });
  const response = await fetch(`${endpoint}?${params}`);
  if (!response.ok) throw new Error(`${station.city} ${station.number}: HTTP ${response.status}`);
  const data = await response.json();
  const match = data.candidates?.[0];
  if (!match) throw new Error(`No geocode: ${station.city} ${station.number} — ${station.address}`);
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [match.location.x, match.location.y] },
    properties: { ...station, geocodedAddress: match.address, geocodeScore: match.score },
  };
}

const features = [];
for (let start = 0; start < addresses.length; start += 4) {
  features.push(...await Promise.all(addresses.slice(start, start + 4).map(locate)));
}
const data = { type: 'FeatureCollection', features };
await fs.writeFile(path.join(root, 'data/durham-source.geojson'), `${JSON.stringify(data, null, 2)}\n`);
for (const feature of features) {
  const { city, number, geocodedAddress, geocodeScore } = feature.properties;
  console.log(`${city} ${number}: ${geocodeScore} — ${geocodedAddress}`);
}
