import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = async (name) => JSON.parse(await fs.readFile(path.join(root, 'data', name), 'utf8'));
const addresses = await read('drivetest-addresses.json');
const existing = await read('drivetest-geocoded.json');
const bad = new Set(["Walkerton", "Barry's Bay", 'Ignace']);
const byName = new Map(existing.filter((item) => !bad.has(item.name)).map((item) => [item.name, item]));

for (const place of addresses) {
  if (byName.has(place.name)) continue;
  const numericAddress = (place.address.match(/\b\d+[A-Za-z-]*\s+[^,()]+/u)?.[0] ?? place.address).replace(/\./g, '').trim();
  const query = `${numericAddress}, ${place.city}, Ontario`;
  const url = `https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q: query, format: 'json', limit: '5', countrycodes: 'ca' })}`;
  const response = await fetch(url, { headers: { 'User-Agent': 'OntarioCommunityMap/0.1 (portfolio location review)' } });
  if (!response.ok) throw new Error(`Nominatim HTTP ${response.status}: ${place.name}`);
  const matches = await response.json();
  const match = matches.find((item) => item.display_name.toLowerCase().includes(place.city.toLowerCase().replace('greater ', '')));
  if (match) {
    byName.set(place.name, { ...place, coordinates: [Number(match.lon), Number(match.lat)], geocodeName: match.display_name, geocodeTag: ['OSM_ADDRESS_MATCH'], geocodeKey: 'nominatim' });
    console.log(`MATCH ${place.name}: ${match.display_name}`);
  } else console.log(`REVIEW ${place.name}: ${query} ${matches.slice(0, 2).map((item) => item.display_name).join(' | ')}`);
  await new Promise((resolve) => setTimeout(resolve, 1250));
}

const output = addresses.filter((place) => byName.has(place.name)).map((place) => byName.get(place.name));
await fs.writeFile(path.join(root, 'data', 'drivetest-geocoded.json'), `${JSON.stringify(output, null, 2)}\n`);
console.log(`Mapped ${output.length} of ${addresses.length} DriveTest locations.`);
