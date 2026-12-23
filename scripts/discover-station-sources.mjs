import fs from 'node:fs/promises';

const query = '(title:"Fire Station" OR title:"Fire Stations" OR title:Firehall OR title:"Fire Halls" OR title:"Emergency Services") AND (type:"Feature Service" OR type:"Map Service")';
const items = [];
for (let start = 1; start > 0;) {
  const url = new URL('https://www.arcgis.com/sharing/rest/search');
  url.search = new URLSearchParams({ q: query, bbox: '-95.2,41.6,-74.3,56.9', num: '100', start: String(start), f: 'json' });
  const data = await (await fetch(url, { signal: AbortSignal.timeout(30000) })).json();
  if (data.error) throw new Error(JSON.stringify(data.error));
  items.push(...data.results);
  start = data.nextStart;
}
const candidates = items.filter(({ extent: e }) => e?.length === 2 && e[0][0] > -96 && e[1][0] < -74 && e[0][1] > 41.5 && e[1][1] < 57);
await fs.writeFile('data/station-source-discovery.json', JSON.stringify(candidates, null, 2) + '\n');
console.log(`Saved ${candidates.length} Ontario-area catalogue candidates from ${items.length} results.`);
for (const x of candidates) console.log(`${x.id} | ${x.title} | ${x.owner} | ${x.url}`);
