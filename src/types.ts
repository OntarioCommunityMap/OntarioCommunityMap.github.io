export type Area = string;
export type AreaFilter = Area | 'all';
export type City = string;
export type CityFilter = City | 'all';
export type PlaceCategory = 'all' | 'fire_station' | 'library' | 'drive_test' | 'service_ontario';

export interface CoverageEntry {
  officialName: string;
  municipality: string;
  geographicArea: string;
  tier: 'Lower Tier' | 'Single Tier';
  status: 'stations_listed' | 'not_reviewed';
  stationCount: number;
  source?: string;
  reviewedOn?: string;
}

export interface Station {
  id: string;
  kind: 'fire_station';
  city: City;
  area: Area;
  stationNumber: string;
  name: string;
  address: string;
  locality: string;
  type: string;
  coordinates: [number, number];
  source: string;
  region: string;
  reviewedOn: string;
  coordinatePrecision: 'mapped' | 'address' | 'approximate';
  locationApproximate?: boolean;
  operator?: string;
  physicalMunicipality?: City;
  coordinateSource?: string;
}

export interface Library {
  id: string;
  kind: 'library';
  city: City;
  area: Area;
  system: string;
  name: string;
  address: string;
  locality: string;
  coordinates: [number, number];
  website: string;
  source: string;
  reviewedOn: string;
  coordinatePrecision: 'mapped' | 'address' | 'approximate';
}

export interface DriveTestCentre {
  id: string;
  kind: 'drive_test';
  city: City;
  area: Area;
  name: string;
  address: string;
  locality: string;
  coordinates: [number, number];
  website: string;
  source: string;
  reviewedOn: string;
  coordinatePrecision: 'address';
  siteType: 'full_time' | 'travel_point';
}

export interface ServiceOntarioLocation {
  id: string;
  kind: 'service_ontario';
  city: City;
  area: Area;
  name: string;
  address: string;
  locality: string;
  coordinates: [number, number];
  website: string;
  source: string;
  reviewedOn: string;
  coordinatePrecision: 'mapped';
  siteType: 'office' | 'mobile';
}

export type Place = Station | Library | DriveTestCentre | ServiceOntarioLocation;
