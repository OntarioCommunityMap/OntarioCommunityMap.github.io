# Ontario municipal fire station coverage plan

This is the working plan for extending the independent directory beyond its initial Toronto, Hamilton, Peel and Durham launch. The source of truth for progress is [`src/data/coverage.json`](../src/data/coverage.json), generated from [Ontario's municipality roster](https://data.ontario.ca/dataset/municipalities) and [`data/coverage-reviewed.json`](../data/coverage-reviewed.json). The register has 414 lower and single-tier municipalities; 138 currently have reviewed station lists. An unreviewed municipality must never be described as having no stations.

## Order of work

| Stage | Municipalities or areas | Why now | Exit condition |
| --- | --- | --- | --- |
| 1. Close nearby gaps | Oakville; confirm Vaughan Station 7-12's opening; maintain the reviewed York, Niagara and Waterloo lists | Resolve known source and current-status questions in existing areas | Each municipality has reviewed stations or a sourced shared-service/no-station status |
| 2. Add connected southern areas | Muskoka, Oxford, Perth and Middlesex; finish Wellington and Dufferin questions | Extend the map from the Greater Toronto Area through central and southwestern Ontario | Source, station count and map position reviewed per municipality |
| 3. Work through eastern Ontario | Counties around Ottawa, Kingston, Peterborough and the St. Lawrence corridor | Fill the large gap between the current Ottawa and Greater Toronto Area coverage | Each lower/single-tier municipality reconciled against its fire-service operator |
| 4. Work through southwestern Ontario | Essex, Chatham-Kent, Lambton, Middlesex, Oxford, Elgin, Huron, Bruce, Grey and neighbouring areas | Cover cities and rural/volunteer services together | Municipal roster entries and cross-boundary service arrangements reconciled |
| 5. Work through northern Ontario | Districts including Algoma, Cochrane, Kenora, Manitoulin, Nipissing, Parry Sound, Rainy River, Sudbury, Thunder Bay and Timiskaming | Smaller municipalities and shared services require individual review | Every northern roster entry has evidence and an explicit status |
| 6. Provincial audit | All 414 municipalities | Catch changes, duplicates, missing stations and misleading coverage claims | No `not_reviewed` entries; source dates, counts and locations rechecked; attribution complete |

Stages 2–5 are a research order, not a claim that every municipality has its own fire department or station. The next concrete investigations include the remaining Moorefield, Clifford and Grand Valley coordinates, Oakville's reusable station source, Vaughan Station 7-12 and New Tecumseth Station 4's operating status, and unresolved addresses or relocations in Amherstburg, Central Elgin, Southwold and Stone Mills. Simcoe's Fire Hall layer has now been confirmed as downloadable open data in its public portal metadata. Specific evidence and pending questions are retained in `data/station-expansion-review-notes.json` and included in the generated review queue. A useful source is a municipal or regional open-data layer with clear licence terms, or a current official station list whose addresses can be mapped with an attributable geocoder.

## Per-municipality review

1. Identify the fire-service operator and whether it serves neighbouring municipalities. Record the physical municipality separately from the operator and service area when these differ.
2. Find the current official station list and a reusable GIS layer where possible. Record its URL, licence or terms, retrieval date and station count.
3. Exclude planned, closed, administration-only and training-only sites. Include a training site only if an official source confirms it is also an operating response station.
4. Compare names, station numbers and addresses across the official list and GIS layer. Resolve duplicates and missing points manually.
5. Use published point geometry where available. Otherwise geocode the published address, save the lookup result and mark the coordinate as an address match or approximate. Directions must use the published address.
6. Add source data to `data/`, a normalized mapping in `scripts/build-stations.mjs`, and a reviewed entry with an expected station count in `data/coverage-reviewed.json`. For a municipality served elsewhere or with no station, add a distinct, sourced coverage status before marking it reviewed; do not invent a station.
7. Run `npm run data:build`, `npm run data:check` and `npm run build`. Check the area filter, search results, cluster count, mobile layout and one station detail in the browser.

## Data and app scaling

- Keep source snapshots and the human review manifest in the repository. A GIS refresh must flag changed counts for review rather than silently publish them.
- The latest import records `operator` and `physicalMunicipality` separately, including Central York Fire Services' Aurora and Newmarket stations. Add explicit `serviceMunicipalities` and sourced shared-service coverage statuses before counting municipalities served by a station elsewhere. Do not duplicate a physical station across municipalities.
- Keep the current static architecture while data and search remain responsive. When the province-wide JSON becomes costly to download, split static station files by area and load them on demand; Mapbox can continue clustering points in the browser. A backend is only justified for frequent live updates, public submissions, or server-side spatial search.
- Show progress as municipalities reviewed out of 414, with clear `not_reviewed` states. A station count alone is not a coverage measure.
- Refresh and audit the source snapshot before presenting the directory as current or province-wide complete. This is a discovery map, not an emergency service.

## Progress — 22 December 2026

The 22 December snapshot contained 360 stations in 30 reviewed municipalities. That batch added Kitchener, Waterloo, Cambridge, London, Kingston, Quinte West, Norfolk County, Welland, Thunder Bay and Kawartha Lakes (90 stations).

The 2024/2025 Ontario Broader Public Sector facility reports have been downloaded and extracted into [`data/ontario-bps-fire-station-candidates.json`](../data/ontario-bps-fire-station-candidates.json). Its 1,216 distinct property records are historical discovery candidates, not confirmed current stations. Candidate ownership maps to 301 roster municipalities. County of Huron and County of Northumberland records need individual operator/physical-municipality review. Do not treat absent reporting as absent fire coverage.

[`data/station-expansion-backlog.json`](../data/station-expansion-backlog.json) records the review status and linked candidate IDs for every roster municipality. Continue reconciling candidates against current municipal station lists, excluding closed and training-only sites and resolving old addresses before publishing points. GIS discovery snapshots in `data/station-sources/` also include unreviewed county records; their presence does not establish current station coverage or reuse permission.

## Progress — 23 December 2026

Added 177 stations across another 44 municipalities. That snapshot contained 537 stations in 74 municipalities across 26 areas. Waterloo's seven and Niagara's twelve municipality lists have all been reviewed. York's nine are represented, with Vaughan Station 7-12's operating status still pending. See the [import report](fire-station-import-2026-12-23.md) for counts, sources, exclusions and the two new approximate pins.

At that snapshot, 340 municipality lists still needed review. These counts describe the research queue, not the number of missing stations. Shared services, closed sites and municipalities with no physical station must still be reconciled. Ontario coverage remains incomplete.

## Progress — 23 December continuation

Added 123 more stations in 51 municipalities, bringing that snapshot to 660 stations in 125 municipalities across 31 areas. The [continuation report](fire-station-import-2026-12-23-continuation.md) records sources, corrections and exclusions. Simcoe's 18 municipality lists and the seven SDG/Cornwall lists are represented. New Tecumseth Station 4 remains excluded pending an unambiguous opening confirmation.

That snapshot had 289 unreviewed municipalities: 191 with facility candidates and 98 still needing a source. Mapleton, Minto and Grand Valley's six-station draft is retained separately until its last three coordinates are resolved. It is not included in the published count. Joint-service halls are recorded by physical municipality and separate operator; Inter-Township Fire Department is published once in Owen Sound, while Georgian Bluffs still needs an explicit shared-service coverage status.

## Progress — Muskoka and Oxford

Added 44 stations across 13 municipalities, bringing the current layer to 704 stations in 138 municipalities across 33 areas. All six Muskoka municipality lists and seven Oxford municipality lists are represented. Ingersoll remains pending while its Mutual Street/Wilson Street address conflict is reconciled. The [batch report](fire-station-import-2026-12-23-wave3.md) records corrections, coordinate limitations, source licences and the future Muskoka Lakes seven-station transition.

The queue now has 276 unreviewed municipality lists: 178 with historical facility candidates and 98 still needing a source. Continue with Perth, Middlesex and Huron, then the remaining eastern and northern lists. Moorefield, Clifford and Grand Valley still need accepted pins; do not import the rejected wrong-street and wrong-community lookups.
