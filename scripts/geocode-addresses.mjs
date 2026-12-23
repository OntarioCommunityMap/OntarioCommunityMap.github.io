import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataset = process.argv[2];
if (!/^[a-z-]+$/.test(dataset ?? '')) throw new Error('Pass an address dataset name, for example: halton');
const addresses = JSON.parse(await fs.readFile(path.join(root, 'data', `${dataset}-addresses.json`), 'utf8'));
const features = [];

for (const station of addresses) {
  const query = `${station.address}, ${station.city}, Ontario`;
  const url = `https://geolocator.api.geo.ca/?${new URLSearchParams({ q: query, lang: 'en', keys: 'locate' })}`;
  let results = [];
  for (let attempt = 0; attempt < 3 && results.length === 0; attempt += 1) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`NRCan geolocator HTTP ${response.status}: ${station.city} ${station.number}`);
    results = await response.json();
  }
  const streetNumber = station.address.match(/^\d+/)?.[0];
  const candidates = results.filter((result) => result.key === 'locate' && result.category === 'Street' && result.name?.startsWith(`${streetNumber} `) && result.province === 'Ontario');
  let match = candidates.find((result) => result.name.toLowerCase().includes(station.locality.toLowerCase()) || result.name.toLowerCase().includes(station.city.toLowerCase()));
  if (!match) {
    const fallbackUrl = `https://geolocator.api.geo.ca/?${new URLSearchParams({ q: query, lang: 'en', keys: 'nominatim' })}`;
    const fallbackResponse = await fetch(fallbackUrl);
    if (!fallbackResponse.ok) throw new Error(`NRCan fallback HTTP ${fallbackResponse.status}: ${station.city} ${station.number}`);
    const fallback = await fallbackResponse.json();
    match = fallback.find((result) => result.key === 'nominatim' && result.name?.match(new RegExp(`^${streetNumber}(?:\\s|,)`)) && result.name.toLowerCase().includes(station.city.toLowerCase()) && result.province === 'Ontario');
  }
  if (!match) {
    console.error(`${station.city} ${station.number}: ${JSON.stringify(results.slice(0, 3))}`);
    throw new Error(`No matching address point for ${query}`);
  }
  if (match.lng < -96 || match.lng > -74 || match.lat < 41 || match.lat > 57) throw new Error(`Out-of-Ontario geocode for ${query}`);
  features.push({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [match.lng, match.lat] },
    properties: { ...station, geocodeName: match.name, geocodeTag: match.tag, geocodeKey: match.key },
  });
  console.log(`${station.city} ${station.number}: ${match.name} (${match.tag.join(', ')})`);
}

await fs.writeFile(path.join(root, 'data', `${dataset}-source.geojson`), `${JSON.stringify({ type: 'FeatureCollection', features }, null, 2)}\n`);
console.log(`Wrote ${features.length} ${dataset} address points. Review each match before building stations.`);
