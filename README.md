# Ontario community map

An independent portfolio app for exploring Ontario public places. It uses React, TypeScript, Vite, Tailwind utility classes, Mapbox GL JS, and the official Ontario Design System React package. The current build bundles 704 municipal fire stations, 100 Toronto Public Library branches, 92 DriveTest locations and 280 ServiceOntario locations; there is no backend. Coverage is expanding.

The interface follows the Ontario Design System's fonts, colours, controls, focus states, and spacing guidance. The project has its own identity and does not use Ontario government symbols or claim government affiliation.

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and set `VITE_MAPBOX_TOKEN` to a Mapbox **public** token (`pk...`).
3. Start the app: `npm run dev`
4. Open the local URL printed by Vite.

The token is bundled into client-side JavaScript, as Mapbox GL JS requires. Configure URL restrictions for the production domain in Mapbox. `.env.local` is ignored by Git.

## Build and check

- `npm run data:check` checks that the generated place lists and Ontario fire-station coverage register match the reviewed source files.
- `npm run build` type-checks and creates a production build in `dist/`.
- `npm run preview` serves the production build locally.

## Deploy to GitHub Pages

The [deployment workflow](.github/workflows/deploy-pages.yml) validates the reviewed location data, builds the app with Node.js 24 and deploys only `dist/` to GitHub Pages on each push to `main`. It can also be run manually from the repository's Actions tab.

For [OntarioCommunityMap/OntarioCommunityMap.github.io](https://github.com/OntarioCommunityMap/OntarioCommunityMap.github.io), the site is served at [ontariocommunitymap.github.io](https://ontariocommunitymap.github.io/). Vite uses `/` as its base because this is an organization site at the domain root.

In repository settings, select **Pages → Build and deployment → Source → GitHub Actions**. Under **Secrets and variables → Actions**, add a repository variable or secret named `VITE_MAPBOX_TOKEN` containing the Mapbox public token. A secret takes precedence when both exist. The workflow stops with a configuration message if a public token is missing. Local `.env` files, generated builds and local hosting configuration are excluded from Git.

The Mapbox public token is included in the deployed JavaScript, as required by the map library. Allow `https://ontariocommunitymap.github.io/*` in the token's URL restrictions when using restricted tokens. See [Vite's Pages guide](https://vite.dev/guide/static-deploy.html#github-pages) and [GitHub's custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Fire station data

The checked-in source files are official municipal and regional GIS records, plus municipality-published Durham station lists. `npm run data:build` normalizes them into `src/data/stations.json` and validates station counts, IDs, and coordinates. It also builds `src/data/coverage.json` from Ontario's [municipality roster](https://data.ontario.ca/dataset/municipalities) and the reviewed municipality manifest in `data/coverage-reviewed.json`. The register tracks all 414 lower and single-tier municipalities. A municipality marked `not_reviewed` is not represented as complete or station-free.

| Area | Municipality | Stations | Primary source |
| --- | --- | ---: | --- |
| Toronto | Toronto | 84 | [City of Toronto Fire Station Locations](https://open.toronto.ca/dataset/fire-station-locations/) |
| Hamilton | Hamilton | 26 | [City of Hamilton Fire Stations](https://open.hamilton.ca/datasets/5539414e2d00415db3a4f6e896fecf18_5/explore) |
| Peel | Mississauga | 23 | [City of Mississauga City POI GIS](https://services6.arcgis.com/hM5ymMLbxIyWTjn2/arcgis/rest/services/CITY_POI/FeatureServer/0) |
| Peel | Brampton | 14 | [City of Brampton Fire Stations GIS](https://services3.arcgis.com/rl7ACuZkiFsmDA2g/arcgis/rest/services/BFES_Fire_Stations/FeatureServer/0) |
| Peel | Caledon | 10 | [Town of Caledon station list](https://www.caledon.ca/en/town-services/stations.aspx), [Peel Region points of interest](https://services6.arcgis.com/ONZht79c8QWuX759/arcgis/rest/services/Points_of_Interest/FeatureServer/0) |
| Durham | Ajax | 3 | [Town of Ajax department list](https://ajax.ca/town-hall/town-administration/departments/) |
| Durham | Brock | 3 | [Township of Brock station list](https://www.townshipofbrock.ca/resident-services/emergency-services/fire-services/fire-stations-and-apparatus/) |
| Durham | Clarington | 5 | [Municipality of Clarington station list](https://www.clarington.net/fire) |
| Durham | Oshawa | 6 | [City of Oshawa station list](https://www.oshawa.ca/living-here/fire-services/fire-stations/) |
| Durham | Pickering | 5 | [City of Pickering station list](https://www.pickering.ca/property-roads-safety/fire-services/) |
| Durham | Scugog | 2 | [Township of Scugog station list](https://www.scugog.ca/home-property-roads/fire-and-emergency-services/tours-visits-and-requests/) |
| Durham | Uxbridge | 1 | [Township of Uxbridge fire station address](https://www.uxbridge.ca/town-hall/applications-licences-and-permits/open-air-burning-permits) |
| Durham | Whitby | 5 | [Town of Whitby station list](https://www.whitby.ca/services-and-payments/fire-and-emergency-services/fire-suppression-and-training/) |
| Halton | Burlington | 8 | [City of Burlington station list](https://www.burlington.ca/fire-and-emergency-services/fire-department/fire-station-locations/) |
| Halton | Halton Hills | 3 | [Town facilities and addresses](https://www.haltonhills.ca/en/residents/Documents/2024-2029%20ECDM%20plan%20updated.pdf) |
| Halton | Milton | 5 | [Town of Milton stations and fleet](https://www.milton.ca/safety-emergencies/milton-fire-and-rescue-services/fire-department-operations-and-planning/stations-and-fleet/) |
| York | Markham | 9 | [City of Markham Fire Stations open data](https://data-markham.opendata.arcgis.com/datasets/markham::fire-stations), [station list](https://www.markham.ca/neighbourhood-services/fire-services-emergency-preparedness/fire-stations) |
| York | Richmond Hill | 6 | [City of Richmond Hill station list](https://www.richmondhill.ca/home-property/fire-and-emergency-services/fire-stations/) |
| Ottawa | Ottawa | 45 | [City of Ottawa protective-services GIS](https://maps.ottawa.ca/arcgis/rest/services/City_Facilities/MapServer/3), [city station count](https://ottawa.ca/en/health-and-public-safety/ottawa-fire-services/fire-station-locations-and-key-contacts/fire-station-location-address-look) |
| Niagara | Niagara Falls | 7 | [City of Niagara Falls Fire Services open data](https://niagaraopendata.ca/dataset/niagara-falls-fire-services) |

Toronto's training site, Hamilton's non-response facilities, Mississauga's training centre and unbuilt Station 124 are excluded. Mississauga Station 123 is included because the city [announced its opening in May 2026](https://www.mississauga.ca/city-of-mississauga-news/news/fire-station-123-opening-welcomes-residents-to-connect-with-local-firefighters/). Brampton's proposed Station 215 is not in the city's existing-stations GIS layer. Durham's municipal addresses are in `data/durham-addresses.json`; `scripts/geocode-durham.mjs` resolves them with the [Durham Region address locator](https://maps.durham.ca/arcgis/rest/services/Locators/DurhamRegion_2024_Address_Locator/GeocodeServer). All 30 geocodes matched at scores of at least 97.81.

Hamilton's public-facing addresses were checked against its [current station list](https://www.hamilton.ca/home-neighbourhood/emergency-services/fire-department/fire-stations). Caledon's regional POI layer is older and lists eight of ten current stations. Stations 302 and 310 are added from the [town's current list](https://www.caledon.ca/en/town-services/stations.aspx). Station 302 uses a [Peel address point](https://services6.arcgis.com/ONZht79c8QWuX759/arcgis/rest/services/Address_Points/FeatureServer/0). Station 310's pin is approximate: it uses a nearby former civic address on the same road because the new address is absent from the regional address layer. Directions search the town's published street address rather than the pin. This limitation is shown in the app when Station 310 is selected.

Ottawa's GIS layer has 45 fire-station buildings and one additional element record for Station 72. The build includes buildings only, matching the city's published total of 45. Niagara Falls' layer has seven fire stations and an administration building; the latter is excluded. The source snapshot and per-station review date are 8 December 2026. Stations also carry a coordinate precision flag: mapped point, address geocode (Durham), or approximate point (Caledon Station 310).

Burlington, Milton and Halton Hills station addresses come from the linked municipal publications in `data/halton-addresses.json`. Their map pins were resolved with [Natural Resources Canada's Geolocator API](https://prod-natural-resources.azure.cloud.nrcan-rncan.gc.ca/maps-tools-publications/satellite-elevation-air-photos/geolocation-service) using address interpolation, and each returned address and municipality was reviewed. These pins are labelled as address matches in station details; directions use the published addresses. Milton Station 1 is an operational response station as well as a training centre according to the town's [2026 fire master plan](https://www.milton.ca/media/22bozni4/cors-007-26_town-of-milton-2026-fire-master-plan-community-risk-assessment.pdf). Oakville has not been added: its public station map item [restricts copying and distribution](https://www.arcgis.com/home/item.html?id=9e6ac02caac347a5a43d403c78e792f1); an eligible source or separately published station list is needed.

Markham's nine points are from the city's open-data layer and match its published nine-station count. Richmond Hill's six addresses are from its current station page; five pins use NRCan address interpolation and Station 8-3 uses NRCan's OpenStreetMap-backed address result. Its separate headquarters/training office is excluded. These are address-based pins and directions use the city-published addresses. Vaughan's City page lists ten currently operating stations; Station 7-12 was [announced as becoming operational in December 2026](https://www.vaughan.ca/news/fire-station-7-12-now-complete) and requires a current-status check before inclusion.

To refresh the GIS data and municipality roster, run `npm run data:fetch`. Review municipal station lists and `data/caledon-additions.json` manually. If Durham, Halton or Richmond Hill addresses change, edit their corresponding `data/*-addresses.json` file and run `npm run data:geocode:durham`, `npm run data:geocode:halton` or `npm run data:geocode:richmond-hill`. Then run `npm run data:build` and `npm run data:check`. Expected counts in `data/coverage-reviewed.json` intentionally require review when a source changes. Sources were reviewed on 8 December 2026. This static snapshot should not be used for emergency decisions.

## Public library data

The library layer begins with all 100 physical Toronto Public Library branches. The [City of Toronto's Library Branch General Information dataset](https://open.toronto.ca/dataset/library-branch-general-information/) contains 112 records; `PhysicalBranch === 1` identifies 100 branch locations. The other 12 records describe services such as bookmobiles, Answerline and the virtual library, and are excluded. [TPL reports 100 branches](https://tpl.ca/about-the-library/), which matches the filtered count. Each branch includes its published name, address, mapped point and official branch link. Hours and temporary closure status are not shown because the location dataset is refreshed periodically, not live.

Run `npm run data:fetch:libraries` to download the source snapshot to `data/tpl-branches-source.geojson`, then review changes and run `npm run data:build` and `npm run data:check`. A changed physical-branch count stops the fetch/build for review. The current branch snapshot was reviewed on 10 December 2026. Other Ontario library systems have not yet been reviewed; the app does not present them as covered.

## DriveTest and ServiceOntario data

The ServiceOntario layer contains the 280 records in the [official all-locations list](https://www.ontario.ca/locations/serviceontario/all-locations/) as reviewed on 12 December 2026. Ten are marked as mobile service stops in the source. The official location data provides addresses, map points and detail-page links. `npm run data:fetch:serviceontario` refreshes `data/serviceontario-source.json` from the location page's public JSON data; a count change requires review before the snapshot is replaced. `scripts/build-services.mjs` normalizes it into `src/data/serviceontario.json`.

The [official DriveTest centre list](https://drivetest.ca/find-a-drivetest-centre/alphabetical_list/) reports 56 full-time centres and 36 part-time travel points. The local address snapshot in `data/drivetest-addresses.json` was assembled from the public [G2 Test location table](https://g2test.ca/drivetest-centres) and compared with the official list and additional location references during review. It is a static address list, not a live feed. `scripts/geocode-drivetest.mjs` uses Natural Resources Canada's Geolocator API, then `scripts/geocode-drivetest-fallback.mjs` uses rate-limited OpenStreetMap Nominatim searches for unresolved addresses. The reviewed corrections in `data/drivetest-pin-overrides.json` replace ambiguous geocoder results. The normalized layer has 92 points; pins without a confirmed address or venue match are marked approximate in the app, and directions always use the published address. Travel points are labelled because their visiting dates vary. Confirm current address, hours and available tests on DriveTest's official list before travelling.

The area filter uses the municipalities in the existing fire-station coverage areas; communities outside those areas appear under “Other Ontario communities.” This grouping does not imply that fire-station coverage in an area is complete. ServiceOntario locations and DriveTest centres appear province-wide even where fire-station or library coverage is still being expanded.

### Attribution

Contains information licensed under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/).

Toronto Public Library branch data comes from the [City of Toronto open-data dataset](https://open.toronto.ca/dataset/library-branch-general-information/) under the same licence.

Contains public sector Data made available under the [City of Hamilton’s Open Data Licence](https://www.hamilton.ca/city-council/data-maps/open-data/open-data-licence-terms-and-conditions).

Contains information from the [City of Mississauga Open Data](https://opendata-mississauga.hub.arcgis.com/), [City of Brampton Open Data](https://open.brampton.ca/), [Peel Region Data Portal](https://data.peelregion.ca/) and [Durham Region Open Data](https://opendata.durham.ca/), alongside the linked municipal fire-service pages above. The municipal and regional portals provide their applicable terms of use.

ServiceOntario location data comes from [Ontario.ca](https://www.ontario.ca/locations/serviceontario/all-locations/) under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario). DriveTest location facts are attributed to its [official centre list](https://drivetest.ca/find-a-drivetest-centre/alphabetical_list/); the address discovery reference is linked above. Address points from Natural Resources Canada and OpenStreetMap are attributed to their respective providers.

Contains public sector data made available under the [City of Ottawa Open Data Licence](https://ottawa.ca/en/city-hall/get-know-your-city/open-data#open-data-licence-version-2-0) and the [Open Government Licence – Niagara Falls](https://niagaraopendata.ca/dataset/niagara-falls-fire-services). The coverage register contains information licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario).

Halton station addresses are drawn from the municipal publications linked above. Address coordinates were provided by Natural Resources Canada's [Geolocator API](https://prod-natural-resources.azure.cloud.nrcan-rncan.gc.ca/maps-tools-publications/satellite-elevation-air-photos/geolocation-service).

Contains public sector Information made available under the [City of Markham’s Open Data Licence](https://www.markham.ca/about-city-markham/open-data-markham). Richmond Hill addresses are drawn from the municipal station page linked above; address coordinates were provided by NRCan's Geolocator API, including one OpenStreetMap-backed result.

Map tiles © Mapbox and © OpenStreetMap contributors, as displayed by Mapbox on the map.

## Province-wide expansion

The [Ontario coverage plan](docs/ontario-coverage-plan.md) sets out the regional sequence, per-municipality review steps, data changes needed for shared services, and the conditions for claiming province-wide coverage.

The app currently lists 704 stations in 138 of 414 lower and single-tier municipalities across 33 areas. It includes geographic clustering, synchronized search and area/municipality filters, station details, directions, and a mobile layout. Areas and counts come from the reviewed manifest. The list initially renders 100 rows and loads more on request so larger provincial data remains usable. The Mapbox data stays static and can be hosted without a backend.

For each new municipality, identify its fire-service operator, locate a municipal open-data layer or current station list, confirm publication and reuse terms, remove planned/closed/training-only facilities, validate names/addresses/coordinates, add the reviewed source and expected count to `data/coverage-reviewed.json`, normalize stations in `scripts/build-stations.mjs`, then build and check. A municipality without its own station needs an explicit shared-service or no-station status backed by a source before being treated as accounted for. Prioritize high-yield municipalities in York, Halton, Niagara, Waterloo, Simcoe, Ottawa-area counties and major standalone cities, then continue through remaining counties and northern districts. The map should only be described as province-wide complete after every roster entry has been reviewed and its applicable station coverage reconciled.

Simcoe's [public OpenGIS portal](https://opengis.simcoe.ca/) identifies its Fire Hall layer as downloadable, and the layer's metadata links directly to the [Simcoe County Open Data Licence](https://maps.simcoe.ca/openlicense.html). This was verified in the in-app browser; all 59 open-layer points match the public ArcGIS snapshot used for stable feature IDs. Municipal pages provide corrections for stale addresses and replacement halls. The available provincial [Fire, Aviation and Emergency Facility Point](https://geohub.lio.gov.on.ca/datasets/1c468f5516994136abb3e016f0ea21cd_21/explore) layer describes wildfire facilities and is not a municipal-station master list.

## Fire-station expansion — 22 December 2026

This import added 90 operating municipal stations in ten municipalities. Counts were reconciled against municipal station pages and open-data layers; the snapshot then contained 360 stations in 30 municipalities.

| Municipality | Added stations | Official review source |
| --- | ---: | --- |
| Kitchener | 7 | [Kitchener Fire](https://www.kitchener.ca/living-in-kitchener/kitchener-fire-department/about-kitchener-fire/) |
| Waterloo | 4 | [Waterloo Fire Rescue](https://www.waterloo.ca/fire-and-emergency-services/contact-waterloo-fire-rescue/) |
| Cambridge | 6 | [Cambridge Fire](https://www.cambridge.ca/resident-services/fire-department/about-cambridge-fire/) |
| London | 15 | [City open-data layer](https://maps.london.ca/server/rest/services/OpenData/OpenData_Community/MapServer/1), [Station 15 opening](https://london.ca/newsroom/london-fire-department-celebrates-grand-opening-fire-station-15) |
| Kingston | 10 | [City fire-station layer](https://services1.arcgis.com/5GRYvurYYUwAecLQ/arcgis/rest/services/Fire_Stations/FeatureServer/65) |
| Quinte West | 7 | [Fire and Emergency Services](https://quintewest.ca/community-services/fire-emergency-services/about-quinte-west-fire-and-emergency-services/) |
| Norfolk County | 11 | [Norfolk County Fire Department](https://norfolkcountyfire.ca/dept-info/) |
| Welland | 3 | [Fire and Emergency Services](https://www.welland.ca/for-wellanders/fire-and-emergency-services/), [new Station 3](https://www.welland.ca/news/posts/welland-honours-late-captain-craig-bowman-with-fire-station-naming/) |
| Thunder Bay | 8 | [Thunder Bay Fire Rescue](https://www.thunderbay.ca/city-services/emergency-services-and-public-safety/fire-rescue/about-fire-rescue/) |
| Kawartha Lakes | 19 | [Current station list](https://www.kawarthalakes.ca/community-emergency-services/fire-services/fire-stations/) |

The Thunder Bay training centre and Kingston headquarters are excluded. Welland Station 3 uses its new 924 Prince Charles Drive North address. Thunder Bay Stations 3 and 7 use current published addresses and reviewed geocoder results. Kawartha Lakes' current list replaces old Stations 10 and 11 with Station 21; it also requires corrected points for Stations 2, 4 and 22. Its Station 14 pin remains approximate and is labelled in the app; directions use the published 114 Argyle Street address. Reviewed address overrides and geocodes are retained in `data/station-corrections.json`, `data/station-correction-geocodes.json` and `data/kawartha-lakes-source.geojson`.

Contains information licensed under the Open Government Licence – The Corporation of the City of Kitchener. Contains public sector information made available under Norfolk County's Open Data Licence. Source licence text is retained with the GIS metadata in `data/station-sources/`. Additional terms are available through [Cambridge open data](https://www.cambridge.ca/en/learn-about/Open-Data.aspx), [London open data](https://london.ca/government/council-civic-administration/open-data), [Kingston's dataset licence](https://www.arcgis.com/home/item.html?id=37690ba61a654b73a010c60df53cfa49), [Quinte West's dataset licence](https://www.arcgis.com/home/item.html?id=49d00a2f583946f8b625310404e8aaf0), [Welland's terms of use](https://open.welland.ca/pages/terms-of-use), [Thunder Bay open data](https://www.thunderbay.ca/city-hall/thunder-bay-open-data/) and [Kawartha Lakes' dataset licence](https://www.arcgis.com/home/item.html?id=d3803e626ba2493ebd01b8b7aece516d). Address geocodes use NRCan's Geolocator API, including attributed OpenStreetMap-backed results.

### Provincial discovery inventory

The [Ontario Broader Public Sector facility reports](https://data.ontario.ca/en/dataset/energy-use-and-greenhouse-gas-emissions-for-the-broader-public-sector), licensed under the [Open Government Licence – Ontario](https://www.ontario.ca/page/open-government-licence-ontario), provide a useful discovery source. The 2024 and 2025 files yield 1,216 distinct property IDs self-reported as municipal fire stations by 303 organizations. The latest report per property ID is retained with original worksheet and row references in `data/ontario-bps-fire-station-candidates.json`.

These are historical facility candidates, not an active-station total or an exhaustive current roster. They include training facilities, older addresses, duplicate properties and shared-service arrangements. They are not imported into the app or included in its download. `data/station-expansion-backlog.json` tracks all 414 lower and single-tier municipalities: 138 reviewed, 178 unreviewed with candidates, and 98 still needing a station source. Candidate ownership maps to 301 municipalities in total, including reviewed municipalities. The upper-tier organizations County of Huron and County of Northumberland require individual ownership review. A municipality without candidates may still have stations or receive a shared service.

- `npm run data:fetch:stations:additional` refreshes the eight additional GIS sources; a changed source count stops replacement for review.
- `npm run data:fetch:stations:bps` downloads the two provincial facility workbooks for discovery.
- `npm run data:extract:stations:bps` extracts and merges the facility candidates and rebuilds the review queue.
- `node scripts/build-kawartha-lakes-source.mjs` rebuilds Kawartha Lakes' accepted points from the reviewed addresses and geocoder snapshots.
- `npm run data:build` rebuilds the published layers and review queue; `npm run data:check` detects stale outputs and count mismatches.

## Fire-station expansion — 23 December 2026

The first 23 December batch added 177 stations in 44 more municipalities, bringing that snapshot to 537 stations in 74 reviewed municipalities. The [import report](docs/fire-station-import-2026-12-23.md) lists the municipalities, official sources, exclusions and coordinate limitations. All seven Waterloo Region and all twelve Niagara Region municipality lists have been reviewed. York's nine municipality lists are represented, with Vaughan Station 7-12 still awaiting confirmation that it is operational.

The accepted records are in `data/station-expansion-reviewed.json`; accepted address lookups are in `data/station-expansion-geocodes.json`. Source point IDs and reviewed fields are checked during the build. Closed Greater Sudbury stations, Woolwich's future Elmira site and North Bay's federal CFB station are excluded. Merlin Station 17 and West Lincoln Station 2 have approximate pins, explicitly labelled in station details; directions use the published addresses.

- `npm run data:fetch:stations:reviewed` refreshes eleven public municipal GIS snapshots; changed feature counts stop replacement for review.
- `npm run data:geocode:stations:reviewed` saves lookup candidates for new addresses. It never accepts results automatically.
- `npm run data:build` uses only the checked-in reviewed snapshots, with no network access required.

Contains information licensed under the [Open Government Licence – County of Essex](https://gisweb.countyofessex.ca/OpenData/County%20of%20Essex%20-%20Open%20Government%20Licence.pdf). Contains information licensed under the [Open Data Licence – City of Greater Sudbury](https://www.greatersudbury.ca/city-hall/open-government/open-data/licence/). Additional source acknowledgements and coordinate providers are recorded in the import report.

## Fire-station expansion — 23 December continuation

Added another 123 stations in 51 municipalities. At the end of that batch, the layer contained 660 stations in 125 municipalities across 31 areas. The [continuation report](docs/fire-station-import-2026-12-23-continuation.md) records each municipality, sources, corrections and pending work. All 18 Simcoe-area and all seven Stormont–Dundas–Glengarry/Cornwall municipality lists are represented, with New Tecumseth Station 4's operating status still pending. At that snapshot, 289 municipality lists remained to review; this is not an exact count of missing stations.

The worksheet is `scripts/prepare-station-expansion-wave2.mjs`. Its accepted municipality summary is `data/station-expansion-wave2-summary.json`. Three complete municipality lists (six stations) remain separate in `data/station-expansion-wave2-pending.json` because Moorefield, Clifford and Grand Valley still require reliable coordinates. A wrong-municipality result and wrong street direction were rejected. These records are not in the app bundle.

Contains information licensed under the [Open Government Licence – Simcoe County](https://maps.simcoe.ca/openlicense.html). Contains information licensed under the [Grey County Open Data Licence](https://maps.grey.ca/pages/terms). Dufferin, Renfrew and SDG public GIS sources and the linked municipal publications are acknowledged in the continuation report. Existing NRCan and OpenStreetMap coordinate attribution applies.

## Fire-station expansion — Muskoka and Oxford

Added 44 stations across 13 municipalities, bringing the current fire layer to 704 stations in 138 municipalities across 33 areas. This includes all six Muskoka municipality lists (24 halls) and seven Oxford municipality lists (20 halls). Ingersoll remains pending because its sources conflict on the station address. The [batch report](docs/fire-station-import-2026-12-23-wave3.md) records sources, address corrections, pin limitations and exclusions. There are 276 municipality lists left to review; this is not an exact number of missing stations.

Contains information licensed under the [Open Government Licence – County of Oxford](https://webresources.oxfordcounty.ca/documents/mapping/OpenGovernmentLicence-OxfordCounty.pdf). The new Oxford POI and civic-address snapshots are registered for guarded refresh. To refresh just those sources, run `npm run data:fetch:stations:reviewed -- oxford-county-poi oxford-county-civic-stations`, manually review source changes, then build and check. Muskoka address pins use explicitly reviewed NRCan matches and retain the app’s address-based location notice.
