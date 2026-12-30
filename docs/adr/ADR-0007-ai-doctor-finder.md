# ADR-0007: Suggest a Medical Department with Workers AI

- **ADR Identifier:** ADR-0007
- **Title:** Suggest a Medical Department with Workers AI
- **Status:** ACCEPTED
- **Date:** 2026-12-30 (widened from doctors to every service the same day, at the owner's request)

---

## Context

Many patients do not know which specialist to see, and brokers profit from that. The owner wants people to describe a problem and be led to a suitable doctor, using Cloudflare Workers AI.

## Decision

`/assistant` ("AI সার্চ", also the first box on the home page) finds the service a person describes in their own words. It is not a chat and gives no diagnosis, medicine or dose.

1. Fixed rules run first. Signs such as chest pain, unconsciousness or poisoning lead straight to 999 and the emergency department without asking the model.
2. Otherwise `@cf/google/gemma-4-26b-a4b-it` picks up to three departments from our own list through a JSON schema, and writes a short summary, steps and questions for the doctor.
3. The server drops lines that name a medicine or dose, and shows only published doctors from our directory.
4. When the model is slow, missing or unusable, word rules choose the need and the department. This includes the rest of a day on which the free daily allowance is used up (first seen on 2026-12-30; it starts again at 06:00 Bangladesh time). The model stays on for every kind of question; the owner decided this on 2026-12-30.
5. The model also names the need: doctor, test, blood, ambulance, pharmacy, place or other. For everything except a health problem the text on the page is written by us, and tests, places and doctors come only from our directory search.
6. Text that is not about health care, or that nobody can understand, gets the topic "other": the page says so and shows example questions. No department is suggested unless a problem is described.

The text is not stored or logged. Limits are 6 questions a minute per person and 20 a minute in total.

## Alternatives Considered

| Model | Seconds | Neurons per answer |
| --- | --- | --- |
| Gemma 4 26B, reasoning off | about 3 | about 7 |
| Llama 4 Scout | 5–8 | about 27 |
| Llama 3.3 70B | 16 | about 131 |

Measured on 2026-12-25. At 7 neurons, the 10,000 free daily neurons cover about 1,400 answers.

A free chat agent was left for after launch. It needs review by a doctor and a record of wrong answers first.

## Risks

- The model can suggest the wrong department. The page says so and asks the reader to decide with a doctor.
- The emergency rules cannot know every wording. A doctor should read the list in `triage-rules.ts` before a wide launch.

## Validation Requirements

- Unit tests for emergency words, medicine filtering, the department list and the fallback. Passed locally on 2026-12-30.
- A review of the rules and 50 sample answers by a doctor. **Not done.**
