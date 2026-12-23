import { useEffect, useMemo, useState } from 'react';
import { OntarioButton, OntarioDropdownList } from '@ongov/ontario-design-system-component-library-react';
import PlaceMap from './components/PlaceMap';
import { areaLabels, areas, countByArea, countByCity, coverage, directionsUrl, driveTestCentres, filterPlaces, libraries, listedMunicipalityCount, municipalitiesInArea, places, placesInCategory, serviceOntarioLocations, stations } from './lib/places';
import type { AreaFilter, CityFilter, Place, PlaceCategory } from './types';

const pageSize = 100;
const categoryOptions = [
  { value: 'all', label: `All places (${places.length})` },
  { value: 'fire_station', label: `Fire stations (${stations.length})` },
  { value: 'library', label: `Public libraries (${libraries.length})` },
  { value: 'drive_test', label: `DriveTest locations (${driveTestCentres.length})` },
  { value: 'service_ontario', label: `ServiceOntario (${serviceOntarioLocations.length})` },
];

function categoryLabel(place: Place): string {
  if (place.kind === 'fire_station') return 'Fire station';
  if (place.kind === 'library') return 'Library';
  if (place.kind === 'drive_test') return place.siteType === 'travel_point' ? 'DriveTest travel point' : 'DriveTest centre';
  return place.siteType === 'mobile' ? 'Mobile ServiceOntario' : 'ServiceOntario';
}

function PlaceRow({ place, selected, onSelect }: { place: Place; selected: boolean; onSelect: () => void }) {
  return (
    <li id={`place-row-${place.id}`} className="station-row">
      <button type="button" className={`station-row__button ${selected ? 'station-row__button--selected' : ''}`}
        onClick={onSelect} aria-pressed={selected} aria-label={`${place.name}, ${place.city}, ${place.address}`}>
        <span className="station-row__topline"><strong>{place.name}</strong><span>{categoryLabel(place)}</span></span>
        <span className="station-row__address">{place.address}</span>
        <span className="station-row__locality">{place.kind === 'library' ? place.system : place.kind === 'fire_station' ? `${place.locality}${place.city === 'Hamilton' ? ` · ${place.type}` : ''}` : `${place.locality}${place.kind === 'drive_test' && place.siteType === 'travel_point' ? ' · Scheduled dates only' : place.kind === 'service_ontario' && place.siteType === 'mobile' ? ' · Check the schedule' : ''}`}</span>
      </button>
      {selected && (
        <div className="station-row__actions">
          <a href={directionsUrl(place)} target="_blank" rel="noopener noreferrer">Get directions<span className="sr-only"> to {place.name} (opens in a new tab)</span></a>
          {place.kind !== 'fire_station' && <a href={place.website} target="_blank" rel="noopener noreferrer">{place.kind === 'library' ? 'Official branch page' : 'Check official location details'}<span className="sr-only"> (opens in a new tab)</span></a>}
          {(place.kind === 'fire_station' || place.source !== place.website) && <a href={place.source} target="_blank" rel="noopener noreferrer">Data source<span className="sr-only"> (opens in a new tab)</span></a>}
        </div>
      )}
    </li>
  );
}

export default function App() {
  const [category, setCategory] = useState<PlaceCategory>('all');
  const [area, setArea] = useState<AreaFilter>('all');
  const [city, setCity] = useState<CityFilter>('all');
  const [query, setQuery] = useState('');
  const [searchText, setSearchText] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const filtered = useMemo(() => filterPlaces(category, area, city, query), [category, area, city, query]);
  const availableAreas = areas.filter((item) => countByArea(category, item) > 0);
  const areaOptions = [
    { value: 'all', label: `All areas (${placesInCategory(category).length})` },
    ...availableAreas.map((item) => ({ value: item, label: `${areaLabels[item]} (${countByArea(category, item)})` })),
  ];
  const municipalities = municipalitiesInArea(category, area);
  const cityOptions = [
    { value: 'all', label: `All municipalities (${area === 'all' ? placesInCategory(category).length : countByArea(category, area)})` },
    ...municipalities.map((municipality) => ({ value: municipality, label: `${municipality} (${countByCity(category, area, municipality)})` })),
  ];
  const selectedPlace = filtered.find((place) => place.id === selectedId) ?? null;
  const resultNoun = category === 'fire_station' ? (filtered.length === 1 ? 'fire station' : 'fire stations')
    : category === 'library' ? (filtered.length === 1 ? 'library' : 'libraries')
      : category === 'drive_test' ? (filtered.length === 1 ? 'DriveTest location' : 'DriveTest locations')
        : category === 'service_ontario' ? (filtered.length === 1 ? 'ServiceOntario location' : 'ServiceOntario locations')
      : (filtered.length === 1 ? 'place' : 'places');

  useEffect(() => { setVisibleCount(pageSize); }, [category, area, city, query]);
  useEffect(() => {
    if (selectedId && !filtered.some((place) => place.id === selectedId)) setSelectedId(null);
  }, [filtered, selectedId]);
  useEffect(() => {
    if (!selectedId) return;
    const index = filtered.findIndex((place) => place.id === selectedId);
    if (index >= visibleCount) { setVisibleCount(Math.ceil((index + 1) / pageSize) * pageSize); return; }
    document.getElementById(`place-row-${selectedId}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId, filtered, visibleCount]);

  function clearSearch() { setQuery(''); setSearchText(''); }
  function clearFilters() { setCategory('all'); setArea('all'); setCity('all'); clearSearch(); setSelectedId(null); }

  return (
    <div className="app-shell min-h-screen bg-white text-ink">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header"><div className="site-header__inner">
        <div className="site-header__identity">
          <span className="site-header__name">Ontario community map</span>
          <span className="site-header__divider" aria-hidden="true" />
          <span className="site-header__descriptor">Independent map</span>
        </div>
        <a href="#about-data" className="site-header__link">About this map</a>
      </div></header>

      <main id="main-content" className="page-main">
        <div className="page-intro">
          <div>
            <p className="page-intro__eyebrow">Public places directory</p>
            <h1>Find a public place in Ontario</h1>
            <p className="page-intro__lead">Explore fire stations, libraries, DriveTest centres and ServiceOntario locations on one map.</p>
          </div>
          <div className="page-intro__total" aria-label={`${places.length} public places in the directory`}>
            <strong>{places.length}</strong>
            <span>places across<br />4 categories</span>
          </div>
        </div>

        <div className="explorer-shell" aria-label="Public places explorer">
          <section className="filter-bar" aria-labelledby="filter-heading">
            <div className="filter-bar__heading">
              <h2 id="filter-heading">Filter places</h2>
              {(category !== 'all' || area !== 'all' || city !== 'all' || query) && <button type="button" className="text-link" onClick={clearFilters}>Clear filters</button>}
            </div>
            <div className="filter-bar__fields">
              <OntarioDropdownList elementId="category-filter" name="category-filter" caption="Place type" value={category} required
                options={categoryOptions} language="en" onDropdownOnChange={(event) => {
                  const value = event.detail.value;
                  if (value === 'all' || value === 'fire_station' || value === 'library' || value === 'drive_test' || value === 'service_ontario') {
                    setCategory(value); setArea('all'); setCity('all'); setSelectedId(null);
                  }
                }} />
              <OntarioDropdownList elementId="area-filter" name="area-filter" caption="Area" value={area}
                options={areaOptions} language="en" onDropdownOnChange={(event) => {
                  const value = event.detail.value;
                  if (value === 'all' || (typeof value === 'string' && availableAreas.includes(value))) { setArea(value as AreaFilter); setCity('all'); }
                }} />
              <OntarioDropdownList elementId="city-filter" name="city-filter" caption="Municipality" value={city}
                options={cityOptions} language="en" onDropdownOnChange={(event) => {
                  const value = event.detail.value;
                  if (value === 'all' || (typeof value === 'string' && municipalities.includes(value))) setCity(value as CityFilter);
                }} />
            </div>
          </section>
          <div className="explorer">
            <PlaceMap places={filtered} selectedPlace={selectedPlace} onSelect={setSelectedId} />
            <aside className="list-panel" aria-label="Place results">
            <div className="list-panel__search">
              <form className="station-search" role="search" onSubmit={(event) => { event.preventDefault(); setQuery(searchText.trim()); }}>
                <label htmlFor="place-search-input" className="ontario-label">Search places</label>
                <div className="station-search__field">
                  <input id="place-search-input" className="ontario-input station-search__input" type="search" placeholder="Name, street or community"
                    value={searchText} onChange={(event) => { setSearchText(event.target.value); if (event.target.value === '') setQuery(''); }} />
                  <button type="submit" className="station-search__submit" aria-label="Search places">
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none">
                      <circle cx="10.5" cy="10.5" r="6" stroke="currentColor" strokeWidth="2.5" />
                      <path d="M15 15l5.5 5.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>
            <div className="list-panel__results-header" aria-live="polite">
              <strong>{filtered.length} {resultNoun}</strong>
              <span>{query ? `for “${query}”` : city !== 'all' ? `in ${city}` : area === 'all' ? 'across Ontario' : `in ${areaLabels[area]}`}</span>
              {query && <button type="button" className="text-link" onClick={clearSearch}>Clear search</button>}
            </div>
            <div className="list-panel__scroll" tabIndex={0} aria-label="Place results">
              {filtered.length === 0 ? (
                <div className="empty-state">
                  <h3>No places found</h3><p>Try a different name, street, or community.</p>
                  <OntarioButton type="secondary" onClick={clearFilters}>Clear filters</OntarioButton>
                </div>
              ) : (
                <ul className="station-list">
                  {filtered.slice(0, visibleCount).map((place, index) => {
                    const previous = filtered[index - 1];
                    const showHeading = city === 'all' && (!previous || previous.city !== place.city || previous.kind !== place.kind);
                    return <FragmentRow key={place.id} place={place} showHeading={showHeading}
                      selected={selectedPlace?.id === place.id} onSelect={() => setSelectedId(place.id)} />;
                  })}
                </ul>
              )}
              {visibleCount < filtered.length && (
                <div className="list-panel__load-more">
                  <OntarioButton type="secondary" onClick={() => setVisibleCount((count) => count + pageSize)}>Show more places</OntarioButton>
                  <span>Showing {visibleCount} of {filtered.length}</span>
                </div>
              )}
            </div>
            </aside>
          </div>
        </div>

        <section id="about-data" className="data-note" aria-labelledby="data-note-heading">
          <div>
            <h2 id="data-note-heading">About this map</h2>
            <p>This independent portfolio project maps public places. It is not an official Government of Ontario service or an emergency dispatch tool. For an emergency, call <strong>911</strong>.</p>
          </div>
          <div>
            <h3>Sources and coverage</h3>
            <p>Fire stations are listed in {listedMunicipalityCount} of Ontario’s {coverage.length} lower and single-tier municipalities. The library layer covers {libraries.length} physical Toronto Public Library branches. The service layers list {driveTestCentres.length} DriveTest locations and {serviceOntarioLocations.length} ServiceOntario locations across Ontario. DriveTest travel points and mobile ServiceOntario stops operate on scheduled dates; check the official location page before visiting. Service locations were reviewed 12 December 2026. <a href="https://drivetest.ca/find-a-drivetest-centre/alphabetical_list/" target="_blank" rel="noopener noreferrer">DriveTest centre list</a> · <a href="https://www.ontario.ca/locations/serviceontario/all-locations/" target="_blank" rel="noopener noreferrer">ServiceOntario location list</a>.</p>
            <p className="data-note__attribution">Data source details and licence links are in the project README. Map tiles © Mapbox and © OpenStreetMap contributors.</p>
          </div>
        </section>
      </main>
      <footer className="site-footer"><div className="site-footer__inner">
        <span>Ontario community map</span>
        <span>Independent portfolio project · Built with the Ontario Design System</span>
      </div></footer>
    </div>
  );
}

function FragmentRow({ place, showHeading, selected, onSelect }: { place: Place; showHeading: boolean; selected: boolean; onSelect: () => void }) {
  const group = place.kind === 'library' ? 'Libraries' : place.kind === 'fire_station' ? 'Fire stations' : place.kind === 'drive_test' ? 'DriveTest' : 'ServiceOntario';
  return <>
    {showHeading && <li className="station-list__city-heading" aria-label={`${place.city} ${group}`}>
      {place.city} · {group}
    </li>}
    <PlaceRow place={place} selected={selected} onSelect={onSelect} />
  </>;
}
