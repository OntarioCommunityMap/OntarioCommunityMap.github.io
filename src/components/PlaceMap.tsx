import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { OntarioButton } from '@ongov/ontario-design-system-component-library-react';
import { asGeoJSON, directionsUrl } from '../lib/places';
import type { Place } from '../types';

interface PlaceMapProps {
  places: Place[];
  selectedPlace: Place | null;
  onSelect: (placeId: string | null) => void;
}

const token = import.meta.env.VITE_MAPBOX_TOKEN?.trim();

function fitPlaces(map: mapboxgl.Map, places: Place[], animate: boolean) {
  if (places.length === 0) return;
  if (places.length === 1) {
    map.flyTo({ center: places[0].coordinates, zoom: 13.5, essential: true, duration: animate ? 700 : 0 });
    return;
  }
  const bounds = new mapboxgl.LngLatBounds();
  places.forEach((place) => bounds.extend(place.coordinates));
  map.fitBounds(bounds, {
    padding: { top: 78, bottom: 80, left: 76, right: 76 },
    maxZoom: 12.5,
    duration: animate ? 700 : 0,
    essential: true,
  });
}

export default function PlaceMap({ places, selectedPlace, onSelect }: PlaceMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const placesRef = useRef(places);
  const onSelectRef = useRef(onSelect);
  const [loaded, setLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  placesRef.current = places;
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!token || !containerRef.current) return;
    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [-79.63, 43.69],
      zoom: 8.2,
      attributionControl: true,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: false },
      trackUserLocation: false,
      showUserHeading: false,
    }), 'top-right');

    map.on('error', () => {
      if (!map.isStyleLoaded()) setMapError(true);
    });

    map.on('load', () => {
      map.addSource('places', {
        type: 'geojson',
        data: asGeoJSON(placesRef.current),
        cluster: true,
        clusterMaxZoom: 12,
        clusterRadius: 52,
      });

      map.addLayer({
        id: 'place-clusters',
        type: 'circle',
        source: 'places',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': '#0066CC',
          'circle-radius': ['step', ['get', 'point_count'], 20, 15, 25, 45, 30],
          'circle-stroke-width': 3,
          'circle-stroke-color': '#FFFFFF',
        },
      });
      map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'places',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
          'text-size': 14,
        },
        paint: { 'text-color': '#FFFFFF' },
      });
      map.addLayer({
        id: 'selected-ring',
        type: 'circle',
        source: 'places',
        filter: ['==', ['get', 'id'], ''],
        paint: {
          'circle-radius': 15,
          'circle-color': '#FFFFFF',
          'circle-stroke-width': 3,
          'circle-stroke-color': '#0066CC',
        },
      });
      map.addLayer({
        id: 'single-place',
        type: 'circle',
        source: 'places',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-radius': 8,
          'circle-color': ['match', ['get', 'kind'], 'library', '#118847', 'drive_test', '#C64A1C', 'service_ontario', '#92278F', '#CD0000'],
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#FFFFFF',
        },
      });

      map.on('click', 'place-clusters', (event) => {
        const feature = map.queryRenderedFeatures(event.point, { layers: ['place-clusters'] })[0];
        if (!feature) return;
        const clusterId = Number(feature.properties?.cluster_id);
        const source = map.getSource('places') as mapboxgl.GeoJSONSource;
        source.getClusterExpansionZoom(clusterId, (error, zoom) => {
          if (error || zoom == null || feature.geometry.type !== 'Point') return;
          map.easeTo({ center: feature.geometry.coordinates as [number, number], zoom, duration: 550, essential: true });
        });
      });
      map.on('click', 'single-place', (event) => {
        const feature = map.queryRenderedFeatures(event.point, { layers: ['single-place'] })[0];
        const id = feature?.properties?.id;
        if (typeof id === 'string') onSelectRef.current(id);
      });
      for (const layer of ['place-clusters', 'single-place']) {
        map.on('mouseenter', layer, () => { map.getCanvas().style.cursor = 'pointer'; });
        map.on('mouseleave', layer, () => { map.getCanvas().style.cursor = ''; });
      }

      fitPlaces(map, placesRef.current, false);
      setLoaded(true);
      setMapError(false);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setLoaded(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded) return;
    const source = map.getSource('places') as mapboxgl.GeoJSONSource | undefined;
    source?.setData(asGeoJSON(places));
    fitPlaces(map, places, true);
  }, [places, loaded]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loaded || !map.getLayer('selected-ring')) return;
    map.setFilter('selected-ring', ['==', ['get', 'id'], selectedPlace?.id ?? '']);
    if (selectedPlace) {
      map.flyTo({
        center: selectedPlace.coordinates,
        zoom: Math.max(map.getZoom(), 13.5),
        duration: 600,
        essential: true,
      });
    }
  }, [selectedPlace, loaded]);

  return (
    <section className="map-panel relative min-w-0 overflow-hidden bg-[#E7EDF2]" aria-label="Map of public places in Ontario">
      <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />
      {!token && (
        <div className="map-message" role="status">
          <h3>Mapbox token needed</h3>
          <p>Add your public token to <code>.env.local</code> as <code>VITE_MAPBOX_TOKEN</code>, then restart the app.</p>
        </div>
      )}
      {token && !loaded && !mapError && <div className="map-message" role="status">Loading map…</div>}
      {token && mapError && !loaded && (
        <div className="map-message" role="alert">
          <h3>Map unavailable</h3>
          <p>Check the Mapbox token and its allowed URLs, then reload this page.</p>
        </div>
      )}
      {loaded && (
        <>
          <div className="map-view-label" aria-hidden="true">Map view</div>
          {selectedPlace && (
            <div className="station-map-card" role="region" aria-label={`${selectedPlace.name} details`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="station-map-card__eyebrow">{selectedPlace.kind === 'library' ? selectedPlace.system : selectedPlace.kind === 'fire_station' ? `${selectedPlace.city} fire station` : selectedPlace.kind === 'drive_test' ? selectedPlace.siteType === 'travel_point' ? 'DriveTest travel point' : 'DriveTest centre' : selectedPlace.siteType === 'mobile' ? 'Mobile ServiceOntario stop' : 'ServiceOntario location'}</p>
                  <h3>{selectedPlace.name}</h3>
                </div>
                <button type="button" className="icon-button" aria-label="Close place details" onClick={() => onSelect(null)}>×</button>
              </div>
              <p>{selectedPlace.address}<br />{selectedPlace.locality}, Ontario</p>
              {selectedPlace.coordinatePrecision !== 'mapped' && <p className="station-map-card__note">{selectedPlace.coordinatePrecision === 'approximate' ? 'Map pin is approximate.' : 'Map pin is based on an address match.'} Directions use the published address.</p>}
              {selectedPlace.kind === 'drive_test' && selectedPlace.siteType === 'travel_point' && <p className="station-map-card__note">Travel points open only on scheduled dates. Confirm availability with DriveTest before visiting.</p>}
              {selectedPlace.kind === 'service_ontario' && selectedPlace.siteType === 'mobile' && <p className="station-map-card__note">Mobile service stops run on scheduled dates. Check the official location page before visiting.</p>}
              <OntarioButton type="secondary" href={directionsUrl(selectedPlace)} target="_blank" rel="noopener noreferrer">
                Get directions
              </OntarioButton>
            </div>
          )}
          <div className="map-legend" aria-label="Map legend">
            {places.some((place) => place.kind === 'fire_station') && <span className="legend-item"><span className="legend-dot" /> Fire station</span>}
            {places.some((place) => place.kind === 'library') && <span className="legend-item"><span className="legend-dot legend-dot--library" /> Library</span>}
            {places.some((place) => place.kind === 'drive_test') && <span className="legend-item"><span className="legend-dot legend-dot--drive-test" /> DriveTest</span>}
            {places.some((place) => place.kind === 'service_ontario') && <span className="legend-item"><span className="legend-dot legend-dot--service-ontario" /> ServiceOntario</span>}
            <span className="legend-item"><span className="legend-cluster">2+</span> Cluster</span>
          </div>
        </>
      )}
    </section>
  );
}
