import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(fs.readFileSync(path.join(root, 'data', 'tpl-branches-source.geojson'), 'utf8'));
const sourceUrl = 'https://open.toronto.ca/dataset/library-branch-general-information/';
const libraries = source.features
  .filter(({ properties }) => properties.PhysicalBranch === 1)
  .map(({ properties, geometry }) => {
    const coordinates = geometry.type === 'MultiPoint' && geometry.coordinates.length === 1 ? geometry.coordinates[0] : null;
    const address = properties.Address?.replace(/, Toronto, ON,?\s*[A-Z]\d[A-Z]\s*\d[A-Z]\d$/i, '').trim();
    if (!coordinates || coordinates.length < 2 || !address || !properties.BranchCode || !properties.BranchName || !properties.Website) {
      throw new Error(`Incomplete TPL branch: ${properties.BranchName}`);
    }
    if (coordinates[0] < -80 || coordinates[0] > -79 || coordinates[1] < 43 || coordinates[1] > 44) {
      throw new Error(`Invalid TPL coordinates: ${properties.BranchName}`);
    }
    return {
      id: `tpl-${properties.BranchCode.toLowerCase()}`,
      kind: 'library',
      city: 'Toronto',
      area: 'Toronto',
      system: 'Toronto Public Library',
      name: /\blibrary\b/i.test(properties.BranchName) ? properties.BranchName : `${properties.BranchName} Library`,
      address,
      locality: 'Toronto',
      coordinates: coordinates.slice(0, 2),
      website: properties.Website,
      source: sourceUrl,
      reviewedOn: '2026-12-10',
      coordinatePrecision: 'mapped',
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'en-CA'));

if (libraries.length !== 100 || new Set(libraries.map(({ id }) => id)).size !== 100) throw new Error('Expected 100 distinct TPL branches');
const output = `${JSON.stringify(libraries, null, 2)}\n`;
const target = path.join(root, 'src', 'data', 'libraries.json');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) throw new Error('Library data is stale. Run npm run data:build.');
  console.log('Validated 100 Toronto Public Library branches.');
} else {
  fs.writeFileSync(target, output);
  console.log('Wrote 100 Toronto Public Library branches.');
}
