import fs from 'node:fs/promises';
const addresses = JSON.parse(await fs.readFile('data/kawartha-lakes-addresses.json','utf8'));
const results = [];
for (const station of addresses) {
  const q = `${station.address}, ${station.locality}, Kawartha Lakes, Ontario`;
  const url = new URL('https://geolocator.api.geo.ca/');
  url.search = new URLSearchParams({q,keys:'locate',lang:'en'});
  const response = await fetch(url,{signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error(`Geocoder HTTP ${response.status}`);
  const candidates = await response.json();
  results.push({...station,query:q,candidates:candidates.slice(0,5)});
  console.log(JSON.stringify({number:station.number,address:station.address,locality:station.locality,matches:candidates.slice(0,2).map(x=>({name:x.name,province:x.province,category:x.category,tag:x.tag}))}));
  await fs.writeFile('data/kawartha-lakes-geocode-candidates.json',JSON.stringify(results,null,2)+'\n');
}
