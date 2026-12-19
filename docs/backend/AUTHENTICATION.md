# Authentication Architecture — Arogdisha

- **Status:** `IMPLEMENTED — Phase 05, repaired in Phase 09C`
- **Installed server:** `better-auth@1.7.30` on Hono / Cloudflare Workers. Protocol responses from `/api/auth/*` stay unwrapped.
- **Provider:** Better Auth (`better-auth@^1.7.30`) with Drizzle PostgreSQL adapter & **Google OAuth**.
- **Base Path:** `/api/auth/*` (protocol passthrough — preserves `Set-Cookie` and OAuth redirects).
- **Google Callback URLs:** `http://localhost:8787/api/auth/callback/google`, `http://127.0.0.1:8787/api/auth/callback/google`, and `https://api.arogdisha.app/api/auth/callback/google`. Select one local hostname per flow and use it for all three development origins. Add the staging callback for its owner-confirmed API hostname.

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
