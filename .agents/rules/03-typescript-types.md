# TypeScript and Types

- Enforce strict TypeScript; never use `any` or `@ts-ignore`.
- Start with `unknown` at unchecked boundaries and narrow with a Zod schema or `is` type predicate.
- Prefer `type` over `interface` (use `interface` only when extension is required); keep shared contracts in `types/<domain>.type.ts` and never declare component prop types inline inside component files when shared/reusable.
- Use discriminated unions for states that carry distinct payloads (e.g., `loading | empty | error | ready`).
- Use named `function` declarations for exported components, hooks, and utilities (`export default` only for framework-required App Router files).
