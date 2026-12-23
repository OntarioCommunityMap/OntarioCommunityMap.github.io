import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { additionalStations } from './additional-stations.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readGeoJSON = (name) => JSON.parse(fs.readFileSync(path.join(root, 'data', name), 'utf8'));
const readJSON = (name) => JSON.parse(fs.readFileSync(path.join(root, 'data', name), 'utf8'));
const toronto = readGeoJSON('toronto-source.geojson');
const hamilton = readGeoJSON('hamilton-source.geojson');
const mississauga = readGeoJSON('mississauga-source.geojson');
const brampton = readGeoJSON('brampton-source.geojson');
const caledon = readGeoJSON('caledon-source.geojson');
const caledonAdditions = readJSON('caledon-additions.json');
const durham = readGeoJSON('durham-source.geojson');
const halton = readGeoJSON('halton-source.geojson');
const haltonAddresses = readJSON('halton-addresses.json');
const markham = readGeoJSON('markham-source.geojson');
const richmondHill = readGeoJSON('richmond-hill-source.geojson');
const richmondHillAddresses = readJSON('richmond-hill-addresses.json');
const ottawa = readGeoJSON('ottawa-protective-source.geojson');
const niagaraFalls = readGeoJSON('niagara-falls-source.geojson');
const reviewed = readJSON('coverage-reviewed.json');

const citySources = {
  Toronto: 'https://open.toronto.ca/dataset/fire-station-locations/',
  Hamilton: 'https://open.hamilton.ca/datasets/5539414e2d00415db3a4f6e896fecf18_5/explore',
  Mississauga: 'https://services6.arcgis.com/hM5ymMLbxIyWTjn2/arcgis/rest/services/CITY_POI/FeatureServer/0',
  Brampton: 'https://services3.arcgis.com/rl7ACuZkiFsmDA2g/arcgis/rest/services/BFES_Fire_Stations/FeatureServer/0',
  Caledon: 'https://www.caledon.ca/en/town-services/stations.aspx',
};

const hamiltonAddressOverrides = {
  1: '35–43 John St. North',
  11: '24 Ray St. South',
  14: '595 Chapel Hill Rd.',
  17: '363 Isaac Brock Dr.',
  19: '3303 Homestead Dr.',
  20: '661 Garner Rd. East',
  21: '365 Wilson St.',
  23: 'Memorial Square',
};

function pointFromGeometry(geometry) {
  if (geometry.type === 'Point') return geometry.coordinates.slice(0, 2);
  if (geometry.type === 'MultiPoint' && geometry.coordinates.length === 1) return geometry.coordinates[0].slice(0, 2);
  throw new Error(`Unsupported station geometry: ${geometry.type}`);
}

function formatBramptonAddress(value) {
  return value.trim().toLocaleLowerCase('en-CA').replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

const torontoStations = toronto.features
  .filter(({ properties }) => properties.TYPE_DESC === 'Fire Station')
  .map(({ geometry, properties }) => ({
    id: `toronto-${properties.STATION}`,
    city: 'Toronto',
    area: 'Toronto',
    stationNumber: String(properties.STATION),
    name: `Station ${properties.STATION}`,
    address: properties.ADDRESS.trim(),
    locality: properties.MUNICIPALITY_NAME.trim() === 'former Toronto' ? 'Toronto' : properties.MUNICIPALITY_NAME.trim(),
    type: 'Municipal fire station',
    coordinates: pointFromGeometry(geometry),
    source: citySources.Toronto,
  }));

const responseTypes = new Set(['Full-Time', 'Volunteer', 'Composite']);
const hamiltonStations = hamilton.features
  .filter(({ properties }) => responseTypes.has(properties.TYPE))
  .map(({ geometry, properties }) => ({
    id: `hamilton-${properties.STATION_NO}`,
    city: 'Hamilton',
    area: 'Hamilton',
    stationNumber: String(properties.STATION_NO),
    name: `Station ${properties.STATION_NO}`,
    address: hamiltonAddressOverrides[properties.STATION_NO] ?? properties.ADDRESS.trim(),
    locality: properties.COMMUNITY.trim(),
    type: properties.TYPE === 'Composite' ? 'Full-time and volunteer' : properties.TYPE === 'Full-Time' ? 'Full-time' : 'Volunteer',
    coordinates: pointFromGeometry(geometry),
    source: citySources.Hamilton,
  }));

const mississaugaStations = mississauga.features
  .filter(({ properties }) => properties.LANDMARKTYPE === 'FIREST' && !/Morden Centre|#124\b/i.test(properties.LANDMARKNAME))
  .map(({ geometry, properties }) => {
    const number = properties.LANDMARKNAME.match(/\b(1\d{2})\b/)?.[1];
    if (!number) throw new Error(`Mississauga station number missing: ${properties.LANDMARKNAME}`);
    const address = [properties.STNO, properties.STNAME, properties.SUFFIX, properties.POSTDIR].map((part) => String(part ?? '').trim()).filter(Boolean).join(' ');
    return {
      id: `mississauga-${number}`,
      city: 'Mississauga',
      area: 'Peel',
      stationNumber: number,
      name: `Station ${number}`,
      address,
      locality: 'Mississauga',
      type: 'Municipal fire station',
      coordinates: pointFromGeometry(geometry),
      source: citySources.Mississauga,
    };
  });

const bramptonStations = brampton.features.map(({ geometry, properties }) => {
  const number = String(properties.FIRE_STATION_NUMBER);
  return {
    id: `brampton-${number}`,
    city: 'Brampton',
    area: 'Peel',
    stationNumber: number,
    name: `Station ${number}`,
    address: number === '212' ? '8220 Mississauga Rd' : formatBramptonAddress(properties.FIRE_STN_ADDRESS),
    locality: 'Brampton',
    type: 'Municipal fire station',
    coordinates: pointFromGeometry(geometry),
    source: citySources.Brampton,
  };
});

const caledonLocalities = { '301': 'Alton', '303': 'Caledon East', '304': 'Terra Cotta', '305': 'Inglewood', '306': 'Palgrave', '307': 'Caledon', '308': 'Mono Mills', '309': 'Caledon Village' };
const caledonStations = caledon.features.map(({ geometry, properties }) => {
  const number = properties.LM_NAME.match(/\b(3\d{2})\b/)?.[1];
  if (!number) throw new Error(`Caledon station number missing: ${properties.LM_NAME}`);
  return {
    id: `caledon-${number}`,
    city: 'Caledon',
    area: 'Peel',
    stationNumber: number,
    name: `Station ${number}`,
    address: properties.STR_ADDR.trim(),
    locality: caledonLocalities[number] ?? 'Caledon',
    type: 'Municipal fire station',
    coordinates: pointFromGeometry(geometry),
    source: citySources.Caledon,
  };
}).concat(caledonAdditions.map(({ number, address, locality, coordinates, locationApproximate }) => ({
  id: `caledon-${number}`,
  city: 'Caledon',
  area: 'Peel',
  stationNumber: number,
  name: `Station ${number}`,
  address,
  locality,
  type: 'Municipal fire station',
  coordinates,
  source: citySources.Caledon,
  ...(locationApproximate ? { locationApproximate } : {}),
})));

const durhamStations = durham.features.map(({ geometry, properties }) => ({
  id: `${properties.city.toLowerCase()}-${properties.number}`,
  city: properties.city,
  area: 'Durham',
  stationNumber: properties.number,
  name: `Station ${properties.number}`,
  address: properties.address,
  locality: properties.locality,
  type: 'Municipal fire station',
  coordinates: pointFromGeometry(geometry),
  source: properties.source,
}));

const haltonStations = halton.features.map(({ geometry, properties }) => ({
  id: `${properties.city.toLowerCase().replaceAll(' ', '-')}-${properties.number}`,
  city: properties.city,
  area: 'Halton',
  stationNumber: properties.number,
  name: `Station ${properties.number}`,
  address: properties.address,
  locality: properties.locality,
  type: 'Municipal fire station',
  coordinates: pointFromGeometry(geometry),
  source: properties.source,
}));

const markhamStations = markham.features
  .filter(({ properties }) => properties.TYPE === 'Fire Station')
  .map(({ geometry, properties }) => {
    const number = String(properties.LABEL);
    if (!/^\d+$/.test(number) || !properties.NAME_CAP.includes(number)) throw new Error(`Invalid Markham station: ${properties.NAME}`);
    return {
      id: `markham-${number}`,
      city: 'Markham',
      area: 'York',
      stationNumber: number,
      name: `Station ${number}`,
      address: formatBramptonAddress(properties.ADDRESS),
      locality: 'Markham',
      type: 'Municipal fire station',
      coordinates: pointFromGeometry(geometry),
      source: 'https://data-markham.opendata.arcgis.com/datasets/markham::fire-stations',
    };
  });

const richmondHillStations = richmondHill.features.map(({ geometry, properties }) => ({
  id: `richmond-hill-${properties.number}`,
  city: 'Richmond Hill',
  area: 'York',
  stationNumber: properties.number,
  name: `Station ${properties.number}`,
  address: properties.address,
  locality: 'Richmond Hill',
  type: 'Municipal fire station',
  coordinates: pointFromGeometry(geometry),
  source: properties.source,
  coordinatePrecision: 'address',
}));
for (const feature of richmondHill.features) {
  const { properties } = feature;
  const listed = richmondHillAddresses.find(({ number }) => number === properties.number);
  if (!listed || listed.address !== properties.address || listed.source !== properties.source || !properties.geocodeName.includes('Richmond Hill')) {
    throw new Error(`Review Richmond Hill address match: ${properties.number}`);
  }
}

for (const feature of halton.features) {
  if (!feature.properties.geocodeTag.includes('INTERPOLATED_POSITION') || !feature.properties.geocodeName.includes(feature.properties.city)) {
    throw new Error(`Review Halton geocode: ${feature.properties.city} ${feature.properties.number}`);
  }
  const listed = haltonAddresses.find((item) => item.city === feature.properties.city && item.number === feature.properties.number);
  if (!listed || listed.address !== feature.properties.address || listed.source !== feature.properties.source) {
    throw new Error(`Halton address source is stale: ${feature.properties.city} ${feature.properties.number}`);
  }
}

const ottawaByNumber = new Map();
for (const { geometry, properties } of ottawa.features) {
  if (properties.BUILDING_ELEMENT_TYPE !== 'Fire Station' || properties.SUBTYPE !== 'Building') continue;
  const number = properties.BUILDING_DESC.match(/\b(?:Fire Station)\s*(\d+)\b/i)?.[1];
  if (!number) throw new Error(`Ottawa station number missing: ${properties.BUILDING_DESC}`);
  const coordinates = pointFromGeometry(geometry);
  const address = `${properties.ADDRNUM} ${properties.FULLNAME}`.trim();
  if (ottawaByNumber.has(number)) throw new Error(`Duplicate Ottawa building for station ${number}`);
  ottawaByNumber.set(number, {
    id: `ottawa-${number}`,
    city: 'Ottawa',
    area: 'Ottawa',
    stationNumber: number,
    name: `Station ${number}`,
    address,
    locality: 'Ottawa',
    type: 'Municipal fire station',
    coordinates,
    source: 'https://maps.ottawa.ca/arcgis/rest/services/City_Facilities/MapServer/3',
  });
}
const ottawaStations = [...ottawaByNumber.values()];

const niagaraFallsStations = niagaraFalls.features
  .filter(({ properties }) => /^FIRE STATION \d+$/i.test(properties.NAME))
  .map(({ geometry, properties }) => {
    const number = properties.NAME.match(/\d+$/)[0];
    return {
      id: `niagara-falls-${number}`,
      city: 'Niagara Falls',
      area: 'Niagara',
      stationNumber: number,
      name: `Station ${number}`,
      address: properties.ADDRESS.trim(),
      locality: 'Niagara Falls',
      type: 'Municipal fire station',
      coordinates: pointFromGeometry(geometry),
      source: 'https://niagaraopendata.ca/dataset/niagara-falls-fire-services',
    };
  });

for (const feature of durham.features) {
  if (feature.properties.geocodeScore < 95) {
    throw new Error(`Review low-confidence Durham coordinate: ${feature.properties.city} ${feature.properties.number}`);
  }
}

const areaOrder = new Map([...new Set(reviewed.map(({ area }) => area))].map((area, index) => [area, index]));
const reviewByKey = new Map(reviewed.map((item) => [`${item.area}|${item.city}`, item]));
const stations = [...torontoStations, ...hamiltonStations, ...mississaugaStations, ...bramptonStations, ...caledonStations, ...durhamStations, ...haltonStations, ...markhamStations, ...richmondHillStations, ...ottawaStations, ...niagaraFallsStations, ...additionalStations()]
  .sort((a, b) => areaOrder.get(a.area) - areaOrder.get(b.area) || a.city.localeCompare(b.city, 'en-CA') || a.stationNumber.localeCompare(b.stationNumber, 'en-CA', { numeric: true }))
  .map((station) => {
    const review = reviewByKey.get(`${station.area}|${station.city}`);
    if (!review || review.area !== station.area) throw new Error(`Unreviewed station municipality: ${station.id}`);
    return {
      ...station,
      kind: 'fire_station',
      region: station.area,
      reviewedOn: review.reviewedOn,
      coordinatePrecision: station.locationApproximate ? 'approximate' : station.coordinatePrecision ?? (station.area === 'Durham' || station.area === 'Halton' ? 'address' : 'mapped'),
    };
  });

if (reviewByKey.size !== reviewed.length) throw new Error('Duplicate reviewed municipality');
for (const { city, area, expectedStations } of reviewed) {
  const actual = stations.filter((station) => station.city === city && station.area === area).length;
  if (actual !== expectedStations) throw new Error(`Unexpected ${city} station count: ${actual}, expected ${expectedStations}`);
}
if (new Set(stations.map((station) => station.id)).size !== stations.length) {
  throw new Error('Duplicate station IDs');
}
for (const station of stations) {
  const [longitude, latitude] = station.coordinates;
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || longitude < -96 || longitude > -74 || latitude < 41 || latitude > 57) {
    throw new Error(`Invalid coordinates: ${station.id}`);
  }
  if (!station.address || !station.source || !station.locality) throw new Error(`Incomplete station: ${station.id}`);
}

const output = `${JSON.stringify(stations, null, 2)}\n`;
const target = path.join(root, 'src', 'data', 'stations.json');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== output) {
    throw new Error('Station data is stale. Run npm run data:build.');
  }
  console.log(`Validated ${stations.length} municipal fire stations across ${reviewed.length} municipalities.`);
} else {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, output);
  console.log(`Wrote ${stations.length} stations across ${reviewed.length} municipalities.`);
}
