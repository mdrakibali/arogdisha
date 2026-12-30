# ADR-0004: Show the Map and the Way Inside Arogdisha

- **ADR Identifier:** ADR-0004
- **Title:** Show the Map and the Way Inside Arogdisha
- **Status:** ACCEPTED
- **Date:** 2026-12-25

---

## Context

The owner wants visitors to stay inside Arogdisha and to follow the way on a map, as in the Pathao app, and asked for the free OpenStreetMap. `BR-037` allowed Google Maps links only. [ADR-0003](./ADR-0003-on-device-distance.md) said the visitor's position never leaves the device.

## Decision

- `/map` shows the published places on a map drawn by MapLibre GL JS (BSD-3-Clause) with OpenStreetMap data from OpenFreeMap. Neither needs a key.
- The route, its length and its travel time come from the routing service that FOSSGIS runs at `routing.openstreetmap.de`, for car, bicycle and walking.
- During a trip the map follows the visitor, names the next turn in Bengali, asks for a new route when the visitor leaves the road, and says when they arrive.
- The travel time is labelled as approximate and without traffic.
- The browser asks for the position only after a tap. It is kept in memory. It is sent only to the routing service, and only after the visitor asks for a route. The page says so next to the button, and `/privacy` repeats it. The Arogdisha API never receives it.
- A place without a map point keeps its Google Maps link, and visitors are asked to add the point.
- The search, the list and the route sit in one small card at the bottom centre of the map (changed on 2026-12-30 at the owner's request). The list opens only on demand. How a point is chosen is in [ADR-0010](./ADR-0010-map-point-picker.md).
- The map library loads only on `/map`.

This replaces the "never sent" and the Google Maps parts of ADR-0003. The straight-line list on `/nearby` stays as it was.

## Alternatives Considered

1. **Google Maps inside the site:** good data, but it needs a paid key and shares every view with Google.
2. **Our own tile and routing server:** no outside service, but it costs money every month. It is the next step if the free service becomes too slow.
3. **Live vehicles like Pathao:** needs drivers who share their position. The project has none.

## Consequences

- Only places with a checked map point appear on the map. In the first seed these are 12 places.
- Small lanes missing from OpenStreetMap are missing from the route. Anyone can add them on openstreetmap.org.
- The web app has one more dependency, `maplibre-gl`.

## Risks

- OpenFreeMap and the FOSSGIS service are free and shared, with no promise of uptime. When they fail, the page shows a Bengali message and the list with phone numbers. The app asks for at most one automatic new route every 15 seconds.
- A wrong map point sends a patient to the wrong place. A point goes public only after a moderator approves it.

## Validation Requirements

- Browser run of the whole trip with simulated positions, on the development server and the production build. Done locally on 2026-12-25.
- A real trip in Thakurgaon on a phone.
- A look at the usage policy of both services before a public launch.
