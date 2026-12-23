// Manually reviewed continuation of the 23 December import. No station is
// published from a discovery search or an unaccepted geocoder result.
import fs from 'node:fs';
import { stationKey } from './reviewed-station-expansion.mjs';
const read = file => JSON.parse(fs.readFileSync(`data/${file}`, 'utf8'));
const groups = [];
const sources = {
  simcoe: {file:'simcoe-next-8.geojson',url:'https://maps.simcoe.ca/arcgis/rest/services/Public/Operational_Layers_Dynamic/MapServer/8',fields:['STN_ID','Muni','Name','STN_ADDR']},
  grey: {file:'grey-next-0.geojson',url:'https://services1.arcgis.com/wE2uWQWlTTnVDgyt/arcgis/rest/services/Grey_County_Reference_Layers_-_Open_Data/FeatureServer/0',fields:['Service_Type','Service_Name','Street_Address','Municipality']},
  sdg: {file:'sdg-next-0.geojson',url:'https://services5.arcgis.com/zEv9BLFdYq38maPG/arcgis/rest/services/SDG_POI_EmergencyServicesView/FeatureServer/0',fields:['Type_','Name','Address1','Township','Historical']},
  renfrew: {file:'renfrew-next-0.geojson',url:'https://services2.arcgis.com/vIya1nhxTJuEecY0/arcgis/rest/services/FireStations_CoR/FeatureServer/0',fields:['MUNICIPALI','CIVICADDRE','STATIONNAM']},
  dufferin: {file:'dufferin-next-0.geojson',url:'https://services5.arcgis.com/C0BEdgagVaXzcw0W/arcgis/rest/services/Fire_Stations/FeatureServer/0',fields:['Name','Address']},
};
const labels = {Simcoe:'Simcoe County, Barrie and Orillia',Grey:'Grey County and Owen Sound',Peterborough:'Peterborough County and Peterborough',Wellington:'Wellington County and Guelph',Dufferin:'Dufferin County',Renfrew:'Renfrew County and Pembroke','Stormont, Dundas and Glengarry':'Stormont, Dundas and Glengarry, and Cornwall'};
function add(city,area,source,pointSource,operator,rows) {
  const config=sources[pointSource];
  const group={city,area,areaLabel:labels[area]??area,operator,source,reviewedOn:'2026-12-23',coordinateSource:config?.url,
    stations:rows.map(([featureId,number,locality,address,name])=>{
      const record={number:String(number),locality,address,...(name?{name}:{})};
      if(featureId!==null) {
        const matches=read(`station-sources/${config.file}`).features.filter(f=>f.id===featureId);
        if(matches.length!==1)throw new Error(`Review source point ${city} ${number}`);
        record.point={file:config.file,id:featureId,expectedProperties:Object.fromEntries(config.fields.map(key=>[key,matches[0].properties[key]]))};
      }
      return record;
    })};
  groups.push(group);
  return group;
}
add('Adjala-Tosorontio','Simcoe','https://adjtos.ca/firefighter-recruitment-now-open-in-adjala-tosorontio/','simcoe','Adjala-Tosorontio Fire Department',[
  [990,1,'Everett','6234 County Road 13'],[989,2,'Loretto','2821 County Road 50'],
]);
add('Bradford West Gwillimbury','Simcoe','https://www.townofbwg.com/living-in-bwg/fire-and-emergency-services/emergency-management-and-preparedness/emergency-preparedness-week/','simcoe','Bradford West Gwillimbury Fire and Emergency Services',[
  [1006,1,'Bradford','77 Melbourne Drive'],
]);
add('Clearview','Simcoe','https://www.clearview.ca/municipal-services/emergency-services/fire-stations-equipment','simcoe','Clearview Fire and Emergency Services',[
  [998,1,'Stayner','6993 Highway 26'],[963,3,'New Lowell','5212 County Road 9'],[982,4,'Creemore','7655 County Road 9'],[964,5,'Singhampton','794055 County Road 124'],[null,6,'Nottawa','95 Batteaux Sideroad'],
]);
add('Collingwood','Simcoe','https://www.collingwood.ca/fire','simcoe','Collingwood Fire Department',[
  [996,1,'Collingwood','45 High Street'],
]);
add('Essa','Simcoe','https://essatownship.on.ca/living-in-essa/fire-department/','simcoe','Essa Fire Department',[
  [991,1,'Thornton','34 Robert Street'],[960,2,'Angus','135 King Street'],
]).reviewNote='Replacement Angus Station 2 at 14 Huron Street was under construction in the April 2026 municipal announcement; no confirmed opening was found. Retain the existing King Street hall pending confirmation.';
add('Innisfil','Simcoe','https://www.innisfil.ca/resident-services/fire-emergency-services','simcoe','Innisfil Fire and Rescue Services',[
  [977,1,'Alcona','780 Innisfil Beach Road'],[1005,2,'Lefroy','1214 20th Sideroad'],[975,3,'Stroud','2394 Victoria Street'],[976,4,'Cookstown','23 King Street North'],[null,5,'Innisfil','740 Big Bay Point Road'],
]);
add('Midland','Simcoe','https://www.midland.ca/your-government/town-administration/departments/','simcoe','Midland Fire Department',[
  [985,1,'Midland','550 Bayshore Drive'],
]);
add('New Tecumseth','Simcoe','https://www.newtecumseth.ca/live-here/services/fire-emergency-services/','simcoe','New Tecumseth Fire Rescue',[
  [957,1,'Alliston','130 Church Street South'],[null,2,'Beeton','130 Prospect Street'],[958,3,'Tottenham','44 Mill Street East'],
]).reviewNote='Station 4 at 6365 14th Line appears in the tours/apparatus section, but the current municipal project page still says three operating halls and describes operational handover. Opening status is unresolved; do not publish Station 4 yet.';
add('Orillia','Simcoe','https://www.orillia.ca/living-here/fire-and-emergency-services/orillia-fire-department/','simcoe','Orillia Fire Department',[
  [null,1,'Orillia','500 Gill Street'],[983,2,'Orillia','1 Commerce Road'],
]);
add('Oro-Medonte','Simcoe','https://www.oro-medonte.ca/living-here/fire-emergency-services/','simcoe','Oro-Medonte Fire and Emergency Services',[
  [1002,1,'Shanty Bay','300 Line 3 South'],[1003,2,'East Oro','529 Line 11 North'],[993,3,'Horseshoe Valley','3375 Line 4 North'],[956,5,'Warminster','1885 Warminster Sideroad'],[978,6,'Moonstone','5668 Line 7 North'],
]);
add('Penetanguishene','Simcoe','https://www.penetanguishene.ca/news/penetanguishene-fire-department-invites-community-to-a-fire-prevention-open-house/','simcoe','Penetanguishene Fire Department',[
  [1001,1,'Penetanguishene','2 Robillard Drive'],
]);
add('Ramara','Simcoe','https://www.ramara.ca/vff','simcoe','Ramara Fire and Rescue Services',[
  [null,1,'Brechin','3290 County Road 47'],[970,2,'Atherley','85 Patricia Drive'],[971,3,'Washago','7305 County Road 169'],
]);
add('Severn','Simcoe','https://www.severn.ca/our-community/fire-and-emergency-services/','simcoe','Severn Fire and Emergency Services',[
  [973,1,'Severn','3216 South Sparrow Lake Road'],[994,2,'Severn','3958 Burnside Line'],[988,3,'Coldwater','1 Firehall Lane'],[981,4,'Severn','2060 North River Drive'],
]);
add('Springwater','Simcoe','https://www.springwater.ca/living-here/fire-and-emergency-services/','simcoe','Springwater Fire and Emergency Services',[
  [1007,2,'Midhurst','1116 Snow Valley Road'],[987,3,'Minesing','2303 Ronald Road'],[953,4,'Hillsdale','1 Albert Street East'],[954,5,'Elmvale','7 Patterson Street'],
]);
add('Tay','Simcoe','https://tay.civicweb.net/document/44263/PDS-2026-003%20Schedule%202.pdf?handle=118A1FC5E3F3410D8D8D011C36A3DA3B','simcoe','Tay Fire and Emergency Services',[
  [null,1,'Waubaushene','4 Fallowfield Lane'],[1004,2,'Tay','2201 Old Fort Road'],[980,4,'Port McNicoll','714 Third Avenue'],[null,5,'Victoria Harbour','266 Park Street'],
]);
add('Tiny','Simcoe','https://www.tiny.ca/services/fire-emergency-services/fire-stations','simcoe','Tiny Fire and Emergency Services',[
  [null,1,'Lafontaine','384 Rue Lafontaine Road West'],[984,2,'Wyevale','817 County Road 6 South'],[967,3,'North West Basin','7 Toanche Trail'],[965,4,'Wyebridge','8186 Highway 93'],[972,5,'Woodland Beach','2020 Tiny Beaches Road South'],
]);
add('Wasaga Beach','Simcoe','https://www.wasagabeach.com/programs-services/fire-emergency-services/','simcoe','Wasaga Beach Fire Department',[
  [997,1,'Wasaga Beach','966 River Road West'],[null,2,'Wasaga Beach','3050 Mosley Street'],
]);
add('Peterborough','Peterborough','https://www.peterborough.ca/fire',null,'Peterborough Fire Services',[
  [null,1,'Peterborough','210 Sherbrooke Street'],[null,2,'Peterborough','100 Marina Boulevard'],[null,3,'Peterborough','839 Clonsilla Avenue'],
]);
add('Grey Highlands','Grey','https://www.greyhighlands.ca/my-home/fire-services/fire-halls/','grey','Grey Highlands Fire and Emergency Services',[
  [24,1,'Flesherton','54 Durham Street'],[25,2,'Markdale','200 Isla Street'],
]);
add('The Blue Mountains','Grey','https://www.thebluemountains.ca/resident-services/fire-services-law-enforcement/fire-services-safety/fire-station-locations','grey','The Blue Mountains Fire Department',[
  [71,1,'Clarksburg','496916 Grey Road 2'],[191,2,'Craigleith','796338 Grey Road 19'],
]).reviewNote='The replacement Craigleith Station 2 is still labelled under construction by the municipal station page; only the currently listed existing station is included.';
add('Chatsworth','Grey','https://chatsworth.ca/wp-content/uploads/2025/07/2016-07-Burn-Bylaw-Regulate-Setting-of-Fires.pdf','grey','Chatsworth Fire Department',[
  [76,1,'Chatsworth','75 McNab Street'],
]);
add('Hanover','Grey','https://www.hanover.ca/news/media-release-hanover-fire-department-hosting-recruitment-open-house-september-16th',null,'Hanover Fire Department',[
  [null,1,'Hanover','670 1st Street','Hanover Fire Station'],
]);
add('Meaford','Grey','https://www.meaford.ca/fire-department/','grey','Meaford Fire Department',[
  [78,1,'Meaford','81 Stewart Street'],
]);
const owen=add('Owen Sound','Grey','https://www.owensound.ca/living-here/emergency-services-and-safety/owen-sound-fire-and-emergency-services/fire-department/','grey','Owen Sound Fire and Emergency Services',[
  [27,1,'Owen Sound','1209 3rd Avenue East'],[26,'inter-township','Owen Sound','180 12th Street West','Inter-Township Fire Department'],
]);
owen.stations[1].operator='Inter-Township Fire Department';
owen.stations[1].source='https://www.georgianbluffs.ca/media/fexfgwlf/volunteer-firefighters-june-2025-recruitment.pdf';
owen.reviewNote='Inter-Township Fire Department is physically in Owen Sound but serves Georgian Bluffs and the Sydenham area of Meaford. It is published once with its separate operator; Georgian Bluffs is not marked as having no station or complete coverage.';
add('Southgate','Grey','https://www.southgate.ca/media/1aqpjntn/c17-24-southgate-fire-department-comments-july-25-2024.pdf','grey','Southgate Fire Department',[
  [80,1,'Dundalk','85 Dundalk Street'],
]);
add('West Grey','Grey','https://www.westgrey.com/media/13rcz2xo/wg-manager-parks-and-recreation_july-2025.pdf','grey','West Grey Fire Department',[
  [93,'durham','Durham','179 George Street West','Durham Fire Station'],[108,'ayton','Ayton','610 Alfred Street','Ayton Fire Station'],[109,'neustadt','Neustadt','319 David Winkler Parkway','Neustadt Fire Station'],
]).reviewNote='West Grey also participates in joint Elmwood Fire Department coverage. Reconcile that hall with Brockton using its physical location; do not duplicate it as a second West Grey point.';

add('North Stormont','Stormont, Dundas and Glengarry','https://www.northstormont.ca/municipal-services/north-stormont-fire-department','sdg','North Stormont Fire and Rescue',[
  [2497,'finch','Finch','11 John Street','Finch Fire Station'],[2502,'crysler','Crysler','18 Second Street','Crysler Fire Station'],[2499,'avonmore','Avonmore','16307 County Road 43','Avonmore Fire Station'],[2500,'moose-creek','Moose Creek','60 Sabourin Street','Moose Creek Fire Station'],
]);
const southStormont=add('South Stormont','Stormont, Dundas and Glengarry','https://www.southstormont.ca/fire-emergency-services/','sdg','South Stormont Fire and Rescue',[
  [2496,1,'Long Sault','50 Mille Roches Road'],[2503,2,'Ingleside','10 45th Parallel Drive'],[2504,3,'Newington','3931 County Road 12'],[2505,4,'St. Andrews West','5205 Highway 138'],
]);
southStormont.stations[1].source='https://www.southstormont.ca/news/posts/farran-drive-road-closure/';
southStormont.reviewNote='The older municipal department page still shows 1 Maple Avenue for Ingleside. The new hall at 10 45th Parallel Drive is confirmed by the municipal road-closure address, municipal grand-opening posts and July/August 2026 opening coverage. Exclude the Maple Avenue hall.';
add('North Dundas','Stormont, Dundas and Glengarry','https://www.northdundas.com/local-government-bylaws/staff-listing','sdg','North Dundas Fire Service',[
  [2518,1,'Morewood','21 Russell Street'],[2519,'2A','Hallville','1650 County Road 1'],[2516,'2B','South Mountain','2947 Lough Road'],[2515,3,'Winchester','547 St. Lawrence Street'],[2501,4,'Chesterville','1 Industrial Drive'],
]);
add('South Dundas','Stormont, Dundas and Glengarry','https://www.southdundas.com/residential-services/fire-emergency-services','sdg','South Dundas Fire and Emergency Services',[
  [2512,'iroquois','Iroquois','1 Dundas Street','Iroquois Fire Station'],[2514,'morrisburg','Morrisburg','6 Fifth Street West','Morrisburg Fire Station'],[2513,'williamsburg','Williamsburg','4334 Villa Drive','Williamsburg Fire Station'],
]);
const northGlengarry=add('North Glengarry','Stormont, Dundas and Glengarry','https://www.northglengarry.ca/residents/emergency-protective-services/fire-department/','sdg','North Glengarry Fire Department',[
  [2506,1,'Alexandria','188 Kenyon Street West'],[2517,2,'Apple Hill','18494 Hughie Munro Street'],[null,3,'Maxville','12 Maxville Catherine Street West'],
]);
northGlengarry.stations[2].geocodeQuery='12 Catherine Street West, Maxville, Ontario';
const southGlengarry=add('South Glengarry','Stormont, Dundas and Glengarry','https://www.southglengarry.com/municipal-services/emergency-and-protective-services/','sdg','South Glengarry Fire Services',[
  [null,1,'Glen Walter','6650 Bray Street'],[2507,2,'Martintown','4850 County Road 20'],[2508,3,'Williamstown','19686 William Street'],[2498,4,'Lancaster','221 Military Road'],[null,5,'North Lancaster','21136 Concession 5 Road'],
]);
southGlengarry.stations[0].geocodeQuery='6650 Bray Street, Glen Walter, Ontario';
southGlengarry.stations[4].geocodeQuery='21136 Concession Road 5, South Glengarry, Ontario';
add('Cornwall','Stormont, Dundas and Glengarry','https://www.cornwall.ca/en/public-safety-transportation/fire-services/stations-and-tours/',null,'Cornwall Fire Services',[
  [null,1,'Cornwall','705 Tollgate Road West'],[null,2,'Cornwall','1351 Second Street East'],[null,3,'Cornwall','10 Fourth Street West'],
]);
add('Centre Wellington','Wellington','https://www.centrewellington.ca/living-here/centre-wellington-fire-rescue/about-centre-wellington-fire-rescue/',null,'Centre Wellington Fire Rescue',[
  [null,40,'Fergus','250 Queen Street West'],[null,60,'Elora','72 Wellington Road 7'],
]);
add('Erin','Wellington','https://www.erin.ca/living-here/emergency-services/fire-and-emergency-services',null,'Erin Fire and Emergency Services',[
  [null,10,'Erin','2 Erinville Drive'],[null,50,'Hillsburgh','2 Station Street'],
]);
add('Guelph/Eramosa','Wellington','https://www.get.on.ca/living-here/fire-department',null,'Guelph/Eramosa Fire Department',[
  [null,'rockwood','Rockwood','5141 Wellington Road 27','Rockwood Fire Station'],
]);
add('Mapleton','Wellington','https://www.mapleton.ca/services-and-resources/emergency-services/fire-departments/',null,'Mapleton Fire Rescue',[
  [null,'drayton','Drayton','12 Main Street West','Drayton Fire Station'],[null,'moorefield','Moorefield','5 Hilwood Drive','Moorefield Fire Station'],
]);
add('Minto','Wellington','https://www.town.minto.on.ca/residents/fire-and-emergency-services/minto-fire',null,'Minto Fire Department',[
  [null,10,'Palmerston','845 King Street'],[null,11,'Harriston','87 Elora Street South'],[null,14,'Clifford','19 Allan Street East'],
]);
add('Puslinch','Wellington','https://puslinch.ca/directory/puslinch-fire-and-rescue-services/',null,'Puslinch Fire and Rescue Services',[
  [null,'aberfoyle','Aberfoyle','7404 Wellington Road 34','Puslinch Fire Station'],
]);
add('Wellington North','Wellington','https://www.wellington-north.com/contact-us',null,'Wellington North Fire Service',[
  [null,90,'Arthur','103 Smith Street'],[null,120,'Mount Forest','381 Main Street North'],
]);
add('Shelburne','Dufferin','https://www.shelburne.ca/living-here/emergency-services/','dufferin','Shelburne and District Fire Department',[
  [1,'main','Shelburne',"114 O'Flynn Street",'Shelburne and District Fire Station'],
]);
add('Grand Valley','Dufferin','https://www.townofgrandvalley.ca/living-here/emergency-services/grand-valley-and-district-fire-department/',null,'Grand Valley and District Fire Department',[
  [null,'main','Grand Valley','2 Watson Road','Grand Valley and District Fire Station'],
]);
add('Mulmur','Dufferin','https://mulmur.ca/live/fire',null,'Mulmur-Melancthon Fire Department',[
  [null,'honeywood','Honeywood','706116 County Road 21','Mulmur-Melancthon Fire Station'],
]);
add('Mono','Dufferin','https://mulmur.ca/live/fire','dufferin','Rosemont District Fire Department',[
  [5,'rosemont','Rosemont','955716 7th Line East','Rosemont District Fire Station'],
]).reviewNote='Rosemont is physically in Mono. Other departments serving Mono have halls elsewhere and are not duplicated in this physical station list.';
add('Arnprior','Renfrew','https://www.arnprior.ca/contacts-directory/','renfrew','Arnprior Fire Department',[
  [31,'main','Arnprior','67 Meehan Street','Arnprior Fire Station'],
]);
add('Pembroke','Renfrew','https://www.pembroke.ca/living-here/emergencies/fire-services/','renfrew','Pembroke Fire Department',[
  [4,'main','Pembroke','200 International Drive','Pembroke Fire Station'],
]);
add('Deep River','Renfrew','https://www.deepriver.ca/departments/fire-departmen','renfrew','Deep River Fire Department',[
  [3,'main','Deep River','100 Deep River Road','Deep River Fire Station'],
]);
add('Renfrew','Renfrew','https://www.renfrew.ca/en/resident-services/fire-services-by-law-enforcement/fire-departement-safety','renfrew','Renfrew Fire Department',[
  [20,'main','Renfrew','152 Plaunt Street South','Renfrew Fire Station'],
]);
add('Petawawa','Renfrew','https://petawawa.ca/living-here/fire-emergency-services/','renfrew','Petawawa Fire Department',[
  [30,1,'Petawawa','23 Schwanz Road'],[29,2,'Petawawa','1111 Victoria Street'],
]);
add('McNab/Braeside','Renfrew','https://mcnabbraeside.publicweb.ca/municipal-services/fire-services/','renfrew','McNab/Braeside Fire Department',[
  [27,1,'Glasgow Station','2494 Russett Drive'],[32,2,'White Lake','142 Burnstown Road'],[28,3,'Braeside','912 Centre Street'],
]);
add('Greater Madawaska','Renfrew','https://greatermadawaska.civicweb.net/document/86411/Regular%20Council%20-%2020%20Jun%202024.pdf?handle=E256D14698164C618F37D7E109DBF7BC','renfrew','Greater Madawaska Fire Department',[
  [19,1,'Calabogie','12470A Lanark Road'],[34,2,'Griffith','25991C Highway 41'],
]);
add('Horton','Renfrew','https://www.hortontownship.ca/userfiles/file/cs/1684249986_415321810.pdf','renfrew','Horton Fire Department',[
  [25,'main','Horton','2253 Johnston Road','Horton Fire Station'],
]);
add('Laurentian Hills','Renfrew','https://www.laurentianhills.ca/town-services/emergency-services/','renfrew','Laurentian Hills Fire Department',[
  [6,'chalk-river','Chalk River','31061 Highway 17','Chalk River Fire Station'],[21,'point-alexander','Point Alexander','34479 Highway 17','Point Alexander Fire Station'],
]);
add('Whitewater Region','Renfrew','https://www.whitewaterregion.ca/download.php?dl=YToyOntzOjI6ImlkIjtzOjM6IjE0MCI7czozOiJrZXkiO2k6NDt9','renfrew','Whitewater Region Fire Department',[
  [37,'haley','Haley Station','17 Firehall Lane','Haley Fire Station'],[18,'cobden','Cobden','44 Gould Street','Cobden Fire Station'],[24,'foresters-falls','Foresters Falls','2038 Foresters Falls Road','Foresters Falls Fire Station'],[16,'beachburg','Beachburg','17 Hannah Street','Beachburg Fire Station'],[17,'westmeath','Westmeath','127 Synton Street','Westmeath Fire Station'],
]);

// Locality is a display label; searches for rural addresses use the physical
// municipality to avoid matches in similarly named Ontario communities.
for(const group of groups)for(const record of group.stations)if(!record.point&&!record.geocodeQuery)record.geocodeQuery=`${record.address}, ${group.city}, Ontario`;
const replaced=new Set(groups.map(x=>`${x.area}|${x.city}`));
// These three lists contain six stations, with three coordinates unresolved.
// Preserve their research separately until every pin has been reviewed.
const pendingCities=new Set(['Mapleton','Minto','Grand Valley']);
const pending=groups.filter(group=>pendingCities.has(group.city));
const ready=groups.filter(group=>!pendingCities.has(group.city));
fs.writeFileSync('data/station-expansion-wave2-pending.json',JSON.stringify(pending,null,2)+'\n');
fs.writeFileSync('data/station-expansion-wave2-summary.json',JSON.stringify(ready.map(({city,area,source,stations,reviewNote})=>({city,area,stations:stations.length,source,...(reviewNote?{reviewNote}:{})})),null,2)+'\n');
const previous=read('station-expansion-reviewed.json').filter(x=>!replaced.has(`${x.area}|${x.city}`));
fs.writeFileSync('data/station-expansion-reviewed.json',JSON.stringify([...previous,...ready],null,2)+'\n');
const reviews=read('coverage-reviewed.json').filter(x=>!replaced.has(`${x.area}|${x.city}`));
reviews.push(...ready.map(({city,area,areaLabel,source,reviewedOn,stations})=>({city,area,areaLabel,expectedStations:stations.length,source,reviewedOn})));
fs.writeFileSync('data/coverage-reviewed.json',JSON.stringify(reviews,null,2)+'\n');
const accepted=read('station-expansion-geocodes.json');
const missing=ready.flatMap(group=>group.stations.filter(record=>!record.point&&(!accepted[stationKey(group.city,record.number)]?.accepted||accepted[stationKey(group.city,record.number)].address!==record.address)).map(record=>stationKey(group.city,record.number)));
console.log(JSON.stringify({stations:ready.reduce((n,x)=>n+x.stations.length,0),municipalities:ready.length,pendingMunicipalities:pending.length,pinsNeedingReview:missing},null,2));
