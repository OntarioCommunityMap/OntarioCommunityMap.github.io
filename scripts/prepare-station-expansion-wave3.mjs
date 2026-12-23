import fs from 'node:fs';
import { stationKey } from './reviewed-station-expansion.mjs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const write=(file,data)=>fs.writeFileSync(`data/${file}`,JSON.stringify(data,null,2)+'\n');
const draft=read('station-expansion-wave3-draft.json');
const candidates=read('station-sources/wave3-address-candidates.json');
const targeted=read('station-sources/wave3-targeted-lookups.json');
// Every entry below is an explicit review decision, not a first-result rule.
// Keep the expected name so later geocoder changes require a new review.
const selections={
  'bracebridge-1':['nominatim','Bracebridge Fire Station #1, 225, Taylor Road'],
  'bracebridge-2':['locate','3448 Highway 118, Town Of Bracebridge, Ontario'],
  'gravenhurst-1':['nominatim','190, Harvie Street, Gravenhurst'],
  'gravenhurst-2':['nominatim','1030, Kilworthy Road, Gravenhurst'],
  'gravenhurst-3':['locate','1622 Barkway Road, Town Of Gravenhurst, Ontario'],
  'huntsville-1':['locate','1 Payne Drive, Town Of Huntsville, Ontario'],
  'huntsville-5':['locate','387 South Mary Lake Road, Town Of Huntsville, Ontario'],
  'muskoka-lakes-foots-bay':['locate','1006 Buckeye Road, Township Of Muskoka Lakes, Ontario'],
  'muskoka-lakes-glen-orchard':['locate','3951 Muskoka Road 169, Township Of Muskoka Lakes, Ontario'],
  'muskoka-lakes-bala':['locate','1015 Grey Street, Township Of Muskoka Lakes, Ontario'],
  'muskoka-lakes-torrance':['locate','1030 Torrance Road, Township Of Muskoka Lakes, Ontario'],
  'muskoka-lakes-walkers-point':['targeted','1074 Walkers Point Road, Township Of Muskoka Lakes, Ontario'],
  'muskoka-lakes-minett':['nominatim','Minett Fire Station, 1131, Juddhaven Road'],
  'muskoka-lakes-port-carling':['nominatim','Muskoka Lakes Township Fire Station 6, 1, Lee Valley Drive'],
  'muskoka-lakes-raymond':['nominatim','Muskoka Lakes Township Raymond Fire Station, 1002, Spring Street'],
  'muskoka-lakes-windermere':['locate','2201 Windermere Road, Township Of Muskoka Lakes, Ontario'],
  'muskoka-lakes-milford-bay':['locate','1229 Milford Bay Road, Township Of Muskoka Lakes, Ontario'],
  'lake-of-bays-20':['locate','1230 Fox Point Road, Township Of Lake Of Bays, Ontario'],
  'lake-of-bays-30':['nominatim','Lake of Bays Township Fire Station 30, 1007, Limberlost Road'],
  'lake-of-bays-40':['locate','12 University Street, Township Of Lake Of Bays, Ontario'],
  'lake-of-bays-50':['locate','2309 Limberlost Road, Township Of Lake Of Bays, Ontario'],
  'georgian-bay-1':['nominatim','Georgian Bay Township Fire Station 1, 2507, Honey Harbour Road'],
  'georgian-bay-2':['locate','16 Muskoka Road, Township Of Georgian Bay, Ontario'],
  'georgian-bay-3':['locate','14 Bressette Road, Township Of Georgian Bay, Ontario'],
};
const geocodes=read('station-expansion-geocodes.json');
const civic=read('station-sources/oxford-wave3-civic-points.geojson');
const ready=draft.filter(x=>x.city!=='Ingersoll');
const pending=draft.filter(x=>x.city==='Ingersoll');
for(const group of ready) {
  if(group.city==='Blandford-Blenheim') {
    group.stations.find(x=>x.number==='princeton').address='67 Main Street South';
    group.reviewNote='All four named halls are supported by municipal council minutes and the 2025 facility report. Princeton uses 67 Main Street South from the county station layer and current county civic-address record. The facility report gives 65, which is retained as an alternate source discrepancy rather than interpreted as a relocation.';
  }
  if(group.city==='South-West Oxford')for(const [number,featureId] of [['1',1959],['2',42253],['3',31964]]) {
    const item=group.stations.find(x=>x.number===number);
    const feature=civic.features.find(x=>x.id===featureId);
    if(!feature)throw new Error(`Missing Oxford civic point ${featureId}`);
    item.point={file:'oxford-wave3-civic-points.geojson',id:featureId,expectedProperties:Object.fromEntries(['ADDRESS_NUMBER','ROADNAME','MU','Community','END_DATE'].map(k=>[k,feature.properties[k]]))};
    item.coordinateSource='https://public.oxfordcounty.ca/arcgis/rest/services/OpenData/OXFORD_OpenData/MapServer/0';
    item.coordinatePrecision='address';
  }
  for(const item of group.stations) {
    if(item.point)continue;
    const id=stationKey(group.city,item.number);
    const [key,name]=selections[id]??[];
    if(!key)throw new Error(`Unreviewed pin ${id}`);
    const lookup=key==='targeted'?targeted.find(x=>x.query==='1074 Walkers Point Road, Muskoka Lakes, Ontario'):candidates[id]?.[key];
    const matches=lookup?.candidates.filter(x=>x.name===name&&x.province==='Ontario')??[];
    if(matches.length!==1)throw new Error(`Changed address match ${id}`);
    geocodes[id]={address:item.address,accepted:true,query:lookup.query,result:matches[0],reviewedOn:group.reviewedOn,
      reviewNote:'Explicitly reviewed civic number, street, direction and physical municipality against the municipal hall list. Interpolated address matches are labelled as address-based pins; directions use the published civic address.'};
    if(id==='muskoka-lakes-walkers-point')geocodes[id].reviewNote+=' The apostrophe query matched Mortimers Point Road and was rejected; the normalized Walkers Point spelling matches the district civic-address record.';
    if(id==='muskoka-lakes-glen-orchard')geocodes[id].reviewNote+=' District civic data confirms Unit 2 at 3951 Muskoka Road 169; the geocoder locates the parent address.';
    if(id==='muskoka-lakes-torrance')geocodes[id].reviewNote+=' The OSM house-number result differs from the NRCan street interpolation; retain the address-based NRCan pin, not a claimed surveyed building position.';
  }
}
const replaced=new Set(draft.map(x=>`${x.area}|${x.city}`));
const reviewed=read('station-expansion-reviewed.json').filter(x=>!replaced.has(`${x.area}|${x.city}`));
const coverage=read('coverage-reviewed.json').filter(x=>!replaced.has(`${x.area}|${x.city}`));
reviewed.push(...ready);
coverage.push(...ready.map(({city,area,areaLabel,source,reviewedOn,stations})=>({city,area,areaLabel,source,reviewedOn,expectedStations:stations.length})));
const notes=read('station-expansion-review-notes.json');
for(const group of draft.filter(x=>x.reviewNote)) {
  const published=ready.find(x=>x.city===group.city);
  const note={municipality:group.city,area:group.area,reviewedOn:group.reviewedOn,note:published?.reviewNote??group.reviewNote,sources:[group.source,...(group.reviewSources??[])]};
  const index=notes.findIndex(x=>x.municipality===note.municipality&&x.area===note.area);
  if(index<0)notes.push(note);else notes[index]=note;
}
write('station-expansion-geocodes.json',geocodes);
write('station-expansion-reviewed.json',reviewed);
write('coverage-reviewed.json',coverage);
write('station-expansion-review-notes.json',notes);
write('station-expansion-wave3-pending.json',pending);
write('station-expansion-wave3-summary.json',ready.map(({city,area,source,stations,reviewNote})=>({city,area,source,stations:stations.length,...(reviewNote?{reviewNote}:{})})));
console.log(JSON.stringify({addedStations:ready.reduce((n,x)=>n+x.stations.length,0),municipalities:ready.length,pending:pending.map(x=>x.city)},null,2));
