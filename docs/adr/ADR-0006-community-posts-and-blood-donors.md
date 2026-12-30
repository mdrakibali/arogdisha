# ADR-0006: Community Posts and Volunteer Blood Donors

- **ADR Identifier:** ADR-0006
- **Title:** Community Posts and Volunteer Blood Donors
- **Status:** ACCEPTED
- **Date:** 2026-12-30 (donor numbers opened to everyone the same day, at the owner's request)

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

- Joining needs a Google login. The public list shows name, Google profile photo, blood group and upazila.
- Anyone can open a donor's number without a login, one donor at a time. The list itself never carries numbers, and one address can open 20 a minute.
- The donor form says that the name, photo and number are public.
- When a signed-in person opens a number, the donor is told, at most once a day for each person.
- A donor who gave blood in the last 120 days is not called for a new request.
- Donors can pause or remove their entry themselves, and can hide their Google photo.

People hear about each other's acts in the bell, by name:

- The author hears who commented and who liked. A like is told once, also when it is taken back and given again.
- Everyone who commented earlier hears about a new comment, up to the 50 latest people.
- Unread notices about the same person and post are joined. Nobody hears about their own acts. A hidden asker stays "প্রশ্নকারী" in notices too.

Staff hear about work in the same bell. Every active moderator and admin is told when a submission, a review or a reported text starts to wait, and nobody is told about their own act. Unread notices about the same queue are joined. The line leads to `/staff/<queue>` on the web, which redirects to Admin. Authors hear when their post or comment is hidden and when their review is decided.

Posts never change directory records. Those keep the rules in `BR-005` and `BR-038`.

## Alternatives Considered

1. **Approve every post first:** safest, but a blood request would wait for the owner.
2. **Ask for a login before showing a number:** the first version. It slowed people down in an emergency, so the owner dropped it.
3. **WebSockets:** instant, but costly for the expected use. The page asks for news while it is in view: comments every 8 seconds, the feed every 10, a single post every 15 and the bell every 20.

## Consequences

- Migration `0014` adds `blood_donors`, `donor_contact_views`, `community_posts`, `post_comments`, `post_helpful_marks`, `community_reports`, `notifications` and `saved_items`.
- Migration `0015` adds `blood_donors.show_photo`.
- The privacy page describes what is stored for each feature.

## Risks

- A harmful post can be seen before three people report it. Someone has to look at `/community` in Admin every day.
- Someone patient can still copy the numbers one by one. A donor can pause or remove their entry at any time.
- A caller can still ask a donor for money after the call starts. The pages say that buying and selling blood is illegal.

## Validation Requirements

- PostgreSQL tests for limits, reports, hidden names, donor numbers and moderation. Passed locally on 2026-12-30.
- A browser run with two accounts: donor joins, request is posted, donor is notified, comment arrives, number is opened. Done locally on 2026-12-30.
