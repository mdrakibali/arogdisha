# Module Map & Shared Packages — Arogdisha

## 1. `apps/api` Structure
- `src/index.ts`: Cloudflare Worker `fetch` entrypoint.
- `src/app.ts`: Hono `OpenAPIHono` composition, global middleware, `/health`, `/api`, `/openapi.json`, `/reference`.
- `src/config/`: Zod-validated runtime configuration (`env.config.ts`).
- `src/routes/`: API versioning (`/api/v1`) and health/readiness routes.
- `src/middleware/`: `requestLogger`, `corsMiddleware`, `bodyLimit`, `dbMiddleware`, `errorHandler`, `defaultHook`, `turnstile`.
- `src/db/`: `client.ts` (request-scoped `pg` + Drizzle), `seed.ts`, and `schema/*` (32 tables: 31 MVP + Better Auth `jwks`).
- `src/modules/`: Domain modules added in Phases 05–08 (`routes -> controller -> service -> repository`).
- `src/utils/`: `apiError`, `apiResponse`, `catchAsync`, `date`, `logger`, `paginate`, `pick`, `query`, `r2`.
- `src/validators/`: Shared API parameter/query Zod schemas (`common.validator.ts`).

## 2. Shared Packages (`packages/*`)
- `@arogdisha/contracts`: Zod v4 schemas, inferred mutable DTOs, enums, and Bangla error contract.
- `@arogdisha/utils`: Runtime-neutral helpers (`toBengaliNumber`, `buildGoogleMapsDirectionsUrl`, `generateSlug`).
- `@arogdisha/api-client`: Typed HTTP client foundation for `apps/web` and `apps/admin` (zero DB/auth internals).
- `@arogdisha/ui`, `@arogdisha/design-tokens`, `@arogdisha/mock-api`: Web-only UI primitives, CSS tokens, and mock adapters.

