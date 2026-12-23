import fs from 'node:fs';
const read = name => JSON.parse(fs.readFileSync(name,'utf8'));
const write = (name, value) => {
  const output=JSON.stringify(value,null,2)+'\n';
  if(process.argv.includes('--check')) {
    if(!fs.existsSync(name)||fs.readFileSync(name,'utf8')!==output)throw new Error(`Stale station review queue: ${name}`);
  } else fs.writeFileSync(name,output);
};
const roster = read('src/data/coverage.json');
const reviews = read('data/coverage-reviewed.json');
const aliases = fs.existsSync('data/station-organization-aliases.json') ? read('data/station-organization-aliases.json') : {};
const reviewNotes = fs.existsSync('data/station-expansion-review-notes.json') ? read('data/station-expansion-review-notes.json') : [];
for(const item of reviewNotes)if(!roster.some(x=>x.municipality===item.municipality&&x.geographicArea===item.area))throw new Error(`Unknown municipality in review notes: ${item.area}|${item.municipality}`);
const normalize = text => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim();
function ownerName(value) {
  return normalize(value).replace(/^(the )?(corporation of )?(the )?/, '')
    .replace(/^(separated )?(city|township|town|municipality|village|county) of /,'');
}
function municipalityFor(organization) {
  if (aliases[organization]) return roster.find(x=>`${x.geographicArea}|${x.municipality}` === aliases[organization]);
  let rows = roster.filter(x=>normalize(x.municipality) === ownerName(organization));
  if (rows.length === 1) return rows[0];
  if (rows.length > 1) {
    const type = organization.match(/\b(city|township|town|village)\b/i)?.[1]?.toLowerCase();
    rows = rows.filter(x=>normalize(x.officialName).includes(type ?? 'unresolved'));
    if (rows.length === 1) return rows[0];
  }
  return null;
}
const properties = new Map();
for(const year of ['2024','2025']) {
  for(const record of read(`data/ontario-bps-${year}-fire-station-candidates.json`)) {
    if (!/^\d+$/.test(record.propertyId)) throw new Error(`Missing BPS property identifier: ${record.name}`);
    const existing = properties.get(record.propertyId);
    const source = {reportYear:record.reportYear,worksheet:record.worksheet,row:record.sourceRow};
    properties.set(record.propertyId,{...record,sourceRecords:[...(existing?.sourceRecords??[]),source]});
  }
}
const candidates = [...properties.values()].map(record=>{
  const municipality = municipalityFor(record.organization);
  return {
    id:`bps-${record.propertyId}`, ...record,
    ownerMunicipality: municipality?.municipality ?? null,
    ownerArea: municipality?.geographicArea ?? null,
    status: 'needs_station_review',
    source: 'https://data.ontario.ca/en/dataset/energy-use-and-greenhouse-gas-emissions-for-the-broader-public-sector',
  };
}).sort((a,b)=>a.organization.localeCompare(b.organization)||a.name.localeCompare(b.name,undefined,{numeric:true}));
const municipalities = roster.map(row=>{
  const review = reviews.find(x=>x.city===row.municipality && x.area===row.geographicArea);
  const matches = candidates.filter(x=>x.ownerMunicipality===row.municipality && x.ownerArea===row.geographicArea);
  const note=reviewNotes.find(x=>x.municipality===row.municipality&&x.area===row.geographicArea);
  return {municipality:row.municipality,area:row.geographicArea,
    status:review?'station_list_reviewed':matches.length?'facility_candidates_found':'station_source_needed',
    listedStations:row.stationCount,candidateProperties:matches.length,
    candidateIds:matches.map(x=>x.id),...(review?{reviewedOn:review.reviewedOn,source:review.source}:{}),
    ...(note?{reviewNote:note.note,reviewNoteSources:note.sources}:{})};
});
const unmatchedOrganizations = [...new Set(candidates.filter(x=>!x.ownerMunicipality).map(x=>x.organization))];
write('data/ontario-bps-fire-station-candidates.json',candidates);
write('data/station-expansion-backlog.json',{
  fetchedOn:'2026-12-22',
  scope:'Municipal fire-station discovery. Facility reports are historical inventories, not current station lists. Records may describe closed sites, training facilities, duplicates, shared-service property or properties outside the reporting municipality. No candidate is published automatically.',
  sourceYears:['2024','2025'], candidateProperties:candidates.length,
  unmatchedOrganizations,municipalities,
});
console.log(JSON.stringify({candidates:candidates.length,organizations:new Set(candidates.map(x=>x.organization)).size,municipalitiesWithCandidates:municipalities.filter(x=>x.candidateProperties).length,reviewed:municipalities.filter(x=>x.status==='station_list_reviewed').length,sourceNeeded:municipalities.filter(x=>x.status==='station_source_needed').length,unmatchedOrganizations},null,2));
