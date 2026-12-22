---
name: backend-api-development
description: Add or change an Arogdisha Hono API module, route, service, repository, or contract with correct layering, authorization, envelope, transactions, and tests. Use for any change under apps/api, packages/contracts, or packages/api-client.
---

# Backend API Development — Arogdisha

## Activation & Required Inputs
- **Activate when:** Adding/changing a route, module, middleware, auth rule, contract schema, or api-client method.
- **Inputs:** The requirement (`FR-*`/`BR-*`), `docs/backend/API_ROUTES.md`, `docs/backend/FRONTEND_API_MAPPING.md`, and the closest existing module (e.g., `apps/api/src/modules/reviews/`, `doctors/`).
- **Authoritative Rules:** `.agents/rules/06-api-contracts.md`, `07-security-privacy.md`, `13-healthcare-data-moderation.md`, `18-backend-architecture.md`, `19-database-migrations.md` (if schema changes).

## Step-by-Step Execution
1. **Scope the change:** Confirm it is inside an owner-approved task. Do not edit `apps/web` or `apps/admin` and do not start frontend integration. No Complaints module.
2. **Contract first:** Add/modify Zod schemas and inferred types in `packages/contracts/src/{validators,types}` (strict objects, nullable prices, `source`/`lastVerifiedAt`/`isStale` where applicable). Export through `src/index.ts`; add a contract test in `packages/contracts/tests/`.
3. **Schema (if needed):** Follow `database-migrations` skill before writing queries.
4. **Module files** under `apps/api/src/modules/<module>/`: `*.validation.ts` (query/params), `*.repository.ts` (Drizzle only), `*.service.ts` (rules, ownership, delegation, transaction), `*.controller.ts` (`catchAsyncWithDb`, `sendResponse`/`sendPaginatedResponse`), `*.routes.ts` (`createRoute` with `createApiResponseSchema`/`createPaginatedApiResponseSchema`/`createErrorResponseSchema`). Register the router in `src/routes/v1/index.ts` (or `modules/admin/routes.ts`).
5. **Authorize:** choose `optionalAuth` (public + optional identity) or `requireAuth`, then `requireRole`/`requirePermission`; in the service enforce ownership/scoped delegation/status and published-parent checks. Writes by cookie sessions are origin-checked automatically; keep it that way.
6. **Map responses explicitly** (whitelist fields; parse with the contract schema). Never spread a DB row.
7. **Multi-write = one transaction**, including the `audit_events` insert for moderation/role/publication actions.
8. **api-client:** add the typed method in `packages/api-client/src/` with a test in `packages/api-client/tests/`.
9. **Tests** in `apps/api/tests/` using `app.request()`: success, validation error (envelope `{error:{code,message,details}}`), 401, 403 (role), 403 (not owner), suspended user, unpublished parent, pagination `meta`. Use existing `tests/helpers` and `tests/fixtures`.
10. **Docs:** update `docs/backend/API_ROUTES.md` and `API_CONTRACTS.md` for route/shape changes (owner-owned progress files are updated by the main task owner).

## Error, Verification & Deliverables
- **Fallback:** If the requirement needs a new envelope shape, bilingual messages, or a new table not in `docs/backend/DATABASE_SCHEMA.md`, stop and ask for an owner decision.
- **Verify (exact commands):** `npm run lint`, `npm run typecheck`, `npm test -w @arogdisha/contracts -w @arogdisha/api-client -w @arogdisha/api`, `npm run build -w @arogdisha/api`, `npm run format:check`. Never report unrun checks as passed.
- **Deliverables:** Contract + module + api-client changes, tests, doc updates, and a handoff to `reviewer`, `security-reviewer`, then `verifier`.
