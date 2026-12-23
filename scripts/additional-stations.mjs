import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reviewedStationExpansion } from './reviewed-station-expansion.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'data', name), 'utf8'));
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const titleCase = value => value.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase());

export function additionalStations({ requireGeocodes = true } = {}) {
  const result = [];
  const corrections = read('station-corrections.json');
  const geocodes = fs.existsSync(path.join(root, 'data/station-correction-geocodes.json')) ? read('station-correction-geocodes.json') : {};
  for (const spec of read('station-imports.json')) {
    const data = read(`station-sources/${spec.file}`);
    if (data.features.length !== spec.expectedFeatures) throw new Error(`Review source count: ${spec.key}`);
    for (const feature of data.features) {
      const p = feature.properties;
      let city, area, number, name, address, locality;
      switch (spec.key) {
        case 'kitchener':
          if (p.CATEGORY !== 'FIRE STATION' || p.STATUS !== 'ACTIVE' || !['KITCHENER','WATERLOO'].includes(p.SUBCATEGORY)) continue;
          city = titleCase(p.SUBCATEGORY); area = 'Waterloo'; number = p.LANDMARK.match(/#(\d+)/)?.[1];
          address = titleCase(`${p.CIVIC_NO} ${p.STREET}`); break;
        case 'cambridge':
          if (!/^FIRE STATION \d+$/.test(p.ADDRESS_POINT_NAME)) continue;
          city = 'Cambridge'; area = 'Waterloo'; number = p.ADDRESS_POINT_NAME.match(/\d+$/)[0];
          address = titleCase(`${p.HOUSE_NUMBER} ${p.STREET_NAME}`); break;
        case 'london':
          if (p.TypeDescription !== 'Fire Services' || !/Fire Station #\d+/.test(p.ShortName)) continue;
          city = 'London'; area = 'Middlesex'; number = p.ShortName.match(/\d+/)[0]; address = p.Address; break;
        case 'kingston':
          if (!/^KFR FIRE STATION \d+$/.test(p.POI_NAME)) continue;
          city = 'Kingston'; area = 'Frontenac'; number = p.POI_NAME.match(/\d+$/)[0]; address = titleCase(p.ADDRESS); break;
        case 'quinte-west':
          city = 'Quinte West'; area = 'Hastings'; number = p.STATION.match(/\d+/)[0]; address = titleCase(p.Address); break;
        case 'norfolk': {
          const numbers = {'Simcoe':1,'Port Dover':2,'Waterford':3,'Teeterville':4,'Delhi':5,'Courtland':6,'Langton':7,'Fairground':8,'Port Rowan':9,'St. Williams':10,'Vittoria':11};
          locality = p.Name.replace(' Fire Hall',''); number = String(numbers[locality] ?? '');
          city = 'Norfolk County'; area = 'Norfolk'; address = p.Address;
          name = `Station ${number} — ${locality}`; break;
        }
        case 'welland':
          city = 'Welland'; area = 'Niagara'; number = p.Name.match(/\d+/)[0]; address = p.Address; break;
        case 'thunder-bay':
          if (!/^STATION \d+$/.test(p.NAME)) continue;
          city = 'Thunder Bay'; area = 'Thunder Bay'; number = p.NAME.match(/\d+/)[0]; address = titleCase(p.Address); break;
        default: throw new Error(`Unknown station adapter: ${spec.key}`);
      }
      if (!number || !address) throw new Error(`Missing station fields: ${spec.key} ${JSON.stringify(p)}`);
      const station = {
        id: `${slug(city)}-${number}`, city, area, stationNumber: number,
        name: name ?? `Station ${number}`, address, locality: locality ?? city,
        type: 'Municipal fire station', coordinates: feature.geometry.coordinates.slice(0,2),
        source: spec.url, operator: city, physicalMunicipality: city,
        coordinatePrecision: 'mapped',
      };
      const correction = corrections[station.id];
      if (correction) {
        Object.assign(station, { address: correction.address, source: correction.source });
        if (correction.geocode) {
          const point = geocodes[station.id];
          if (requireGeocodes && (!point?.accepted || point.address !== correction.address)) throw new Error(`Review corrected pin: ${station.id}`);
          if (point?.accepted) Object.assign(station, { coordinates: [point.result.lng, point.result.lat], coordinatePrecision: 'address' });
        }
      }
      result.push(station);
    }
  }
  const kawartha = read('kawartha-lakes-source.geojson');
  if (kawartha.features.length !== 19) throw new Error('Review Kawartha Lakes station count');
  for (const {geometry,properties:p} of kawartha.features) {
    result.push({
      id:`kawartha-lakes-${p.number}`,city:'Kawartha Lakes',area:'Kawartha Lakes',
      stationNumber:p.number,name:`Station ${p.number} — ${p.locality}`,address:p.address,
      locality:p.locality,type:'Municipal fire station',coordinates:geometry.coordinates,
      source:p.source,operator:'City of Kawartha Lakes',physicalMunicipality:'Kawartha Lakes',
      coordinatePrecision:p.coordinatePrecision,
      ...(p.coordinatePrecision==='approximate'?{locationApproximate:true}:{}),
    });
  }
  return [...result,...reviewedStationExpansion()];
}
