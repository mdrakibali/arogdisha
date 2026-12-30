# ADR-0006: Community Posts and Volunteer Blood Donors

- **ADR Identifier:** ADR-0006
- **Title:** Community Posts and Volunteer Blood Donors
- **Status:** ACCEPTED
- **Date:** 2026-12-30

---

## Context

A directory is opened once or twice a year. The owner wants a reason to return every day, and people in Thakurgaon already look for blood and directions in scattered Facebook groups. One moderator cannot read every post before it appears, and a blood request loses its value within hours.

## Decision

Posts and comments appear at once. Three kinds of post exist: question, blood request and local notice.

- A post or comment is hidden until a moderator looks at it after three different people report it. A moderator can also hide it at any time.
- The server refuses links, phone numbers in free text, and any offer to buy or sell blood or organs (`BR-030`).
- One account can write five posts a day.
- The asker of a health question can hide their name. Only moderators see it.
- A blood request has its own phone field. The number disappears when the request is resolved or its date has passed.

A signed-in person can list themselves as a volunteer donor.

- The public list shows name, blood group and upazila, never the phone number.
- A signed-in person can open ten numbers a day, and the donor is told each time.
- A donor who gave blood in the last 120 days is not called for a new request.
- Donors can pause or remove their entry themselves.

Posts never change directory records. Those keep the rules in `BR-005` and `BR-038`.

## Alternatives Considered

1. **Approve every post first:** safest, but a blood request would wait for the owner.
2. **Show donor numbers openly:** faster to call, but the list would be copied by brokers.
3. **WebSockets:** instant, but costly for the expected use. The page asks for news every few seconds while it is open.

## Consequences

- Migration `0014` adds `blood_donors`, `donor_contact_views`, `community_posts`, `post_comments`, `post_helpful_marks`, `community_reports`, `notifications` and `saved_items`.
- The privacy page describes what is stored for each feature.

## Risks

- A harmful post can be seen before three people report it. Someone has to look at `/community` in Admin every day.
- A caller can still ask a donor for money after the call starts. The pages say that buying and selling blood is illegal.

## Validation Requirements

- PostgreSQL tests for limits, reports, hidden names, donor numbers and moderation. Passed locally on 2026-12-30.
- A browser run with two accounts: donor joins, request is posted, donor is notified, comment arrives, number is opened. Done locally on 2026-12-30.
