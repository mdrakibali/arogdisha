# ADR-0010: Pick a Place by Name or on the Map

- **ADR Identifier:** ADR-0010
- **Title:** Pick a Place by Name or on the Map
- **Status:** ACCEPTED (implemented locally)
- **Date:** 2026-12-30

---

## Context

A place shows on our map only when its latitude and longitude are known. The forms asked for a Google Maps link. Most visitors do not know how to get one, and short links hold no coordinates.

## Decision

One field, `MapPointField` in `packages/ui`, gives three ways to set the point:

1. Write the name and press a result. The search uses Photon (`photon.komoot.io`), which runs on OpenStreetMap data and accepts Bangla and English. Results are limited to Thakurgaon district.
2. Tap the map or drag the pin.
3. Press "আমি এখন এখানেই আছি" while standing at the place.

- The person never sees numbers. The chosen point is sent in the existing `googleMapsUrl` field as `https://www.google.com/maps?q=lat,lng`, so the API, the database and older submissions stay as they are.
- Web contributions, corrections and the Admin facility form share the field. The Admin review shows the chosen point on a small map.
- The point is optional, because many small places cannot be found by name. A place without one stays in every list and is only missing from the map.
- The map library loads only when the map opens. The same button closes it again.
- Common Banglish spellings such as "haspatal" are changed to the spelling of the map. When the whole name finds nothing, the search runs once more without words like "clinic".
- A search ends after seven seconds with a message and a retry button.

## Alternatives Considered

1. **Google Places:** needs a key and a billing account.
2. **Nominatim:** its policy forbids search while typing, and it found fewer local names in our comparison.
3. **Latitude and longitude inputs:** visitors do not know these numbers.

## Consequences

- The typed name goes from the browser to Photon. The privacy page says so.
- Places without a stored point still open Google Maps for directions.

## Risks

- Photon is a free public service without a promise of uptime. When it fails, the map and the present location still work.
- Many small clinics are not on OpenStreetMap. The map is then the way to set the point.

## Validation Requirements

- Unit tests for reading results and for the stored link.
- A browser run at 390 and 1366 px on the contribution form. Done locally on 2026-12-30.
