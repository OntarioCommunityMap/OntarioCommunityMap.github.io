import fs from 'node:fs/promises';
import { stationKey } from './reviewed-station-expansion.mjs';
const groups=JSON.parse(await fs.readFile('data/station-expansion-reviewed.json','utf8'));
const accepted=JSON.parse(await fs.readFile('data/station-expansion-geocodes.json','utf8'));
const target='data/station-expansion-geocode-candidates.json';
const existing=await fs.readFile(target,'utf8').then(JSON.parse).catch(()=>({}));
const keys=process.argv.includes('--osm')?'nominatim':'locate';
for(const group of groups)for(const record of group.stations) {
  const id=stationKey(group.city,record.number);
  if(record.point||(accepted[id]?.accepted&&accepted[id].address===record.address))continue;
  const query=record.geocodeQuery??`${record.address}, ${record.locality??group.city}, Ontario`;
  if(existing[id]?.[keys]?.query===query&&!process.argv.includes('--refresh'))continue;
  const url=new URL('https://geolocator.api.geo.ca/');
  url.search=new URLSearchParams({q:query,keys,lang:'en'});
  const response=await fetch(url,{signal:AbortSignal.timeout(25000)});
  if(!response.ok)throw new Error(`NRCan ${response.status}: ${id}`);
  const candidates=await response.json();
  existing[id]={...existing[id],address:record.address,[keys]:{query,candidates}};
  await fs.writeFile(target,JSON.stringify(existing,null,2)+'\n');
  console.log(JSON.stringify({id,address:record.address,keys,candidates:candidates.slice(0,3).map(({name,lat,lng,province,key,tag})=>({name,lat,lng,province,key,tag}))}));
  if(keys==='nominatim')await new Promise(resolve=>setTimeout(resolve,1200));
}
console.log('Saved lookup candidates. Review street, civic number, community and position before accepting any pin.');
