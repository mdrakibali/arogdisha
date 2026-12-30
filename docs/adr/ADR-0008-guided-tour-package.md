# ADR-0008: Guide Newcomers with driver.js

- **ADR Identifier:** ADR-0008
- **Title:** Guide Newcomers with driver.js
- **Status:** ACCEPTED (implemented locally)
- **Date:** 2026-12-30

---

## Context

Many visitors use a health website for the first time and do not know where to press. The first version was our own welcome card with a page of steps. The owner did not want a home-made guide and asked for a package that points at the real buttons.

## Decision

Use `driver.js` 1.14 (MIT, no dependencies) in `apps/web`.

- The tour opens on the home page for a newcomer and points only at what they need first: the question box, the quick links, doctors, blood, the donor card, help or the menu, and the account. Seven steps show on a computer and five on a phone.
- Steps are plain data in `constants/tour.constant.ts`. A step whose `data-tour` mark is not visible is left out, so phones and computers share one list.
- The help menu starts it again through `/?tour=1`.
- `localStorage` holds one flag, `arogdisha:tour-closed`. The X, the Esc key and the last step set it to `true`, and the tour never opens by itself again. A browser that refuses storage never sees the tour by itself.
- A server cookie with an account column was built first and removed before release: it needed the API for a small thing, and a failed call showed the tour again.
- A tap beside the box does nothing, because it is most often a mistake.

## Alternatives Considered

1. **react-joyride:** larger, and it needs React state for each step.
2. **intro.js:** AGPL, which does not suit this project.
3. **Our own card:** rejected by the owner.

## Consequences

- The script loads only when the tour starts. Its small stylesheet loads with the home page.
- The popover uses our colours and Bengali font through `app/globals.css`.

## Risks

- A changed or removed `data-tour` mark drops its step without an error.

## Validation Requirements

- A browser run at 390 and 1366 px: the tour opens once, stays closed on the next visit, and opens again from the menu. Done locally on 2026-12-30.
