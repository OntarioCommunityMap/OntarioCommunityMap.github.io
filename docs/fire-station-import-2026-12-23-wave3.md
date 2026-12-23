# Fire-station import — Muskoka and Oxford

Added 44 stations across 13 municipalities. The directory now contains 704 fire stations in 138 reviewed municipalities across 33 areas, and 1,176 public places across its four categories. Ontario coverage remains incomplete.

| Area | Municipality | Added stations | Municipal review source |
| --- | --- | ---: | --- |
| Muskoka | Bracebridge | 2 | [Fire department](https://www.bracebridge.ca/town-services/bracebridge-fire-department/) |
| Muskoka | Gravenhurst | 3 | [Stations and apparatus](https://www.gravenhurst.ca/fire/about-us/) |
| Muskoka | Huntsville | 2 | [Stations and equipment](https://www.huntsvillefire.ca/about-us/stations-and-equipment/) |
| Muskoka | Muskoka Lakes | 10 | [Stations and equipment](https://www.muskokalakes.ca/our-community/fire-and-emergency-services/stations-and-equipment/) |
| Muskoka | Lake of Bays | 4 | [Stations and equipment](https://www.lakeofbays.on.ca/municipal-services/fire-and-emergency-services/about-us/) |
| Muskoka | Georgian Bay | 3 | [Fire services](https://www.gbtownship.ca/living-here/fire-and-emergency-services/), [2025 master plan, p. 32](https://www.gbtownship.ca/media/tqvmlq4h/2025-fmp-georgianbay-final-june-17-2025.pdf) |
| Oxford | Blandford-Blenheim | 4 | [Protective services](https://www.blandfordblenheim.ca/living-here/protective-services/), [municipal minutes](https://www.blandfordblenheim.ca/media/ksbhypxs/july-3-2024-minutes.pdf) |
| Oxford | Norwich | 4 | [Fire services](https://www.norwich.ca/our-services/fire-and-protective-services/) |
| Oxford | East Zorra-Tavistock | 3 | [Fire department](https://www.ezt.ca/living-here/fire-and-emergency-services/fire-department/) |
| Oxford | Zorra | 3 | [Fire-hall addresses](https://www.zorra.ca/our-township/facilities/) |
| Oxford | South-West Oxford | 3 | [Fire services](https://www.swox.org/living-here/fire-services/), [2026 master plan, printed p. 31](https://www.swox.org/media/kluf1ni3/mfp-south-west-oxford-2026-final.pdf) |
| Oxford | Woodstock | 2 | [Stations and equipment](https://www.cityofwoodstock.ca/living-in-woodstock/emergency-services/fire-department/stations-and-equipment/) |
| Oxford | Tillsonburg | 1 | [Fire services](https://www.tillsonburg.ca/living-here/fire-and-emergency-services/fire-services/) |

Muskoka contributes 24 stations across all six municipalities. Oxford contributes 20 across seven municipalities; Ingersoll remains pending. These counts represent reviewed physical hall lists, not a live operating-status feed.

## Current rosters and address corrections

- **Muskoka Lakes:** The current department page still lists ten physical halls, with some shared operational station numbers. Locality-based IDs prevent those numbers from colliding. The [seven-station transition plan](https://www.muskokalakes.ca/our-community/fire-and-emergency-services/stations-and-equipment/transitioning-to-a-7-station-model-network/) schedules future closures and rebuilding over a phased capital program; it does not establish that Glen Orchard, Torrance and Raymond have already closed. Do not replace today's ten-hall list with the planned seven-hall network.
- **Lake of Bays:** Interlaken Station 50 is included at 2309 Limberlost Road. The current municipal page says it reopened on August 11, 2026 as the home of Squad 55, a specialized support unit. The former three-hall list is superseded.
- **Huntsville:** The department now lists two halls, Huntsville Station 1 and Port Sydney Station 5. Lake of Bays has a separate four-hall list. The combined older six-station arrangement is not duplicated.
- **South-West Oxford:** The 2026 plan confirms Brownsville at **292244 Culloden Line**, rather than the county POI's older number 292238. Mount Elgin at **333269 Plank Line** is absent from that POI layer. The county's current civic-address points supply all three South-West Oxford pins. Beachville uses the current civic road name **West Hill Line**, rather than the plan's inconsistent Road/Line wording.
- **Zorra:** Uniondale uses **962992 Road 96**, confirmed by the current municipal facilities page and county civic-address record. The old POI layer says Road 92; its physical hall point is retained with the corrected published address.
- **Blandford-Blenheim:** The current county civic record and county firehall point agree on Princeton's **67 Main Street South** address and location. The 2025 facility report's 65 Main Street South is retained as a source discrepancy, not interpreted as a relocation. The four named halls are also supported by the municipal council minutes.

## Coordinates and reproducibility

The reviewed worksheet is `data/station-expansion-wave3-draft.json`. `scripts/prepare-station-expansion-wave3.mjs` publishes its accepted lists, upserts coverage and review notes, and writes `data/station-expansion-wave3-summary.json`. Geocoder acceptance decisions specify the expected result name and physical municipality; changed or ambiguous results fail review. Only reviewed records enter the client bundle.

Muskoka uses explicitly accepted NRCan civic-address or OpenStreetMap-backed venue matches. These are labelled as address-based pins; they are not claimed to be surveyed building coordinates. Walker's Point initially matched **Mortimers Point Road**, which was rejected. Removing the apostrophe produced the correct **1074 Walkers Point Road** match, consistent with district civic records. Fox **Wood** Point Road, road centroids and wrong-community results were also rejected. Torrance retains the NRCan street interpolation; its differing OSM house-number result is not used. Directions always use the published civic address.

The district's public addressing service verified the civic numbers, streets and municipalities, including Glen Orchard's Unit 2, but returned attributes without point geometry. Those records remain research evidence and are not falsely presented as mapped district coordinates. The attempted province-wide OSM downloads returned HTTP 406/429; no bulk OSM layer was imported. The previous automatic approval usage-limit failure did not recur for this batch's public downloads.

Oxford uses the county's [open POI layer](https://public.oxfordcounty.ca/arcgis/rest/services/OpenData/OXFORD_OpenData/MapServer/20) and selected [civic-address records](https://public.oxfordcounty.ca/arcgis/rest/services/OpenData/OXFORD_OpenData/MapServer/0). Raw metadata, schema, source geometry and query parameters are saved in `data/station-sources/`. The 597-feature POI snapshot includes many other facilities; it is not a 597-station inventory. Seven civic-address records were retrieved, with only the three explicitly selected South-West Oxford records published.

`data/station-expansion-imports.json` now registers 13 snapshots. The refresh command supports optional source keys and source-specific filters/fields:

```sh
npm run data:fetch:stations:reviewed -- oxford-county-poi oxford-county-civic-stations
```

Count and truncation guards apply before accepted snapshots are replaced. Source-field guards and manual operating-status/address review still apply before publication. `data:build` and `data:check` work offline.

## Pending work

Ingersoll's current municipal emergency-services page and Ontario Heritage Trust venue page use **110 Mutual Street**; the county firehall point uses **20 Wilson Street**, while the 2025 facility report uses **30 Wilson Street**. Its one-station draft is retained in `data/station-expansion-wave3-pending.json`. Reconcile the physical firehall frontage and civic address before publishing; do not silently place it at the police station's address.

Mapleton, Minto and Grand Valley's six-station draft remains separate. Moorefield, Clifford and Grand Valley still need acceptable pin evidence. New lookups again returned wrong streets/communities or road centroids, so these were rejected.

The provincial queue now has **276 unreviewed municipality lists**: 178 with historical facility candidates and 98 still needing a source. This is not a count of missing stations. Continue with Perth, Middlesex, Huron and the remaining eastern and northern municipality lists, while retaining the shared-service and replacement-hall questions in the backlog.

## Validation

`npm run data:check` and `npm run build` passed. The two new Oxford refresh paths were exercised against their actual public services; the filtered civic query returned seven records and the POI snapshot returned 597. Station source-field validation passed again after refresh.

Additional semantic checks confirmed 704 stations, 138 reviewed municipalities, 33 areas, 44 additions across 13 municipalities, all corrected addresses, inclusion of the reopened Interlaken hall, exclusion of the four pending municipalities, unique point coordinates, and unchanged library/DriveTest/ServiceOntario totals.

In-app browser checks confirmed 24 Muskoka stations, 20 Oxford stations, four Lake of Bays stations, Interlaken's details and address-based directions, and one Mount Elgin search result. In the visible live map, the provincial cluster counts summed to 704 and the Muskoka clusters and single points summed to 24. A stale background canvas frame was resolved by displaying the live map; no map component change was needed. The app remains available at `http://localhost:5174/` with the provincial fire-station filter selected.

## Attribution

Contains information licensed under the [Open Government Licence – County of Oxford](https://webresources.oxfordcounty.ca/documents/mapping/OpenGovernmentLicence-OxfordCounty.pdf). Both source-layer schemas and the service metadata explicitly link this licence. Its PDF and extracted terms are retained with the snapshots.

Address coordinates use Natural Resources Canada's [Geolocator API](https://prod-natural-resources.azure.cloud.nrcan-rncan.gc.ca/maps-tools-publications/satellite-elevation-air-photos/geolocation-service), including attributed OpenStreetMap-backed results. © OpenStreetMap contributors under the [Open Database Licence](https://www.openstreetmap.org/copyright). Existing Mapbox and OpenStreetMap attribution remains visible on the map.
