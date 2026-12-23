import fs from 'node:fs';
const file='data/station-expansion-wave3-draft.json';
const groups=JSON.parse(fs.readFileSync(file,'utf8')).filter(x=>x.area!=='Oxford');
const features=JSON.parse(fs.readFileSync('data/station-sources/oxford-wave3-poi.geojson','utf8')).features;
function add(city,source,operator,rows,reviewNote,reviewSources=[]) {
  groups.push({city,area:'Oxford',areaLabel:'Oxford County',operator,source,reviewedOn:'2026-12-23',coordinateSource:'https://public.oxfordcounty.ca/arcgis/rest/services/OpenData/OXFORD_OpenData/MapServer/20',
    ...(reviewNote?{reviewNote}:{}),...(reviewSources.length?{reviewSources}:{}),
    stations:rows.map(([id,number,locality,address,name])=>{
      const record={number:String(number),locality,address,...(name?{name}:{})};
      if(id!==null){const matches=features.filter(x=>x.id===id);if(matches.length!==1)throw new Error(`Review source ${id}`);record.point={file:'oxford-wave3-poi.geojson',id,expectedProperties:Object.fromEntries(['NAME','ADDRESS','CITY','MAF','STATUS','TYPE'].map(k=>[k,matches[0].properties[k]]))};}
      return record;
    })});
}
add('Blandford-Blenheim','https://www.blandfordblenheim.ca/living-here/protective-services/','Blandford-Blenheim Fire Department',[
  [138,'bright','Bright','886277 Oxford Road 8','Bright Fire Station'],
  [136,'drumbo','Drumbo','96 Oxford Street West','Drumbo Fire Station'],
  [146,'plattsville','Plattsville','112 Albert Street East','Plattsville Fire Station'],
  [135,'princeton','Princeton','65 Main Street South','Princeton Fire Station'],
], 'The four named halls are supported by municipal council minutes and the 2025 municipal facility report. Princeton is 65 Main Street South in the newer facility report versus 67 in the older county POI layer; its published address requires a current department check before release.', ['https://www.blandfordblenheim.ca/media/ksbhypxs/july-3-2024-minutes.pdf']);
add('Norwich','https://www.norwich.ca/our-services/fire-and-protective-services/','Norwich Fire Service',[
  [451,'oxford-centre','Oxford Centre','485373 Firehall Road','Oxford Centre Fire Station'],
  [134,'otterville','Otterville','309 Main Street East','Otterville Fire Station'],
  [133,'norwich','Norwich','81 Main Street West','Norwich Fire Station'],
  [131,'burgessville','Burgessville','385435 Highway 59','Burgessville Fire Station'],
]);
add('East Zorra-Tavistock','https://www.ezt.ca/living-here/fire-and-emergency-services/fire-department/','East Zorra-Tavistock Fire Department',[
  [139,'hickson','Hickson','43 Loveys Street East','Hickson Fire Station'],
  [365,'innerkip','Innerkip','204 Stonegate Road','Innerkip Fire Station'],
  [140,'tavistock','Tavistock','260 Woodstock Street South','Tavistock Fire Station'],
]);
add('Zorra','https://www.zorra.ca/our-township/facilities/','Zorra Fire and Emergency Services',[
  [142,'embro','Embro','90 Union Street','Embro Fire Station'],
  [143,'thamesford','Thamesford','682820 Road 68','Thamesford Fire Station'],
  [428,'uniondale','Uniondale','962992 Road 96','Uniondale Fire Station'],
], 'The current facilities page gives Uniondale as 962992 Road 96; the older county POI says Road 92. The physical hall point remains the Uniondale site, and the current published civic address is retained.');
add('South-West Oxford','https://www.swox.org/living-here/fire-services/','South-West Oxford Fire and Emergency Services',[
  [161,1,'Brownsville','292244 Culloden Line'],
  [null,2,'Mount Elgin','333269 Plank Line'],
  [145,3,'Beachville','434696 West Hill Line'],
], 'The current three-hall roster is confirmed in the 2026 municipal master fire plan. Brownsville uses 292244 Culloden Line, not the older county number 292238. Mount Elgin is absent from the older county POI; it requires its own reviewed coordinate.', ['https://www.swox.org/media/kluf1ni3/mfp-south-west-oxford-2026-final.pdf']);
add('Woodstock','https://www.cityofwoodstock.ca/living-in-woodstock/emergency-services/fire-department/stations-and-equipment/','Woodstock Fire Department',[
  [113,1,'Woodstock','1203 Parkinson Road'],[420,2,'Woodstock','251 Vansittart Avenue'],
]);
add('Tillsonburg','https://www.tillsonburg.ca/living-here/fire-and-emergency-services/fire-services/','Tillsonburg Fire and Rescue Services',[
  [13,'main','Tillsonburg','80 Concession Street East','Tillsonburg Fire Station'],
]);
add('Ingersoll','https://www.ingersoll.ca/residential-services/emergency-services/','Ingersoll Fire Services',[
  [null,'main','Ingersoll','110 Mutual Street','Ingersoll Fire Station'],
], 'The current municipal emergency page and Ontario Heritage Trust venue page use 110 Mutual Street; the county firehall point uses 20 Wilson Street, and the 2025 facility report uses 30 Wilson Street. Keep pending until the department frontage and civic address are reconciled.', ['https://www.doorsopenontario.on.ca/oxford-ingersoll/ingersoll-fire-station-and-safety-village']);
fs.writeFileSync(file,JSON.stringify(groups,null,2)+'\n');
console.log(`Prepared ${groups.filter(x=>x.area==='Oxford').reduce((n,x)=>n+x.stations.length,0)} Oxford draft stations. No records published.`);
