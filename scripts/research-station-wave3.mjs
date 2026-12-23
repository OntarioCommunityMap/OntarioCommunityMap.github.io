import fs from 'node:fs/promises';

// Public research snapshots only. This script never publishes a station.
const get = async url => {
  const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  const data = await response.json();
  if (data.error) throw new Error(JSON.stringify(data.error));
  return data;
};
const save = (file, data) => fs.writeFile(`data/station-sources/${file}`, JSON.stringify(data, null, 2) + '\n');
const terms = ['Muskoka', 'Oxford Ontario', 'Perth Ontario', 'Middlesex Ontario', 'Huron Ontario', 'Bruce Ontario', 'Lanark Ontario', 'Leeds Grenville'];
const discovery = await Promise.allSettled(terms.map(async term => {
  const url = new URL('https://www.arcgis.com/sharing/rest/search');
  url.search = new URLSearchParams({ q: `${term} (fire OR emergency)`, f: 'json', num: '35' });
  const data = await get(url);
  return { term, total: data.total, results: data.results };
}));
await save('wave3-discovery.json', discovery.map((r, i) => r.status === 'fulfilled' ? r.value : { term: terms[i], error: String(r.reason) }));
console.log('Saved GIS catalogue search results.');

const queries = ['5 Hilwood Drive, Moorefield, Ontario', '19 Allan Street East, Clifford, Ontario', '2 Watson Road, Grand Valley, Ontario'];
const lookups = await Promise.allSettled(queries.map(async query => {
  const url = new URL('https://geolocator.api.geo.ca/');
  url.search = new URLSearchParams({ q: query, keys: 'locate', lang: 'en' });
  return { query, candidates: await get(url) };
}));
await save('wave3-pending-address-lookups.json', lookups.map((r, i) => r.status === 'fulfilled' ? r.value : { query: queries[i], error: String(r.reason) }));
console.log('Saved three pending address lookups.');

// Province-wide point references do not establish current operation or coverage.
const osmQuery = '[out:json][timeout:75];area["ISO3166-2"="CA-ON"][admin_level=4]->.ontario;(nwr[amenity=fire_station](area.ontario);nwr[emergency=fire_station](area.ontario););out center tags;';
const url = new URL('https://overpass-api.de/api/interpreter');
url.searchParams.set('data', osmQuery);
const osm = await get(url);
if (osm.remark || !Array.isArray(osm.elements) || !osm.elements.length) throw new Error(`Incomplete OSM response: ${osm.remark ?? 'no elements'}`);
await save('ontario-osm-fire-stations-wave3.json', osm);
await save('ontario-osm-fire-stations-wave3.geojson', {
  type: 'FeatureCollection',
  features: osm.elements.map(item => ({
    type: 'Feature', id: `${item.type}/${item.id}`,
    properties: { osmType: item.type, osmId: item.id, ...item.tags },
    geometry: { type: 'Point', coordinates: [item.lon ?? item.center.lon, item.lat ?? item.center.lat] },
  })),
});
console.log(`Saved ${osm.elements.length} OSM point references for manual municipal review.`);
