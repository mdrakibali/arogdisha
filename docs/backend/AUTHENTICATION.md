# Authentication Architecture — Arogdisha

- **Status:** `IMPLEMENTED — Phase 05, repaired in Phase 09C`
- **Installed server:** `better-auth@1.7.30` on Hono / Cloudflare Workers. Protocol responses from `/api/auth/*` stay unwrapped.
- **Provider:** Better Auth (`better-auth@^1.7.30`) with Drizzle PostgreSQL adapter & **Google OAuth**.
- **Base Path:** `/api/auth/*` (protocol passthrough — preserves `Set-Cookie` and OAuth redirects).
- **Google Callback URLs:** local development uses `http://127.0.0.1:8787/api/auth/callback/google` (the Web defaults and `.dev.vars.example` use `127.0.0.1`; `http://localhost:8787/api/auth/callback/google` is valid only if every local origin is switched to `localhost`), and `https://api.arogdisha.app/api/auth/callback/google`. Select one local hostname per flow and use it for all three development origins. Add the staging callback for its owner-confirmed API hostname.

---

## 1. Google OAuth & Session Flow

```mermaid
sequenceDiagram
    participant U as Citizen / Admin Browser
    participant FE as Web / Admin (Better Auth Client)
    participant API as apps/api (/api/auth/*)
    participant G as Google OAuth
    participant DB as Neon PostgreSQL

    U->>FE: Click Google Sign-In
    FE->>API: POST /api/auth/sign-in/social (provider=google, callbackURL)
    API->>G: Redirect with OAuth state & minimal scopes (openid email profile)
    G-->>U: Consent & Google Login
    G->>API: GET /api/auth/callback/google?code=...&state=...
    API->>DB: Create or find verified Google user and issue session
    API-->>FE: Set-Cookie (HttpOnly, SameSite=Lax, Secure in prod) + Safe Redirect
```

---

## 2. Session, Cookie, Bearer, and JWT
- **Host-only cookies:** `httpOnly: true`, `sameSite: "lax"`, `path: "/"`. `secure` follows `BETTER_AUTH_URL` (`https` in staging and production). Cookies are not set for a parent domain.
- **No stale role cache:** `cookieCache` is disabled. Authorization re-reads the current user role and status.
- **Redirect allowlist:** `callbackURL`, `errorCallbackURL`, and `newUserCallbackURL` must be a safe root-relative path, the API origin, or an exact trusted Web, Admin, or configured native callback. Matching uses parsed origins, not string prefixes. Encoded `//`, unexpected protocols, and embedded credentials are rejected.
- **One credential per request:** A cookie and an `Authorization` header together return `400`. Three-segment bearer values are treated as ES256 access JWTs. Other bearer values are signed Better Auth session credentials.
- **JWT:** `GET /api/auth/token` issues a 300-second ES256 JWT (`iss` = API origin, `aud` = `<origin>/api/v1`, `sub` = user id, `sid` = session id). `GET /api/auth/jwks` publishes public keys only. Application routes verify the signature, issuer, audience, lifetime, not-before, signing key, and the live session. Logout, revocation, expiry, and suspension reject the token. Role claims are not trusted; the database role is used.
- **Browser token header:** `set-auth-token` is removed from auth responses so browser JavaScript cannot read the signed session. Web and Admin keep using the HttpOnly cookie.
- **Same-site deployment:** Web, Admin, and API should stay on one registrable site so `SameSite=Lax` cookies are sent. Do not use wildcard CORS with credentials.
- **Verified accounts and key lifecycle:** Google profiles without a verified email are rejected. Better Auth rotates signing keys every 30 days and retains a 10-minute public-key grace period. Account linking remains disabled.

---

## 3. Secure Super-Admin Provisioning
- Public registration and `databaseHooks` always force `role = "USER"` and `status = "ACTIVE"`.
- Initial `ADMIN` provisioning uses the operator-controlled CLI script `apps/api/scripts/provision-admin.ts` (`PROVISION_ADMIN_EMAIL=... tsx scripts/provision-admin.ts`), which verifies an existing Google-authenticated account and records an `ADMIN_PROVISIONED` row in `audit_events`.

---

## 4. Reference backend comparison

`yourcr-backend` at `18e96373` uses Better Auth with the Drizzle PostgreSQL adapter, Google as a social provider, and the official bearer plugin. Its bearer credential is a signed database session, not a JWT. Arogdisha keeps that session model and adds the official JWT plugin for short-lived access tokens.

Arogdisha keeps host-only cookies, OAuth state checks, Google-only sign-in, and account linking disabled. The native handoff uses the existing Better Auth session and requires a verified app link. See [mobile authentication](./MOBILE_AUTHENTICATION.md).

---

## 5. Deployed session topology

The API Worker answers on three hosts in production, set by `routes` in `apps/api/wrangler.jsonc`:

| Host | Used by |
| --- | --- |
| `arogdisha.app/api/*` | Web, in the browser and on the server |
| `admin.arogdisha.app/api/*` | Admin |
| `api.arogdisha.app` | Mobile |

`resolveSessionOrigin` takes the request's origin only when it equals `WEB_APP_URL` or `ADMIN_APP_URL`. Every other host falls back to `BETTER_AUTH_URL`. The session cookie therefore stays host-only: a Web login does not sign anyone in to Admin. JWTs keep `BETTER_AUTH_URL` as issuer on all hosts.

- `NEXT_PUBLIC_API_URL` is `https://arogdisha.app` for Web and `https://admin.arogdisha.app` for Admin.
- Web and Admin use the `global_fetch_strictly_public` flag, because a Worker that fetches its own zone otherwise skips the route.
- Google Cloud needs both `https://arogdisha.app/api/auth/callback/google` and `https://admin.arogdisha.app/api/auth/callback/google`.

Rejected: a cookie on the parent domain (Admin would receive every user's session) and a token in browser storage (readable by scripts).

**To confirm on the live hosts:** the Google round trip, a `Secure; HttpOnly; SameSite=Lax` cookie without `Domain`, `/account` signed in and signed out, logout, and refusal of a forged `Origin`.

### Local Admin browser hostname

Use the same loopback hostname in the Admin address, API origin and the Google OAuth callback URI. The default development topology opens Admin at `http://127.0.0.1:3001/login` and registers `http://127.0.0.1:8787/api/auth/callback/google`. On local Admin, aliases for that hostname canonicalize before the browser starts Google OAuth. This keeps the state cookie on the API host that receives the callback. An explicit local `NEXT_PUBLIC_API_URL` using `localhost` requires the matching Google callback configuration and an Admin origin using `localhost`.

Admin and Web use the same Better Auth provider and host-only cookie transport. The Admin protected layout verifies the authenticated account and its approved role or delegation through the API. Production still requires an approved topology and verification with the real deployed origins.
