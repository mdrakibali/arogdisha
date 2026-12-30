# ADR-0011: Two Roles, and Low-Risk Changes That Publish After Three Days

- **ADR Identifier:** ADR-0011
- **Title:** Two Roles, and Low-Risk Changes That Publish After Three Days
- **Status:** ACCEPTED
- **Date:** 2026-12-30

---

## Context

The owner is the only person who reviews. Until now a submission nobody looked at waited for ever. The roles `TRUSTED_CONTRIBUTOR`, `VERIFIER` and `MODERATOR` and their delegations were built for a team that does not exist. The owner asked for two roles and for waiting work to publish by itself.

## Decision

**Roles.** Only `USER` and `ADMIN` remain. Migration `0017` drops `role_delegations` and turns every other role into `USER`.

**Publishing.** A cron trigger runs `publishWaiting` every hour. It publishes what has waited three days when all of this is true:

| Kind | Publishes after three days | Always waits for an admin |
| --- | --- | --- |
| Chamber | Days and times only | Phone, fee, address, name |
| Clinic, hospital, pharmacy | Opening hours only | Phone, address, map point, prices, services |
| Review | Plain text | Text with a link, a long number, an insult or an accusation |
| Blood bank, doctor, new record | Never | Everything |

- The account was at least three days old when it sent the text, and it is active.
- Nobody voted "no", and no admin has already decided on it.
- The record has not changed since the proposal was written.

Two people who agree still publish a chamber time at once ([ADR-0005](./ADR-0005-community-confirmed-times.md)).

**What the visitor sees.** The new value appears without a label about who gave it, as the owner asked. The record stays `NEEDS_REVERIFICATION`. This replaces the source line in ADR-0005.

**Own entries.** An admin may approve or reject what they sent in themselves, because there is only one admin and they can edit the same record directly. Their own reviews stay closed to them.

**Undo.** The audit log keeps the old value. Admin lists these records under "নিজে থেকে প্রকাশিত". `POST /api/v1/admin/contributions/{id}/undo` puts the old value back and answers 409 when the record has changed since. A review is taken down with the existing reject action.

## Alternatives Considered

1. **Publish everything after three days:** a broker could insert a phone number and only has to wait.
2. **Keep the unused roles:** more code and more ways to grant access by mistake.

## Consequences

- An admin who is away for a week finds hours, times and plain reviews published, and the risky work still waiting.
- The text check is a word list. It holds some harmless reviews and can miss a new insult.

## Risks

- One settled account can publish a wrong time by waiting three days. The admin hears about it in the bell and can undo it. The page asks patients to phone first.

## Validation Requirements

- `apps/api/tests/postgres-auto-publish.test.ts` covers the waiting time, new accounts, held fields and texts, votes, earlier decisions and undo. Passed locally on 2026-12-30.
- A browser run of the cron handler, the Admin lists and undo. Done locally on 2026-12-30.
- A look at the published list after the first month in use.
