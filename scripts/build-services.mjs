import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, 'data', name), 'utf8'));
const reviewed = read('coverage-reviewed.json');
const cityAreas = new Map(reviewed.map(({ city, area }) => [city.toLowerCase(), area]));
const mappedAreas = new Set(reviewed.map(({ area }) => area));
for (const { municipality, geographicArea } of JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'coverage.json'), 'utf8'))) {
  if (mappedAreas.has(geographicArea)) cityAreas.set(municipality.toLowerCase(), geographicArea);
}
const communityAreas = {
  'beaverton': 'Durham', 'bowmanville': 'Durham', 'port perry': 'Durham',
  'bolton': 'Peel',
  'georgetown': 'Halton', 'waterdown': 'Hamilton', 'dundas': 'Hamilton', 'hannon': 'Hamilton',
  'concord': 'York', 'keswick': 'York', 'stouffville': 'York', 'thornhill': 'York', 'woodbridge': 'York',
  'fonthill': 'Niagara',
};
function areaFor(city) { return cityAreas.get(city.toLowerCase()) ?? communityAreas[city.toLowerCase()] ?? 'Other Ontario'; }
function assertCoordinates(coordinates, name) {
  const [lng, lat] = coordinates;
  if (!Number.isFinite(lng) || !Number.isFinite(lat) || lng < -96 || lng > -74 || lat < 41 || lat > 57) throw new Error(`Invalid coordinates: ${name}`);
}
function write(name, items, expected) {
  if (items.length !== expected || new Set(items.map(({ id }) => id)).size !== expected) throw new Error(`Review ${name} count and IDs: ${items.length}`);
  for (const item of items) assertCoordinates(item.coordinates, item.name);
  const target = path.join(root, 'src', 'data', name);
  const output = `${JSON.stringify(items, null, 2)}\n`;
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) throw new Error(`${name} is stale. Run npm run data:build.`);
    console.log(`Validated ${items.length} ${name} records.`);
  } else {
    fs.writeFileSync(target, output);
    console.log(`Wrote ${items.length} ${name} records.`);
  }
}

const serviceOntario = read('serviceontario-source.json').map((item) => {
  const address = [item.street, item.unit?.replace(/&nbsp;/g, ' ')].filter(Boolean).join(', ');
  const mobile = /Mobile service centre/i.test(item.caption ?? '');
  if (!item.id || !item.city || !item.street || !item.url?.startsWith('/locations/serviceontario/')) throw new Error(`Incomplete ServiceOntario record: ${item.id}`);
  return {
    id: `so-${item.id}`,
    kind: 'service_ontario',
    city: item.city,
    area: areaFor(item.city),
    name: `ServiceOntario — ${item.name}`,
    address,
    locality: item.city,
    coordinates: [item.lng, item.lat],
    website: `https://www.ontario.ca${item.url}`,
    source: 'https://www.ontario.ca/locations/serviceontario/all-locations/',
    reviewedOn: '2026-12-12',
    coordinatePrecision: 'mapped',
    siteType: mobile ? 'mobile' : 'office',
  };
}).sort((a, b) => a.city.localeCompare(b.city, 'en-CA') || a.name.localeCompare(b.name, 'en-CA'));
write('serviceontario.json', serviceOntario, 280);

const driveTestAddresses = read('drivetest-addresses.json');
const driveTestPins = new Map(read('drivetest-geocoded.json').map((item) => [item.name, item]));
const overrides = read('drivetest-pin-overrides.json');
for (const override of overrides) {
  const address = driveTestAddresses.find((item) => item.name === override.name);
  if (!address || !['address', 'approximate'].includes(override.coordinatePrecision)) throw new Error(`Invalid DriveTest pin override: ${override.name}`);
  driveTestPins.set(override.name, { ...address, ...override });
}
const driveTest = driveTestAddresses.map((address) => {
  const item = driveTestPins.get(address.name);
  if (!item) throw new Error(`Missing DriveTest map point: ${address.name}`);
  if (item.geocodeKey === 'locate') {
    const streetWord = address.streetGuess?.replace(/^\d+\s+/, '').split(/\s+/)[0]?.toLowerCase();
    if (streetWord && !item.geocodeName.toLowerCase().includes(streetWord)) throw new Error(`Review DriveTest street match: ${address.name}`);
  }
  return {
  id: `dt-${item.reference.split('/').pop()}`,
  kind: 'drive_test',
  city: item.city,
  area: areaFor(item.city),
  name: `DriveTest — ${item.name}`,
  address: item.address.replace(/\s+,/g, ',').trim(),
  locality: item.city,
  coordinates: item.coordinates,
  website: 'https://drivetest.ca/find-a-drivetest-centre/alphabetical_list/',
  source: 'https://drivetest.ca/find-a-drivetest-centre/alphabetical_list/',
  reviewedOn: '2026-12-12',
  coordinatePrecision: item.coordinatePrecision ?? (item.geocodeKey === 'nominatim' && !item.geocodeName?.includes(item.address.match(/\b\d+/)?.[0] ?? '') ? 'approximate' : 'address'),
  siteType: item.siteType,
  };
}).sort((a, b) => a.city.localeCompare(b.city, 'en-CA') || a.name.localeCompare(b.name, 'en-CA'));
write('drivetest.json', driveTest, 92);
