import fs from 'node:fs/promises';
const catalogue = JSON.parse(await fs.readFile('data/station-source-discovery.json', 'utf8'));
const owners = ['kawarthaopendata','QW_GISAdmin','kingstonarcgisadmin','Oakville_GIS','CountyofEssex','DufferinGIS','opendata_Thunderbay','KitchenerGIS','elgingis','WellandGIS','andrew.cull_Norfolk','opendata_London','Huron_County','cambridge.ca','LA_County_RB','WoolwichGIS'];
const items = catalogue.filter(x => owners.includes(x.owner) && !/response|travel|boundary|boundaries|incidents|community_info/i.test(x.title) && x.id !== 'e1612596941f48bfa8a4800d3f4446ad' && x.owner !== 'Oakville_GIS');
await fs.mkdir('data/station-sources', { recursive: true });
const results = await Promise.all(items.map(async item => {
  try {
    const meta = await (await fetch(`https://www.arcgis.com/sharing/rest/content/items/${item.id}?f=json`)).json();
    const service = await (await fetch(`${item.url}?f=pjson`, {signal:AbortSignal.timeout(25000)})).json();
    const layers = service.layers || (service.fields ? [{id:null,name:service.name}] : []);
    const details = [];
    for (const l of layers) {
      const layerUrl = l.id === null ? item.url : `${item.url}/${l.id}`;
      const schema = l.id === null ? service : await (await fetch(`${layerUrl}?f=json`, {signal:AbortSignal.timeout(25000)})).json();
      if (schema.geometryType !== 'esriGeometryPoint' || !/fire|emergency services/i.test(l.name)) continue;
      const query = new URL(`${layerUrl}/query`);
      query.search = new URLSearchParams({where:'1=1',outFields:'*',outSR:'4326',f:'geojson'});
      const geo = await (await fetch(query, {signal:AbortSignal.timeout(25000)})).json();
      const file = `${item.id}-${l.id ?? 'layer'}.geojson`;
      if (geo.features) await fs.writeFile(`data/station-sources/${file}`,JSON.stringify(geo)+'\n');
      details.push({layerUrl,name:l.name,file,count:geo.features?.length,error:geo.error,fields:schema.fields,features:geo.features?.slice(0,2)});
    }
    const entry = {id:item.id,title:item.title,owner:item.owner,url:item.url,description:meta.description,licenseInfo:meta.licenseInfo,accessInformation:meta.accessInformation,modified:meta.modified,layers:details};
    await fs.writeFile(`data/station-sources/${item.id}-metadata.json`,JSON.stringify(entry,null,2)+'\n');
    return entry;
  } catch(e) {return {id:item.id,title:item.title,error:String(e)};}
}));
await fs.writeFile('data/station-sources/index.json',JSON.stringify(results,null,2)+'\n');
for(const x of results) console.log(JSON.stringify({id:x.id,title:x.title,owner:x.owner,error:x.error,licence:x.licenseInfo?.replace(/<[^>]*>/g,' ').slice(0,250),layers:x.layers?.map(l=>({name:l.name,file:l.file,count:l.count,error:l.error,samples:l.features?.map(f=>f.properties)}))}));
