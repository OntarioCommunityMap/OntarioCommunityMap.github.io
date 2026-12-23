import fs from 'node:fs/promises';
const save = (file, data) => fs.writeFile(`data/station-sources/${file}`, JSON.stringify(data, null, 2) + '\n');
const query = '[out:json][timeout:75];area["ISO3166-2"="CA-ON"][admin_level=4]->.ontario;(nwr[amenity=fire_station](area.ontario);nwr[emergency=fire_station](area.ontario););out center tags;';
const results = await Promise.allSettled([
  (async () => {
    const response = await fetch('https://overpass-api.de/api/interpreter', {method:'POST',body:new URLSearchParams({data:query}),signal:AbortSignal.timeout(90000)});
    if(!response.ok)throw new Error(`Overpass HTTP ${response.status}`);
    const data=await response.json();
    if(data.remark||!data.elements?.length)throw new Error(`Incomplete Overpass result: ${data.remark}`);
    await save('ontario-osm-fire-stations-wave3.json',data);
    await save('ontario-osm-fire-stations-wave3.geojson',{type:'FeatureCollection',features:data.elements.map(item=>({type:'Feature',id:`${item.type}/${item.id}`,properties:{osmType:item.type,osmId:item.id,...item.tags},geometry:{type:'Point',coordinates:[item.lon??item.center.lon,item.lat??item.center.lat]}}))});
    return {source:'OpenStreetMap',points:data.elements.length};
  })(),
  (async () => {
    const response=await fetch('https://public.oxfordcounty.ca/arcgis/rest/services?f=json',{signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw new Error(`Oxford HTTP ${response.status}`);
    const data=await response.json(); await save('oxford-wave3-directory.json',data); return {source:'Oxford directory',...data};
  })(),
]);
for(const result of results)console.log(JSON.stringify(result.status==='fulfilled'?result.value:{error:String(result.reason)}));
