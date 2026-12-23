import stationData from '../data/stations.json';
import libraryData from '../data/libraries.json';
import driveTestData from '../data/drivetest.json';
import serviceOntarioData from '../data/serviceontario.json';
import coverageData from '../data/coverage.json';
import reviewedData from '../../data/coverage-reviewed.json';
import type { Area, AreaFilter, City, CityFilter, CoverageEntry, DriveTestCentre, Library, Place, PlaceCategory, ServiceOntarioLocation, Station } from '../types';

export const stations = stationData as Station[];
export const libraries = libraryData as Library[];
export const driveTestCentres = driveTestData as DriveTestCentre[];
export const serviceOntarioLocations = serviceOntarioData as ServiceOntarioLocation[];
export const places: Place[] = [...stations, ...libraries, ...driveTestCentres, ...serviceOntarioLocations];
export const coverage = coverageData as CoverageEntry[];
const reviewed = reviewedData as { city: City; area: Area; areaLabel: string }[];

export const areas: Area[] = [...new Set(reviewed.map(({ area }) => area)), 'Other Ontario'];
export const areaLabels: Record<Area, string> = { ...Object.fromEntries(reviewed.map(({ area, areaLabel }) => [area, areaLabel])), 'Other Ontario': 'Other Ontario communities' };
export const listedMunicipalityCount = coverage.filter(({ status }) => status === 'stations_listed').length;

export function placesInCategory(category: PlaceCategory): Place[] {
  return category === 'all' ? places : places.filter((place) => place.kind === category);
}

export function countByArea(category: PlaceCategory, area: Area): number {
  return placesInCategory(category).filter((place) => place.area === area).length;
}

export function municipalitiesInArea(category: PlaceCategory, area: AreaFilter): City[] {
  return [...new Set(placesInCategory(category).filter((place) => area === 'all' || place.area === area).map(({ city }) => city))].sort((a, b) => a.localeCompare(b, 'en-CA'));
}

export function countByCity(category: PlaceCategory, area: AreaFilter, city: City): number {
  return placesInCategory(category).filter((place) => (area === 'all' || place.area === area) && place.city === city).length;
}

export function filterPlaces(category: PlaceCategory, area: AreaFilter, city: CityFilter, query: string): Place[] {
  const terms = query.trim().toLocaleLowerCase('en-CA').split(/\s+/).filter(Boolean);
  return placesInCategory(category).filter((place) => {
    if (area !== 'all' && place.area !== area) return false;
    if (city !== 'all' && place.city !== city) return false;
    const searchable = [place.name, place.address, place.locality, place.city, place.area,
      place.kind === 'library' ? place.system : place.kind === 'fire_station' ? `${place.stationNumber} ${place.type}` : place.siteType.replace('_', ' ')]
      .join(' ').toLocaleLowerCase('en-CA');
    return terms.every((term) => searchable.includes(term));
  }).sort((a, b) => areas.indexOf(a.area) - areas.indexOf(b.area)
    || a.city.localeCompare(b.city, 'en-CA')
    || a.kind.localeCompare(b.kind)
    || a.name.localeCompare(b.name, 'en-CA', { numeric: true }));
}

export function directionsUrl(place: Place): string {
  if (place.coordinatePrecision !== 'mapped') {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.address}, ${place.locality}, Ontario`)}`;
  }
  const [longitude, latitude] = place.coordinates;
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

export function asGeoJSON(items: Place[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: items.map((place) => ({
      type: 'Feature',
      id: place.id,
      geometry: { type: 'Point', coordinates: place.coordinates },
      properties: { id: place.id, kind: place.kind, city: place.city, area: place.area, name: place.name },
    })),
  };
}
