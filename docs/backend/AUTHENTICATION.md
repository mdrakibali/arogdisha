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

## 5. Deployed session topology (proposal — not implemented, needs owner approval)

**Blocker.** The API session cookie is host-only on `api.arogdisha.app`. The browser never sends it to `arogdisha.app`, so Web Server Actions and server-rendered account pages cannot forward it. `authenticatedClients()` in `apps/web/lib/api-client.ts` therefore fails closed with `SESSION_TRANSPORT_UNAVAILABLE` whenever the Web and API hostnames differ. This guard stays in place.

**Recommended: same-origin gateway on the Web origin.**

1. The Web Worker routes `/api/auth/*` (Better Auth protocol) and the minimum required `/api/v1/*` paths to the API Worker through a Cloudflare service binding. Browser requests stay on `https://arogdisha.app`, so the cookie is first-party and host-only to `arogdisha.app`.
2. Set `BETTER_AUTH_URL=https://arogdisha.app` for the Web-facing API instance, and register `https://arogdisha.app/api/auth/callback/google` in Google Cloud. `trustedOrigins` stays an exact list. The `Origin` check, state cookie, `SameSite=Lax`, `HttpOnly` and `Secure` stay unchanged.
3. Server Actions read the cookie from the incoming request and forward it over the service binding, which is not publicly addressable. `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WEB_URL` then share a hostname, so the existing guard passes without being edited.
4. Admin keeps its own origin and its own gateway. Mobile keeps the bearer flow in [MOBILE_AUTHENTICATION.md](./MOBILE_AUTHENTICATION.md).

| Option | Trade-off |
| --- | --- |
| Same-origin gateway (recommended) | Cookie isolation preserved, no parent-domain cookie. Needs a service binding, route rules and a second `BETTER_AUTH_URL` per surface. |
| Parent-domain cookie (`Domain=arogdisha.app`) | Smallest change, but every subdomain (including Admin) receives user sessions. Weakens isolation. Needs an ADR. Not recommended. |
| Bearer token in Web storage | Exposes session credentials to browser JavaScript. Rejected. |

**Affected configuration.** Web `wrangler` config (service binding and routes), API `BETTER_AUTH_URL`, `WEB_APP_URL`, `CORS_ALLOWED_ORIGINS`, Turnstile hostnames, Google redirect URIs, and `NEXT_PUBLIC_API_URL`.

**Staging verification before any production use.** Confirm in a real browser: the state cookie is set on the Web host and survives the Google round trip; the session cookie is `HttpOnly; Secure; SameSite=Lax` with no `Domain`; `/account` renders for a signed-in user and redirects when signed out; logout and `revoke-other-sessions` take effect on the next request; the API host is unreachable for session routes from the browser; Turnstile accepts the Web hostname; and the cross-origin write guard still rejects a forged `Origin`.

### Local Admin browser hostname

Use the same loopback hostname in the Admin address, API origin and the Google OAuth callback URI. The default development topology opens Admin at `http://127.0.0.1:3001/login` and registers `http://127.0.0.1:8787/api/auth/callback/google`. On local Admin, aliases for that hostname canonicalize before the browser starts Google OAuth. This keeps the state cookie on the API host that receives the callback. An explicit local `NEXT_PUBLIC_API_URL` using `localhost` requires the matching Google callback configuration and an Admin origin using `localhost`.

Admin and Web use the same Better Auth provider and host-only cookie transport. The Admin protected layout verifies the authenticated account and its approved role or delegation through the API. Production still requires an approved topology and verification with the real deployed origins.
