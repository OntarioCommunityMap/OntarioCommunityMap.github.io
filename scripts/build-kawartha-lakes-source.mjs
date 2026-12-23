import fs from 'node:fs';
const read = name => JSON.parse(fs.readFileSync(`data/${name}`,'utf8'));
const addresses = read('kawartha-lakes-addresses.json');
const gis = read('station-sources/d3803e626ba2493ebd01b8b7aece516d-0.geojson');
const osm = read('kawartha-lakes-osm-geocode-candidates.json');
const finalMatches = read('kawartha-lakes-final-geocode-candidates.json');
const features = addresses.map(station=>{
  const old = gis.features.find(f=>f.properties.Station.match(/Station (\d+)\b/)?.[1]===station.number);
  let coordinates = old?.geometry.coordinates.slice(0,2);
  let coordinateSource = 'https://services3.arcgis.com/RQBDTPtsbT0jebs7/arcgis/rest/services/Fire_Stations/FeatureServer/0';
  let coordinatePrecision = station.number==='14'?'approximate':'address';
  let geocodeName = old?.properties.Match_addr;
  // Reviewed exact address/venue matches. Never accept street centroids or the
  // geocoder's first suggestion without checking its returned street/community.
  if (['4','21','22'].includes(station.number)) {
    const point = osm.find(x=>x.number===station.number)?.candidates[0];
    const expected = {'4':/^2571, Highway 7, Reaboro$/,'21':/^552, Eldon Road, Little Britain$/,'22':/^Kawartha Lakes Fire Station 22 \(Fenelon Falls\), 9, John Street$/}[station.number];
    if (!point || point.province!=='Ontario' || !expected.test(point.name)) throw new Error(`Review Kawartha ${station.number} geocode`);
    coordinates = [point.lng,point.lat]; geocodeName=point.name;
    coordinateSource='https://geolocator.api.geo.ca/ (OpenStreetMap source)';
  }
  if (station.number==='2') {
    const point=finalMatches[0].candidates[0];
    if(point.name!=='14 Mary Street East, City Of Kawartha Lakes, Ontario')throw new Error('Review Omemee pin');
    coordinates=[point.lng,point.lat];geocodeName=point.name;coordinateSource='https://geolocator.api.geo.ca/';
  }
  if (!coordinates) throw new Error(`Missing Kawartha coordinate: ${station.number}`);
  return {type:'Feature',geometry:{type:'Point',coordinates},properties:{...station,source:'https://www.kawarthalakes.ca/community-emergency-services/fire-services/fire-stations/',coordinateSource,coordinatePrecision,geocodeName,
    ...(station.number==='14'?{coordinateNote:'Published address is 114 Argyle Street; the municipal GIS address point uses 115 Argyle Street. Pin is approximate. Directions use the published address.'}:{})}};
});
if(features.length!==19)throw new Error('Review current Kawartha station count');
fs.writeFileSync('data/kawartha-lakes-source.geojson',JSON.stringify({type:'FeatureCollection',features},null,2)+'\n');
console.log('Built 19 current Kawartha Lakes station points; excluded old stations 10/11 and the EVT facility.');
