# ADR-0005: Publish Chamber Times That Local People Confirm

- **ADR Identifier:** ADR-0005
- **Title:** Publish Chamber Times That Local People Confirm
- **Status:** ACCEPTED _(source line, waiting time and roles changed by [ADR-0011](./ADR-0011-publish-after-three-days.md))_
- **Date:** 2026-12-25

---

## Context

The owner is the only moderator and cannot check every submission in time. Chamber times change often, and an old time costs a patient a wasted journey. `BR-005`, `BR-006` and `BR-033` required a moderator for every change.

## Decision

A proposal that changes only the days and times of a chamber may go public without a moderator:

- Two other signed-in people must agree. One is enough when the author has five or more contributions that a moderator approved.
- One "no" leaves the proposal to a moderator.
- An account can vote after three days, once per proposal, and never on its own proposal. Editing the proposal starts the count again.
- While it waits, the doctor page shows the old time and the proposed time side by side.
- The new time stays `NEEDS_REVERIFICATION`. The page does not say who gave it.
- The audit log keeps the previous times under `CONTRIBUTION_COMMUNITY_APPROVED`, so a moderator can put them back.

Phone numbers, names, degrees, fees, prices, map points and new records still need a moderator. A broker could use those fields to insert their own number.

## Alternatives Considered

1. **Publish at once, like Wikipedia:** fast, but one false phone number can send a patient to a broker.
2. **Moderator only:** safest, but changes wait until the owner has time.

## Consequences

- `contribution_votes` stores one row per person and proposal (migration `0013`).
- `GET /api/v1/contributions/open` is public and returns neither the author nor the source note.

## Risks

- Three people who work together can publish a wrong time. The effect is limited to days and hours, and the page asks patients to phone first.

## Validation Requirements

- PostgreSQL tests for the vote count, the "no", the author, a new account and an edited proposal. Passed locally on 2026-12-25.
- A browser run with three accounts. Done locally on 2026-12-25.
- A review of the audit log after the first month in use.
