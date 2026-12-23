import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,'data',file),'utf8'));
export const stationKey=(city,number)=>`${city.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}-${number}`;

export function reviewedStationExpansion() {
  const groups=read('station-expansion-reviewed.json');
  const reviews=read('coverage-reviewed.json');
  const geocodes=read('station-expansion-geocodes.json');
  const sources=new Map();
  const stations=[];
  for(const group of groups) {
    const review=reviews.find(x=>x.city===group.city&&x.area===group.area);
    if(!review||review.expectedStations!==group.stations.length||review.reviewedOn!==group.reviewedOn||review.source!==group.source)throw new Error(`Review manifest mismatch: ${group.city}`);
    for(const record of group.stations) {
      const id=stationKey(group.city,record.number);
      let coordinates,coordinatePrecision,coordinateSource;
      if(record.point) {
        const {file,id:featureId,expectedProperties}=record.point;
        if(!sources.has(file))sources.set(file,read(`station-sources/${file}`));
        const matches=sources.get(file).features.filter(f=>String(f.id??f.properties.OBJECTID)===String(featureId));
        if(matches.length!==1)throw new Error(`Missing or duplicate source point: ${id}`);
        const feature=matches[0];
        const geometry=feature.geometry;
        if(geometry?.type!=='Point'&&!(geometry?.type==='MultiPoint'&&geometry.coordinates.length===1))throw new Error(`Ambiguous station geometry: ${id}`);
        if(!expectedProperties||!Object.keys(expectedProperties).length||Object.entries(expectedProperties).some(([key,value])=>feature.properties[key]!==value))throw new Error(`Source fields changed; review ${id}`);
        coordinates=(geometry.type==='Point'?geometry.coordinates:geometry.coordinates[0]).slice(0,2);
        coordinatePrecision=record.coordinatePrecision??'mapped';
        coordinateSource=record.coordinateSource??group.coordinateSource;
      } else {
        const accepted=geocodes[id];
        if(!accepted?.accepted||accepted.address!==record.address||accepted.result.province!=='Ontario')throw new Error(`Review address pin: ${id}`);
        coordinates=[accepted.result.lng,accepted.result.lat];
        coordinatePrecision=accepted.coordinatePrecision??'address';
        coordinateSource=accepted.source??(accepted.result.key==='nominatim'?'https://geolocator.api.geo.ca/ (OpenStreetMap source)':'https://geolocator.api.geo.ca/');
      }
      stations.push({id,city:group.city,area:group.area,stationNumber:record.number,
        name:record.name??`Station ${record.number}${record.locality&&record.locality!==group.city?` — ${record.locality}`:''}`,
        address:record.address,locality:record.locality??group.city,type:'Municipal fire station',coordinates,
        source:record.source??group.source,operator:record.operator??group.operator,physicalMunicipality:group.city,
        coordinateSource,coordinatePrecision,
        ...(coordinatePrecision==='approximate'?{locationApproximate:true}:{}),
      });
    }
  }
  return stations;
}
