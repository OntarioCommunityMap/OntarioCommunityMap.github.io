import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const addresses = JSON.parse(await fs.readFile(path.join(root, 'data', 'drivetest-addresses.json'), 'utf8'));
const results = [];
const failures = [];

async function search(query, key) {
  const url = `https://geolocator.api.geo.ca/?${new URLSearchParams({ q: query, lang: 'en', keys: key })}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`NRCan geolocator HTTP ${response.status}: ${query}`);
  return response.json();
}

for (const [index, place] of addresses.entries()) {
  const numericAddress = (place.address.match(/\b\d+[A-Za-z-]*\s+[^,()]+/u)?.[0] ?? place.address).replace(/\./g, '').trim();
  const query = `${numericAddress}, ${place.city}, Ontario`;
  const matches = (await search(query, 'locate')).filter((item) => item.province === 'Ontario');
  const number = numericAddress.match(/^\d+/)?.[0];
  const city = place.city.toLowerCase().replace('greater ', '');
  let match = matches.find((item) => item.category === 'Street' && item.name?.startsWith(`${number} `) && item.name.toLowerCase().includes(city));
  if (!match) match = matches.find((item) => item.category === 'Street' && item.name?.startsWith(`${number} `));
  if (!match) {
    const fallback = await search(`${place.address}, ${place.city}, Ontario`, 'nominatim');
    match = fallback.find((item) => item.province === 'Ontario' && item.name?.toLowerCase().includes(city) && (number ? item.name?.startsWith(`${number} `) : true));
  }
  if (!match || match.lng < -96 || match.lng > -74 || match.lat < 41 || match.lat > 57) {
    failures.push({ name: place.name, query, suggestions: matches.slice(0, 3).map((item) => item.name) });
    continue;
  }
  results.push({ ...place, coordinates: [match.lng, match.lat], geocodeName: match.name, geocodeTag: match.tag, geocodeKey: match.key });
  if ((index + 1) % 10 === 0) console.log(`Geocoded ${index + 1} of ${addresses.length}`);
}

await fs.writeFile(path.join(root, 'data', 'drivetest-geocoded.json'), `${JSON.stringify(results, null, 2)}\n`);
console.log(`Mapped ${results.length} of ${addresses.length} DriveTest locations.`);
for (const failure of failures) console.log(`REVIEW ${JSON.stringify(failure)}`);
