import fs from 'node:fs/promises';
const sources = JSON.parse(await fs.readFile('data/station-imports.json','utf8'));
for (const source of sources) {
  const url = new URL(`${source.url}/query`);
  url.search = new URLSearchParams({where:'1=1',outFields:'*',outSR:'4326',f:'geojson'});
  const response = await fetch(url,{signal:AbortSignal.timeout(30000)});
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${source.key}`);
  const data = await response.json();
  if (data.type !== 'FeatureCollection' || data.features?.length !== source.expectedFeatures || data.exceededTransferLimit || data.properties?.exceededTransferLimit) {
    await fs.writeFile(`data/station-sources/${source.key}-pending.json`,JSON.stringify(data)+'\n');
    throw new Error(`Review changed or truncated ${source.key} source before replacing the accepted snapshot.`);
  }
  await fs.writeFile(`data/station-sources/${source.file}`,JSON.stringify(data)+'\n');
  console.log(`Downloaded ${source.key}: ${data.features.length} source features. Review current station status and corrections before building.`);
}
