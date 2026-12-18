# Authentication Architecture — Arogdisha

- **Status:** `IMPLEMENTED — Phase 05`
- **Provider:** Better Auth (`better-auth@^1.7.30`) with Drizzle PostgreSQL adapter & **Google OAuth**.
- **Base Path:** `/api/auth/*` (protocol passthrough — preserves `Set-Cookie` and OAuth redirects).
- **Google Callback URL:** `<BETTER_AUTH_URL>/api/auth/callback/google` (e.g., `http://127.0.0.1:8787/api/auth/callback/google` locally).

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
    API->>DB: Create/Link user (databaseHook forces role=USER, status=ACTIVE) & session
    API-->>FE: Set-Cookie (HttpOnly, SameSite=Lax, Secure in prod) + Safe Redirect
```

---

## 2. Session & Cookie Strategy
- **Host-only Cookies:** `httpOnly: true`, `sameSite: "lax"`, `secure: APP_ENV === "production"`, `path: "/"`.
- **No Stale Role Cache:** `cookieCache: { enabled: false }` so account suspension or role revocation takes effect immediately on subsequent requests.
- **Same-Site Deployment Recommendation:** Deploy `apps/web` (`arogdisha.org`), `apps/admin` (`admin.arogdisha.org`), and `apps/api` (`api.arogdisha.org` or `/api/*` reverse proxy) under the same top-level site so `SameSite=Lax` cookies work reliably without third-party cookie blocking.

---

## 3. Secure Super-Admin Provisioning
- Public registration and `databaseHooks` always force `role = "USER"` and `status = "ACTIVE"`.
- Initial `ADMIN` provisioning uses the operator-controlled CLI script `apps/api/scripts/provision-admin.ts` (`PROVISION_ADMIN_EMAIL=... tsx scripts/provision-admin.ts`), which verifies an existing Google-authenticated account and records an `ADMIN_PROVISIONED` row in `audit_events`.
