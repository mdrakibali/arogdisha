# Validation with Zod

- Validate all structured inputs, query parameters, and API boundary payloads with Zod (`safeParse` at unchecked boundaries) in `validators/<domain>.validator.ts`.
- Enforce validation on **both** client and server for any mutation (contributions, corrections, reviews, complaints, admin edits).
- Enforce nullable pricing (`amount: number | null` — never coerce missing prices to `0`) and controlled category/specialty enums.
- Present clear Bengali validation feedback beside the relevant field (`aria-describedby` / `aria-live="polite"`) on public forms, and clear English feedback in Admin.
