# Healthcare Data, Privacy and Moderation Guardrails

Canonical rules derived from `docs/02-requirements/BUSINESS_RULES.md` (`BR-001`–`BR-037`):

- **Scope & Independence:** Initial operational scope is **Thakurgaon district only**; Arogdisha is an independent civic transparency service, never an official government hospital system.
- **Auth & Access:** Anonymous public browsing without login; **Google Authentication** required for contributions, corrections, reviews, and complaints.
- **Doctors & Chambers:** Controlled specialty categories only (`BR-031`); one doctor identity supports multiple independent chambers, each with its own weekly days, time slots, fees, contacts, source, and verification history (`BR-014`).
- **Clinics, Diagnostics & Blood Banks:** Clinics/diagnostics support multiple services, comparable sourced tests, and prices (`Unavailable` never `0`). Blood banks publish transfusion-related services, tests, and service fees only—**blood sales are strictly prohibited** (`BR-030`).
- **Directions:** External Google Maps direction links only—**never embed maps or display fabricated distances or ETAs** (`BR-037`).
- **Contributions & Live Records:** Top-level contribution categories are strictly `doctor`, `clinic/diagnostic`, `blood bank`, `pharmacy`, `ambulance`, and `corrections` (chamber schedules and test prices are edited contextually under their parent entity, `BR-032`). Current published records remain unchanged while proposed edits await approval (`BR-033`).
- **Ratings, Reviews & Complaints:** Public ratings for doctors, clinics, and blood banks must be calculated from **`APPROVED` reviews only** (`BR-035`). Reviews and complaints must use separate submission, visibility, and moderation workflows (`BR-036`).
- **Zero Fabrication & Privacy:** Never fabricate prices, schedules, availability, reviews, or verification claims. Never collect patient medical records, NID numbers, or unnecessary PII; never provide medical diagnosis or prescriptions.
