import fs from 'node:fs/promises';

const queries = [
  '"Fire" AND (owner:GreaterSudbury OR owner:geomatics_greatersudbury OR "Sudbury")',
  '("Fire Station" OR "Fire Hall") AND ("Chatham" OR "Sarnia" OR "Brant" OR "Sault" OR "North Bay" OR "Timmins")',
  '("Fire Station" OR "Fire Hall") AND ("York" OR "Niagara" OR "Simcoe")',
];
const result = await Promise.all(queries.map(async q => {
  const url=new URL('https://www.arcgis.com/sharing/rest/search');
  url.search=new URLSearchParams({q,num:'100',f:'json'});
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw new Error(`ArcGIS search: ${response.status}`);
  const data=await response.json();
  return {query:q,total:data.total,results:data.results};
}));
await fs.writeFile('data/station-expansion-discovery.json',JSON.stringify(result,null,2)+'\n');
for(const x of result)console.log(JSON.stringify({query:x.query,total:x.total,results:x.results.map(({id,title,owner,type,url})=>({id,title,owner,type,url}))}));

const sources=[
  {key:'woolwich-community',item:'a01339e2917345b5a0e69a0741df4aaf',url:'https://services.arcgis.com/ExP11I9o3OS7Krz9/arcgis/rest/services/Community_info/FeatureServer'},
];
for(const source of sources) {
  const [metadata,service]=await Promise.all([
    fetch(`https://www.arcgis.com/sharing/rest/content/items/${source.item}?f=json`).then(x=>x.json()),
    fetch(`${source.url}?f=json`).then(x=>x.json()),
  ]);
  const layers=[];
  for(const layer of service.layers??[]) {
    if(!/fire/i.test(layer.name))continue;
    const url=`${source.url}/${layer.id}`;
    const response=await fetch(`${url}/query?where=1%3D1&outFields=*&outSR=4326&f=geojson`);
    const geo=await response.json();
    if(!geo.features||geo.exceededTransferLimit)throw new Error(`Invalid ${source.key} layer`);
    const file=`${source.key}-${layer.id}.geojson`;
    await fs.writeFile(`data/station-sources/${file}`,JSON.stringify(geo,null,2)+'\n');
    layers.push({id:layer.id,name:layer.name,url,file,count:geo.features.length});
    console.log(JSON.stringify({key:source.key,layer:layer.name,url,file,features:geo.features.map(f=>({id:f.id,properties:f.properties}))}));
  }
  await fs.writeFile(`data/station-sources/${source.key}-metadata.json`,JSON.stringify({metadata,layers},null,2)+'\n');
  console.log(JSON.stringify({key:source.key,licence:metadata.licenseInfo,layers}));
}
