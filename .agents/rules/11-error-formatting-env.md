# Code Quality, Formatting, Security and Environment

- Run formatting in check mode, ESLint, typecheck, and relevant tests before reporting completion; never claim unexecuted checks passed.
- Present expected errors with non-technical Bengali user-facing messages and a retry path; never leak stack traces or internal database/server details.
- Never expose, log, or commit API keys, OAuth secrets, signing keys, database credentials, or `.env` files.
- Enforce server-side authentication, RBAC (`User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`), and resource ownership on all mutations and restricted queries.
- Never expose server-only logic or internal admin routes to public client bundles.
