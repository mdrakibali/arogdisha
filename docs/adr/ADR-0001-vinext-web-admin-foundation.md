# ADR-0001: Use ViNext for the Web/Admin Foundation

- **ADR Identifier:** ADR-0001
- **Title:** Use ViNext for the Web/Admin Foundation
- **Status:** ACCEPTED
- **Date:** 2026-12-17

## Context

Phase 04B needs a shared Web/Admin frontend foundation without beginning Figma page implementation. Arogdisha uses npm Workspaces and Turborepo, and the project owner specified Zentonest as the ViNext reference and asked to stop extended PoCs and Next.js/OpenNext fallback testing. This phase only needs to establish local production build and server-rendered runtime compatibility; Cloudflare production deployment belongs to a later phase.

## Decision

Use ViNext with Vite for `apps/web` and `apps/admin`. The apps use the Next-style App Router, `@vitejs/plugin-rsc`, Tailwind CSS v4, and shared workspace packages. Use Zentonest's ViNext setup as the reference. Do not add a Next.js/OpenNext fallback or Cloudflare deployment adapters to this foundation.

## Alternatives Considered

1. **ViNext with Vite (selected):** Aligns with the owner's Zentonest reference. Both applications pass production build and local SSR preview checks with the required RSC plugin.
2. **Next.js with OpenNext:** Not tested; retains a separate compatibility/deployment path and adds unnecessary investigation absent a ViNext blocker.
3. **Plain Vite React apps:** Simpler runtime, but does not preserve the selected Next-compatible App Router model.

## Rationale

The local build and runtime gates required for Phase 04B passed for both apps. The ViNext route avoids additional fallback work while keeping Web and Admin on a common framework. Workspace dependencies stay explicit, and the shared contracts/mock adapter remain independent of framework runtime APIs.

## Consequences

- Web and Admin use one ViNext/Vite pattern and share UI, design tokens, contracts, and mock API workspaces.
- Future Cloudflare deployment support still requires an adapter/runtime decision and verification; this ADR does not claim production deployment compatibility.
- Android, backend, database, auth, and Figma page implementation are outside this decision.

## Risks

- npm audit reports four moderate runtime dependency advisories involving ViNext and its transitive dependencies. No critical or high advisories remain after updating Vitest to the available security-fixed release. These warnings are non-blocking for this local foundation and should be revisited before production deployment.
- Cloudflare Worker deployment and edge-specific behavior remain unverified.

## Validation Requirements

- `npm run build` completes for Web and Admin.
- Production preview for each app returns HTTP 200 and server-rendered app content.
- Shared contracts and mock API tests validate mock payloads using the production Zod schemas.

## Related Documents

- [PROJECT_CONTEXT.md](../../PROJECT_CONTEXT.md)
- [PROJECT_ROADMAP.md](../../PROJECT_ROADMAP.md)
- [Monorepo architecture](../04-engineering/MONOREPO_ARCHITECTURE.md)
