# ADR-0003: Show Straight-Line Distance on the Device

- **ADR Identifier:** ADR-0003
- **Title:** Show Straight-Line Distance on the Device
- **Status:** PROPOSED
- **Date:** 2026-12-25
- **Partly replaced by:** [ADR-0004](./ADR-0004-in-app-map-and-routing.md)

---

## Context

Visitors want to know which hospital, clinic or pharmacy is close and how to get there. The owner asked whether the site should work like Google Maps or Pathao. `BR-037` allows Google Maps links only and forbids embedded maps and fabricated distances or ETAs.

## Decision

- `/nearby` asks for the position only after the visitor taps a button.
- The browser works out the straight-line distance from published coordinates and sorts the list by it. The label says "সোজা দূরত্ব" and explains that the road is longer.
- The position stays in memory. It is never sent to the API, logged or stored.
- A button opens Google Maps for the road, the travel time and the traffic.
- A record without a checked map point shows no distance.

## Alternatives Considered

1. **Embedded Google map with routing:** familiar, but it needs a paid key, loads slowly on mobile data and shares the visitor's position with a third party on every view.
2. **MapLibre with OpenStreetMap tiles:** no licence fee, but it needs a tile host and a routing server, and most clinics in Thakurgaon are missing from OpenStreetMap.
3. **Live tracking like Pathao:** needs drivers who run an app and share their position. The project has no such drivers.

## Rationale

The list answers "which one is near me" at no cost, and Google Maps already gives good directions on the same phone.

## Consequences

- Only records with coordinates can be sorted by distance. Collecting map points is now part of field verification.
- The distance is shorter than the road distance.

## Risks

- A wrong map point sends a patient to the wrong place. Coordinates need a source and a check in the Admin portal.
- A visitor may read the distance as road distance. The label and the help text say it is not.

## Validation Requirements

- Browser check that the position is absent from requests and from browser storage. Done locally on 2026-12-25.
- Owner approval of the wording and of the `BR-037` note.
- A field check of the published map points.
