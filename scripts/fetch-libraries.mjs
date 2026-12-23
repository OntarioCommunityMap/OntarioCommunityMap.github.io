import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = 'https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/f5aa9b07-da35-45e6-b31f-d6790eb9bd9b/resource/5f4950b4-c727-4e54-8d0d-972e198268d6/download/tpl-branch-general-information-4326.geojson';
const response = await fetch(url);
if (!response.ok) throw new Error(`Toronto Public Library data: HTTP ${response.status}`);
const data = await response.json();
if (data.type !== 'FeatureCollection' || !Array.isArray(data.features)) throw new Error('Unexpected TPL GeoJSON response');
const branchCount = data.features.filter(({ properties }) => properties?.PhysicalBranch === 1).length;
if (branchCount !== 100) throw new Error(`Review TPL branch count before publishing: ${branchCount}`);
await fs.writeFile(path.join(root, 'data', 'tpl-branches-source.geojson'), `${JSON.stringify(data)}\n`);
console.log(`Downloaded ${data.features.length} TPL records, including ${branchCount} physical branches.`);
