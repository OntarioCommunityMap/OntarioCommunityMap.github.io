// Review worksheet for the 23 December expansion. Running this prepares source
// references and coverage counts; it never accepts geocoder suggestions.
import fs from 'node:fs';
import { stationKey } from './reviewed-station-expansion.mjs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const groups=[];
const files={essex:'a1e0e81e63574c7e83b40b00d52c6530-layer.geojson',elgin:'7000c201a2a54885af533389db1f8905-0.geojson',kingston:'37690ba61a654b73a010c60df53cfa49-65.geojson',woolwich:'woolwich-community-4.geojson',sudbury:'sudbury-stations-0.geojson'};
const urls={essex:'https://cwserver.countyofessex.ca/arcgis/rest/services/OpenData/Public_Safety/MapServer/1',elgin:'https://maps.elgincounty.ca/server/rest/services/Elgin_County/Fire_Stations/FeatureServer/0',kingston:'https://services1.arcgis.com/5GRYvurYYUwAecLQ/arcgis/rest/services/Fire_Stations/FeatureServer/65',woolwich:'https://services.arcgis.com/ExP11I9o3OS7Krz9/arcgis/rest/services/Community_info/FeatureServer/4'};
const labels={Essex:'Essex County and Windsor',Elgin:'Elgin County and St. Thomas','Lennox and Addington':'Lennox and Addington County',Waterloo:'Waterloo Region',Nipissing:'Nipissing District',Algoma:'Algoma District',Lambton:'Lambton County'};
labels.York='York Region';
labels.Niagara='Niagara Region';
files.chatham='chatham-stations-0.geojson';
urls.chatham='https://services1.arcgis.com/BlSm9A1poQIGIz9S/arcgis/rest/services/Find_my_Fire_Station/FeatureServer/0';
files.vaughan='vaughan-stations-0.geojson';
urls.vaughan='https://services2.arcgis.com/9LnN9037wYhPG904/arcgis/rest/services/Fire_Stations/FeatureServer/0';
function add(city,area,source,fileKey,rows,operator=city) {
  const group={city,area,areaLabel:labels[area]??area,operator,source,reviewedOn:'2026-12-23',coordinateSource:urls[fileKey],stations:rows.map(([featureId,number,locality,address,name])=>{
    const station={number:String(number),locality,address,...(name?{name}:{})};
    if(featureId!==null) {
      const feature=read(`station-sources/${files[fileKey]}`).features.find(f=>f.id===featureId);
      if(!feature)throw new Error(`No source point ${city} ${featureId}`);
      station.point={file:files[fileKey],id:featureId,expectedProperties:Object.fromEntries(Object.entries(feature.properties).filter(([key])=>/^(Name|NAME|ADDRESS|Address|POI_NAME|FACILITY|DEPT_NAME)$/.test(key)))};
    }
    return station;
  })};
  groups.push(group);
}
add('Essex','Essex','https://www.essex.ca/live/fire-and-rescue-services/','essex',[
  [4,1,'Essex','55 Alice Street North'],[null,2,'Gesto','3575 North Malden Road'],[6,3,'Harrow','25 Centre Street East'],
],'Essex Fire and Rescue Services');
add('Lakeshore','Essex','https://www.lakeshore.ca/living-here/fire-department/','essex',[
  [9,1,'Emeryville','1031 County Road 22'],[10,2,'Maidstone','1465 Lakeshore Road 203'],[12,3,'Belle River','592 St. Charles Street'],[11,4,'Ruscom','2095 County Road 31'],[13,5,'Comber','6400 Main Street'],
],'Lakeshore Fire Department');
add('Kingsville','Essex','https://www.kingsville.ca/resident-services/emergency-services/fire/','essex',[
  [7,'south','Kingsville','1720 Division Road North','South Station'],[8,'north','Cottam','120 Fox Street','North Station — Cottam'],
],'Kingsville Fire Department');
add('Leamington','Essex','https://www.leamington.ca/our-community/emergency-services/fire-services/','essex',[
  [15,'main','Leamington','5 Clark Street West','Leamington Fire Station'],
],'Leamington Fire Services');
add('Tecumseh','Essex','https://www.tecumseh.ca/live-work-and-explore/community-safety-and-emergency-services/fire-services/','essex',[
  [16,1,'Tecumseh','985 Lesperance Road'],[17,2,'Oldcastle','5520 Walker Road'],
],'Tecumseh Fire Rescue Service');
add('Windsor','Essex','https://www.windsorfire.com/divisions/fire-rescue/fire-stations/','essex',[
  [18,1,'Windsor','815 Goyeau Street'],[19,2,'Windsor','3121 Milloy Street'],[20,3,'Windsor','2750 Ouellette Avenue'],[21,4,'Windsor','2600 College Avenue'],[23,5,'Windsor','2650 Northwood Street'],[25,6,'Windsor','1587 Provincial Road'],[24,7,'Windsor','1380 Matthew Brady Boulevard'],
],'Windsor Fire & Rescue Services');
add('LaSalle','Essex','https://www.lasalle.ca/town-hall/plans-reports-and-studies/completed-projects/three-fire-station-model/','essex',[
  [14,1,'LaSalle','1900 Normandy Street'],[null,2,'LaSalle','2190 Front Road'],
],'LaSalle Fire Service');
add('West Elgin','Elgin','https://www.westelgin.net/living-here/fire-and-emergency-services','elgin',[
  [5,1,'Rodney','22413 Hoskins Line'],[6,2,'West Lorne','158 Main Street'],
],'West Elgin Fire Department');
add('Malahide','Elgin','https://www.malahide.ca/landing-page/emergency-services/fire-services','elgin',[
  [2,3,'Springfield','51221 Ron McNeil Line'],[3,4,'Lyons','49431 Lyons Line'],[null,5,'Malahide','7355 Imperial Road','Station 5 — South'],
],'Malahide Fire Services');
add('Aylmer','Elgin','https://aylmer.ca/home-property/fire-department/','elgin',[
  [11,'main','Aylmer','323 John Street South','Aylmer Fire Station'],
],'Aylmer Fire Department');
add('Bayham','Elgin','https://www.bayham.on.ca/municipal-office/fire-emergency-services/','elgin',[
  [12,1,'Port Burwell','24 Pitt Street'],[13,2,'Straffordville','55764 Third Street'],
],'Bayham Fire & Emergency Services');
add('Dutton/Dunwich','Elgin',urls.elgin,'elgin',[
  [7,'main','Dutton','227 John Street','Dutton Dunwich Fire Station'],
],'Dutton Dunwich Fire Department');
add('St. Thomas','Elgin','https://www.stthomas.ca/living-in-st-thomas/fire-services/',null,[
  [null,1,'St. Thomas','305 Wellington Street','Station 1 — Central'],[null,2,'St. Thomas','235 Burwell Road','Station 2 — Captain Dennis Redman Memorial'],
],'St. Thomas Fire Department');
add('Loyalist','Lennox and Addington','https://www.loyalist.ca/emergencyservices','kingston',[
  [96061,1,'Odessa','51 Main Street'],[96367,2,'Stella','955 Stella Forty-Foot Road','Station 2 — Amherst Island'],[96366,3,'Bath','241 Church Street'],[96060,4,'Amherstview','363 Amherst Drive'],
],'Loyalist Township Emergency Services');
add('Greater Napanee','Lennox and Addington','https://www.greaternapanee.com/live/fire-and-emergency-services/fire-department/','kingston',[
  [96368,1,'Napanee','66 Advance Avenue'],[96369,2,'Roblin','3266 Highway 41'],[96370,3,'Dorland','2956 South Shore Road'],
],'Greater Napanee Fire Services');
add('Wellesley','Waterloo','https://www.wellesley.ca/home-property-and-roads/emergency-services-and-preparedness/fire/who-we-are/',null,[
  [null,1,'Linwood','32 Adelaide Street'],[null,2,'St. Clements','2671 Herrgott Road'],[null,3,'Wellesley','1379 Queens Bush Road'],
],'Wellesley Fire Department');
add('North Dumfries','Waterloo','https://www.northdumfries.ca/township-services/departments/fire-services-emergency-management/',null,[
  [null,'ayr','Ayr','501 Scott Street','Ayr Fire Station'],
],'North Dumfries Fire Department');
add('Wilmot','Waterloo','https://www.wilmot.ca/living-here/fire-department/about-the-fire-department/',null,[
  [null,1,'Baden','99 Foundry Street'],[null,2,'New Dundee','55 Front Street'],[null,3,'New Hamburg','121 Huron Street'],
],'Wilmot Fire Department');
add('Woolwich','Waterloo','https://www.woolwich.ca/learn-about/fire-services-and-emergency-management/fire-services/fire-stations/','woolwich',[
  [1,1,'Elmira','44 Howard Avenue'],[2,2,'St. Jacobs','3 Water Street'],[4,3,'Maryhill','17 St. Charles Street East'],[5,4,'Conestogo','1869 Sawmill Road'],[3,5,'Floradale','50 Florapine Road'],[6,6,'Breslau','51 Beacon Point Court'],
],'Woolwich Fire Department');
const sudbury=read(`station-sources/${files.sudbury}`);
const activeSudbury=sudbury.features.filter(f=>f.properties.LifeCycleStatus==='Active');
if(sudbury.features.length!==21||activeSudbury.length!==18)throw new Error('Review Greater Sudbury station inventory');
add('Greater Sudbury','Sudbury','https://www.greatersudbury.ca/live/emergency-services/fire-services/about-us/','sudbury',activeSudbury.map(f=>{
  const p=f.properties;
  const number=p.Website.match(/\/station-(\d+)-/)?.[1];
  if(!number)throw new Error(`Missing Sudbury station number: ${p.AMENITYNAME}`);
  return [f.id,number,p.COMMUNITY,p.FULLADDRESSTEXT,`Station ${number} — ${p.AMENITYNAME.replace(/ Station(?=\s*\(|$)/,'')}`];
}),'Greater Sudbury Fire Services');
const sudburyGroup=groups.at(-1);
sudburyGroup.areaLabel='Sudbury District and Greater Sudbury';
sudburyGroup.coordinateSource='https://services.arcgis.com/q3mIlR87lZlZsds3/arcgis/rest/services/Fire_Stations/FeatureServer/0';
for(const record of sudburyGroup.stations) {
  const f=activeSudbury.find(f=>f.id===record.point.id);
  record.source=f.properties.Website;
  record.point.expectedProperties={AMENITYNAME:f.properties.AMENITYNAME,FULLADDRESSTEXT:f.properties.FULLADDRESSTEXT,LifeCycleStatus:'Active'};
}
add('North Bay','Nipissing','https://northbay.ca/city-government/departments/north-bay-fire-and-emergency-services/',null,[
  [null,1,'North Bay','119 Princess Street West'],[null,2,'North Bay','900 McKeown Avenue'],[null,3,'North Bay','128 Marshall Avenue East'],
],'North Bay Fire and Emergency Services');
add('Sault Ste. Marie','Algoma','https://saultstemarie.ca/wp-content/uploads/2025/05/Budget-2025-Preliminary.pdf',null,[
  [null,1,'Sault Ste. Marie','72 Tancred Street'],[null,2,'Sault Ste. Marie','363 Second Line West'],[null,3,'Sault Ste. Marie','100 Bennett Boulevard'],[null,4,'Sault Ste. Marie','65 Old Garden River Road','Station 4 — Regional Emergency Services Complex'],
],'Sault Ste. Marie Fire Services');
add('King','York','https://www.king.ca/firefighterrecruitment',null,[
  [null,'3-4','King City','2045 King Road'],[null,'3-6','Schomberg','91 Proctor Road'],[null,'3-8','Nobleton','5926 King Road'],
],'King Fire & Emergency Services');
add('Georgina','York','https://www.georgina.ca/living-here/fire-and-emergency-services',null,[
  [null,'1-4','Keswick','165 The Queensway South'],[null,'1-6','Sutton','37 Snooks Road'],[null,'1-8','Pefferlaw','270 Pefferlaw Road'],
],'Georgina Fire and Rescue Services');
add('East Gwillimbury','York','https://www.eastgwillimbury.ca/ECSS',null,[
  [null,'2-4','Holland Landing','19314 Yonge Street'],[null,'2-6','Mount Albert','22 Princess Street'],[null,'2-8','Queensville','1590 Queensville Side Road'],
],'East Gwillimbury Fire and Emergency Services');
add('Aurora','York','https://cyfs.ca/book-a-visit',null,[
  [null,'4-3','Aurora','220 Edward Street'],[null,'4-4','Aurora','1344 Wellington Street East'],[null,'4-5','Aurora','300 Earl Stewart Drive'],
],'Central York Fire Services');
add('Newmarket','York','https://cyfs.ca/book-a-visit',null,[
  [null,'4-1','Newmarket','984 Gorham Street'],[null,'4-2','Newmarket','125 McCaffrey Road'],
],'Central York Fire Services');
add('Whitchurch-Stouffville','York','https://townofws.ca/media/uymluaz2/2025-emergency-services-annual-report.pdf',null,[
  [null,'5-1','Stouffville','100 Weldon Road'],[null,'5-2','Ballantrae','15400 Highway 48'],
],'Whitchurch-Stouffville Fire and Emergency Services');
const ck=read(`station-sources/${files.chatham}`);
if(ck.features.length!==19)throw new Error('Review Chatham-Kent station list');
const titleCase=value=>value.toLowerCase().replace(/\b[a-z]/g,x=>x.toUpperCase());
const ckCommunities={1:'Chatham',2:'Chatham',3:'Wallaceburg',4:'Grande Pointe',5:'Tupperville',6:'Dresden',7:'Louisville',8:'Thamesville',9:'Bothwell',10:'Highgate',11:'Ridgetown',12:'Harwich',14:'Erieau',15:'Raleigh',16:'Raleigh',17:'Merlin',18:'Blenheim',19:'Tilbury',20:'Wheatley'};
add('Chatham-Kent','Chatham-Kent','https://chatham-kent.maps.arcgis.com/apps/instant/lookup/index.html?appid=9318707cf4284a31bdc8758b2fa49682','chatham',ck.features.map(f=>{
  const p=f.properties;
  const suffix={ST:'Street',RD:'Road',LN:'Lane',LINE:'Line',TRAIL:'Trail',AVE:'Avenue'}[p.SUF];
  if(!suffix)throw new Error(`Review Chatham suffix: ${p.SUF}`);
  const direction={W:'West',E:'East',S:'South',N:'North'}[p.DIRECTION.trim()]??'';
  let address=`${p.STREET_NUM} ${titleCase(p.STREET)} ${suffix}${direction?` ${direction}`:''}`;
  if(p.ID===9)address='137 Elm Street East';
  if(p.ID===17)address='22 Erie Street South';
  if(p.ID===10)address='257 King Street South';
  if(p.ID===20)address='130 Talbot Trail West';
  return [p.ID===9?null:f.id,p.ID,ckCommunities[p.ID],address];
}),'Chatham-Kent Fire & Rescue');
for(const record of groups.at(-1).stations) {
  const p=ck.features.find(f=>String(f.properties.ID)===record.number).properties;
  if(record.point)record.point.expectedProperties={ID:p.ID,NAME:p.NAME,STREET_NUM:p.STREET_NUM,STREET:p.STREET,SUF:p.SUF,DIRECTION:p.DIRECTION,COMMUNITY:p.COMMUNITY};
  if(record.number==='9')record.source='https://pub-chatham-kent.escribemeetings.com/filestream.ashx?DocumentId=18699';
  if(record.number==='17') {
    record.source='https://data.ontario.ca/en/dataset/energy-use-and-greenhouse-gas-emissions-for-the-broader-public-sector';
    record.coordinatePrecision='approximate';
    record.coordinateNote='Retains the municipal map point near Blake Street. Published facility address is 22 Erie Street South; the address lookup incorrectly matched Wheatley, so it was rejected. Directions use the Merlin address.';
  }
}
const vaughan=read(`station-sources/${files.vaughan}`);
if(vaughan.features.length!==10)throw new Error('Review Vaughan current station list and Station 7-12 opening');
add('Vaughan','York','https://www.vaughan.ca/residential/vaughan-fire-and-rescue/fire-stations','vaughan',vaughan.features.map(f=>{
  const p=f.properties,parts=p.Address.split(',').map(x=>x.trim());
  let address=parts[0];
  if(p.Station_Name==='Station 7-1')address='835 Clark Avenue West';
  return [f.id,p.Station_Name.replace('Station ',''),parts[1],address];
}),'Vaughan Fire and Rescue Service');
for(const record of groups.at(-1).stations) {
  const p=vaughan.features.find(f=>f.id===record.point.id).properties;
  record.point.expectedProperties={Station_Name:p.Station_Name,Address:p.Address};
}
groups.at(-1).reviewNote='Ten stations appear in both the current municipal page and linked dashboard. Station 7-12 at 9511 Weston Road was scheduled to become operational in December 2026; opening confirmation remains pending and the station is excluded.';
add('Barrie','Simcoe','https://www.barrie.ca/services-payments/emergency-services/barrie-fire/about-barrie-fire',null,[
  [null,1,'Barrie','155 Dunlop Street West'],[null,2,'Barrie','15 Bellfarm Road'],[null,3,'Barrie','340 Big Bay Point Road'],[null,4,'Barrie','250 Ardagh Road'],[null,5,'Barrie','361 King Street'],[null,6,'Barrie','845 Mapleview Drive East'],
],'Barrie Fire and Emergency Service');
groups.at(-1).areaLabel='Simcoe County, Barrie and Orillia';
add('Fort Erie','Niagara','https://www.forterie.ca/fire-and-emergency-services/fire-stations/',null,[
  [null,2,'Fort Erie','444 Central Avenue'],[null,3,'Fort Erie','1015 Dominion Road'],[null,4,'Ridgeway','148 Ridge Road South'],[null,5,'Stevensville','2654 Stevensville Road'],
],'Fort Erie Fire and Emergency Services');
add('Niagara-on-the-Lake','Niagara','https://www.notl.com/town-services/fire-emergency-services/fire-department',null,[
  [null,1,'Old Town','22 Anderson Lane'],[null,2,'St. Davids','745 Warner Road'],[null,3,'Virgil','1391 Concession 6 Road'],[null,4,'Queenston','5 Dumfries Street'],[null,5,'Glendale','350 Townline Road'],
],'Niagara-on-the-Lake Fire & Emergency Services');
add('Thorold','Niagara','https://www.thorold.ca/home-property-utilities/fire-and-emergency-services/',null,[
  [null,1,'Thorold','1600 McCleary Drive'],[null,2,'Allanburg','701 Allanburg Road'],[null,4,'Thorold','2189 Highway 20'],
],'Thorold Fire and Emergency Services');
add('Pelham','Niagara','https://www.pelham.ca/living-in-pelham/fire-services/',null,[
  [null,1,'Fonthill','177 Highway 20 West'],[null,2,'Fenwick','766 Welland Road'],[null,3,'North Pelham','2355 Cream Street'],
],'Pelham Fire Services');
groups.at(-1).reviewNote='Station 1 continues emergency operations at the existing site during phased construction. The temporary administrative office at 2 Pelham Town Square is excluded.';
add('Wainfleet','Niagara','https://www.wainfleet.ca/fire/about-our-fire-department',null,[
  [null,'central','Wainfleet','42143 Highway 3','Central Fire Station'],[null,3,'Burnaby','11603 Lakeshore Road'],[null,4,'Wellandport','63959 Concession 6 Road'],
],'Wainfleet Fire & Emergency Services');
add('Lincoln','Niagara','https://www.lincoln.ca/services/fire-emergency-services/fire-department/fire-station-locations',null,[
  [null,61,'Beamsville','4594 Ontario Street'],[null,62,'Campden','3970 Fly Road'],[null,63,'Vineland','3335 Tallman Drive'],[null,64,'Jordan','3763 Nineteenth Street'],
],'Town of Lincoln');
add('West Lincoln','Niagara','https://www.westlincoln.ca/living-here/fire-services/',null,[
  [null,1,'Smithville','344 Canborough Street'],[null,2,'Caistor Centre','8635 Regional Road 65'],
],'West Lincoln Fire and Emergency Services');
add('Grimsby','Niagara','https://www.grimsby.ca/living-in/emergency-services-and-safety/',null,[
  [null,'5-1','Grimsby','261 Ontario Street'],[null,'5-2','Grimsby','167 Mountain Street'],
],'Grimsby Fire Department');
add('St. Catharines','Niagara','https://www.iaff485.org/home/about-us/',null,[
  [null,1,'St. Catharines','64 Geneva Street'],[null,2,'St. Catharines','192 Linwell Road'],[null,3,'St. Catharines','285 Pelham Road'],[null,4,'St. Catharines','427 Merritt Street'],[null,5,'St. Catharines','149 Martindale Road'],[null,6,'St. Catharines','465 Scott Street'],
],'St. Catharines Fire Services');
add('Port Colborne','Niagara','https://www.portcolborne.ca/services-payments/facilities-hours',null,[
  [null,1,'Port Colborne','3 Killaly Street West'],
],'Port Colborne Fire & Emergency Services');
add('Guelph','Wellington','https://guelph.ca/living/emergency-services/fire-service/station-locations/',null,[
  [null,1,'Guelph','50 Wyndham Street South'],[null,2,'Guelph','74 Speedvale Avenue East'],[null,3,'Guelph','115 Stone Road West'],[null,4,'Guelph','21 Imperial Road South'],[null,5,'Guelph','380 Elizabeth Street'],[null,6,'Guelph','160 Clair Road West'],
],'Guelph Fire Department');
groups.at(-1).areaLabel='Wellington County and Guelph';
add('Brantford','Brant','https://www.brantford.ca/en/your-government/resources/Documents/AnnualReporting/BrantfordFireDepartment-AnnualReport-2020.pdf',null,[
  [null,1,'Brantford','60 Clarence Street'],[null,2,'Brantford','21 Fairview Drive'],[null,3,'Brantford','7 Lynden Road'],[null,4,'Brantford','400 Colborne Street West'],
],'Brantford Fire Department');
groups.at(-1).areaLabel='Brant County and Brantford';
add('Sarnia','Lambton','https://www.sarnia.ca/app/uploads/2025/04/Sarnia-Emission-Report-2024.pdf',null,[
  [null,1,'Sarnia','240 East Street North'],[null,2,'Sarnia','666 Scott Road'],[null,3,'Sarnia','1133 Colborne Road'],[null,4,'Sarnia','1410 Wellington Street'],[null,5,'Sarnia','6360 Telfer Road'],
],'Sarnia Fire Rescue Services');
for(const group of groups)for(const station of group.stations) {
  if(group.city==='Malahide'&&station.number==='5') {
    station.point={file:'malahide-south-doors-open.geojson',id:81895,expectedProperties:{Name:'Malahide South Fire Station',Address:'7355 Imperial Road'}};
    station.coordinateSource='https://www.doorsopenontario.on.ca/aylmer-and-malahide/malahide-south-fire-station';
  }
  if(group.city==='North Dumfries')station.geocodeQuery='501 Scott Street, North Dumfries, Ontario';
  if(group.city==='East Gwillimbury'||(group.city==='King'&&station.number==='3-6'))station.geocodeQuery=`${station.address}, ${group.city}, Ontario`;
  if(['Fort Erie','Niagara-on-the-Lake','Thorold','Pelham','Wainfleet','Lincoln','West Lincoln'].includes(group.city))station.geocodeQuery=`${station.address}, ${group.city}, Ontario`;
  if(group.city==='West Lincoln'&&station.number==='2')station.geocodeQuery='8635 Silver Street, West Lincoln, Ontario';
  if(group.city==='Barrie'&&station.number==='2')station.geocodeQuery='15 Bell Farm Road, Barrie, Ontario';
}

const previous=read('station-expansion-reviewed.json');
const replaced=new Set(groups.map(x=>`${x.area}|${x.city}`));
const output=[...previous.filter(x=>!replaced.has(`${x.area}|${x.city}`)),...groups];
fs.writeFileSync('data/station-expansion-reviewed.json',JSON.stringify(output,null,2)+'\n');
const reviews=read('coverage-reviewed.json').filter(x=>!replaced.has(`${x.area}|${x.city}`));
for(const group of groups) {
  const {city,area,areaLabel,source,reviewedOn}=group;
  reviews.push({city,area,areaLabel,expectedStations:group.stations.length,source,reviewedOn});
}
fs.writeFileSync('data/coverage-reviewed.json',JSON.stringify(reviews,null,2)+'\n');
const accepted=read('station-expansion-geocodes.json');
const missing=groups.flatMap(group=>group.stations.filter(station=>{
  const id=stationKey(group.city,station.number);
  return !station.point&&(!accepted[id]?.accepted||accepted[id].address!==station.address);
}));
console.log(`Prepared ${groups.reduce((n,g)=>n+g.stations.length,0)} stations in ${groups.length} municipalities; ${missing.length} pins need acceptance.`);
