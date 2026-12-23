import fs from 'node:fs/promises';
import { stationKey } from './reviewed-station-expansion.mjs';
const groups=JSON.parse(await fs.readFile('data/station-expansion-wave3-draft.json','utf8'));
const target='data/station-sources/wave3-address-candidates.json';
const saved=await fs.readFile(target,'utf8').then(JSON.parse).catch(()=>({}));
const key=process.argv.includes('--osm')?'nominatim':'locate';
for(const group of groups)for(const item of group.stations) {
  const id=stationKey(group.city,item.number);
  if(item.point)continue;
  const query=item.geocodeQuery??`${item.address.replace(', Unit 1','')}, ${group.city}, Ontario`;
  if(saved[id]?.[key]?.query===query&&!process.argv.includes('--refresh'))continue;
  const url=new URL('https://geolocator.api.geo.ca/');
  url.search=new URLSearchParams({q:query,keys:key,lang:'en'});
  const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw new Error(`${id}: HTTP ${response.status}`);
  const candidates=await response.json();
  saved[id]={...saved[id],address:item.address,[key]:{query,candidates}};
  await fs.writeFile(target,JSON.stringify(saved,null,2)+'\n');
  console.log(JSON.stringify({id,query,candidates:candidates.slice(0,2).map(({name,lat,lng,province,key,tag})=>({name,lat,lng,province,key,tag}))}));
  if(key==='nominatim')await new Promise(resolve=>setTimeout(resolve,1200));
}
