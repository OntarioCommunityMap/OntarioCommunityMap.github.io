import fs from 'node:fs/promises';
const sources=JSON.parse(await fs.readFile('data/station-expansion-imports.json','utf8'));
const requested=process.argv.slice(2);
for(const key of requested)if(!sources.some(source=>source.key===key))throw new Error(`Unknown reviewed source: ${key}`);
for(const source of sources.filter(source=>!requested.length||requested.includes(source.key))) {
  const url=new URL(`${source.url}/query`);
  url.search=new URLSearchParams({where:source.where??'1=1',outFields:source.outFields?.join(',')??'*',outSR:'4326',returnGeometry:'true',f:'geojson'});
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw new Error(`${source.key}: HTTP ${response.status}`);
  const data=await response.json();
  if(data.type!=='FeatureCollection'||data.features?.length!==source.expectedFeatures||data.exceededTransferLimit||data.properties?.exceededTransferLimit) {
    await fs.writeFile(`data/station-sources/${source.key}-pending.json`,JSON.stringify(data,null,2)+'\n');
    throw new Error(`Review changed/truncated ${source.key} inventory before replacing the accepted snapshot`);
  }
  await fs.writeFile(`data/station-sources/${source.file}`,JSON.stringify(data,null,2)+'\n');
  console.log(`${source.key}: saved ${data.features.length} source features. Review status, addresses and changed fields before building.`);
}
