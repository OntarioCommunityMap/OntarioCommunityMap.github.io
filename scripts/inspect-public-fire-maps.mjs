import fs from 'node:fs/promises';
const items=[['sudbury-stations','10f6278b94384e71ae3582f83ed1d35d'],['chatham-fire-map','9318707cf4284a31bdc8758b2fa49682']];
for(const [key,id] of items) {
  const base=`https://www.arcgis.com/sharing/rest/content/items/${id}`;
  const [metadata,data]=await Promise.all([fetch(`${base}?f=json`).then(x=>x.json()),fetch(`${base}/data?f=json`).then(x=>x.json())]);
  await fs.writeFile(`data/station-sources/${key}-metadata.json`,JSON.stringify(metadata,null,2)+'\n');
  await fs.writeFile(`data/station-sources/${key}-config.json`,JSON.stringify(data,null,2)+'\n');
  console.log(JSON.stringify({key,url:metadata.url,license:metadata.licenseInfo,description:metadata.description,map:data.values?.webmap??data.webmap,values:data.values}));
  if(metadata.type!=='Feature Service')continue;
  const service=await fetch(`${metadata.url}?f=json`).then(x=>x.json());
  for(const layer of service.layers??[]) {
    const url=`${metadata.url}/${layer.id}`;
    const geo=await fetch(`${url}/query?where=1%3D1&outFields=*&outSR=4326&f=geojson`).then(x=>x.json());
    if(!geo.features||geo.exceededTransferLimit)throw new Error(`Invalid ${key}`);
    await fs.writeFile(`data/station-sources/${key}-${layer.id}.geojson`,JSON.stringify(geo,null,2)+'\n');
    console.log(JSON.stringify({key,name:layer.name,url,count:geo.features.length,features:geo.features.map(f=>({id:f.id,p:f.properties}))}));
  }
}
