import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = 'https://www.ontario.ca/locations/serviceontario/assets/page-data/locations/serviceontario/all-locations/page-data.json';
const response = await fetch(url);
if (!response.ok) throw new Error(`ServiceOntario locations: HTTP ${response.status}`);
const locations = (await response.json()).result?.pageContext?.locations;
if (!Array.isArray(locations) || locations.length !== 280) throw new Error(`Review ServiceOntario location count before updating: ${locations?.length}`);
if (new Set(locations.map(({ id }) => id)).size !== locations.length) throw new Error('Duplicate ServiceOntario location IDs');
await fs.writeFile(path.join(root, 'data', 'serviceontario-source.json'), `${JSON.stringify(locations, null, 2)}\n`);
console.log(`Downloaded ${locations.length} official ServiceOntario locations.`);
