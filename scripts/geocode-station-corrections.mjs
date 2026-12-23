import fs from 'node:fs/promises';
import { additionalStations } from './additional-stations.mjs';
const fixes = JSON.parse(await fs.readFile('data/station-corrections.json','utf8'));
const points = {};
for (const station of additionalStations({requireGeocodes:false}).filter(s=>fixes[s.id]?.geocode)) {
  const query = `${station.address}, ${station.locality}, Ontario`;
  const url = new URL('https://geolocator.api.geo.ca/');
  url.search = new URLSearchParams({q:query,lang:'en',keys:'locate'});
  const response = await fetch(url,{signal:AbortSignal.timeout(25000)});
  if (!response.ok) throw new Error(`Geocoder HTTP ${response.status}`);
  const results = await response.json();
  points[station.id] = {query,accepted:false,candidates:results.slice(0,5)};
  console.log(JSON.stringify({id:station.id,query,candidates:results.slice(0,3)}));
}
await fs.writeFile('data/station-correction-geocode-candidates.json',JSON.stringify(points,null,2)+'\n');
console.log('Review candidates before updating station-correction-geocodes.json; existing accepted pins were not overwritten.');
