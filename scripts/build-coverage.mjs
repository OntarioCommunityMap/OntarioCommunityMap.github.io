import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const reviewed = JSON.parse(read('data/coverage-reviewed.json'));
const stations = JSON.parse(read('src/data/stations.json'));
const csv = read('data/ontario-municipalities-source.csv');
const reviewedByKey = new Map(reviewed.map((item) => [`${item.area}|${item.city}`, item]));
const rows = [];

function parseCsvLine(line) {
  const fields = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < line.length; index++) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        field += '"';
        index++;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      fields.push(field);
      field = '';
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error(`Unclosed quote in Ontario municipality CSV row: ${line.slice(0, 100)}`);
  fields.push(field);
  if (fields.length !== 3) throw new Error(`Unrecognized Ontario municipality CSV row: ${line.slice(0, 100)}`);
  return fields;
}

for (const line of csv.split(/\r?\n/).slice(1)) {
  if (!line.trim()) continue;
  const [htmlName, tier, geographicArea] = parseCsvLine(line);
  if (!['Lower Tier', 'Single Tier', 'Upper Tier'].includes(tier)) throw new Error(`Unknown municipality tier: ${tier}`);
  const rawName = htmlName.replace(/<[^>]*>/g, '').replaceAll('&amp;', '&').trim();
  const officialName = /Ã|Â/.test(rawName) ? Buffer.from(rawName, 'latin1').toString('utf8') : rawName;
  if (tier === 'Upper Tier') continue;
  const municipality = officialName.replace(/,\s*(?:City|Town|Township|Village|Municipality|County) of$/i, '').trim();
  const key = `${geographicArea}|${municipality}`;
  const review = reviewedByKey.get(key);
  const stationCount = stations.filter((station) => station.city === municipality && station.area === geographicArea).length;
  if (review && review.expectedStations !== stationCount) throw new Error(`Coverage count mismatch: ${key}`);
  rows.push({
    officialName: officialName.replaceAll('&amp;', '&'),
    municipality,
    geographicArea,
    tier,
    status: review ? 'stations_listed' : 'not_reviewed',
    stationCount,
    ...(review ? { source: review.source, reviewedOn: review.reviewedOn } : {}),
  });
}

if (rows.length !== 414) throw new Error(`Expected 414 lower/single-tier Ontario municipalities, got ${rows.length}`);
if (reviewedByKey.size !== rows.filter(({ status }) => status === 'stations_listed').length) {
  throw new Error('A reviewed municipality is missing from the official Ontario roster');
}
const output = `${JSON.stringify(rows, null, 2)}\n`;
const target = path.join(root, 'src', 'data', 'coverage.json');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) {
    throw new Error('Coverage register is stale. Run npm run data:build.');
  }
  console.log(`Validated coverage register: ${reviewed.length} listed of ${rows.length} local municipalities.`);
} else {
  fs.writeFileSync(target, output);
  console.log(`Wrote coverage register: ${reviewed.length} listed of ${rows.length} local municipalities.`);
}
