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

- The tour runs once on the home page and points at every main control the screen shows: the question box, the quick links, the menu entries, adding information, and the account.
- Steps are plain data in `constants/tour.constant.ts`. A step whose `data-tour` mark is not visible is left out, so phones and computers share one list.
- The help menu starts it again through `/?tour=1`.
- `localStorage` holds one flag, `arogdisha:tour-seen`. A browser that refuses storage never sees the tour by itself.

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
