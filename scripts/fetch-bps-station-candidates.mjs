import fs from 'node:fs/promises';
const sources=JSON.parse(await fs.readFile('data/station-expansion-sources.json','utf8'));
for(const report of sources.reports) {
  const response=await fetch(report.url,{signal:AbortSignal.timeout(60000)});
  if(!response.ok)throw new Error(`BPS ${report.year}: HTTP ${response.status}`);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes[0]!==0x50||bytes[1]!==0x4b)throw new Error(`BPS ${report.year} is not an XLSX archive`);
  await fs.writeFile(`data/${report.file}`,bytes);
  console.log(`Downloaded BPS ${report.year}: ${bytes.length} bytes. Extract and review; these records are not published automatically.`);
}
