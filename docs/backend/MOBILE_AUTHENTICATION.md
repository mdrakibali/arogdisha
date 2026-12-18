# Mobile authentication readiness

Future React Native or Expo clients use the same Arogdisha API as Web and Admin. Do not add a second user table or a second authentication authority. This document does not authorize building the mobile app.

## What is ready

- Google sign-in starts at `POST /api/auth/sign-in/social` with `provider: "google"` and `disableRedirect: true`.
- The Google callback is `<BETTER_AUTH_URL>/api/auth/callback/google`. Register that exact URL on the Web OAuth client.
- A native return URL is accepted only when it is listed exactly in `MOBILE_AUTH_CALLBACK_URLS`. Example: `arogdisha://auth/callback`. The match is the full URL, not a prefix. `http`, `https`, `javascript`, queries, hashes, and embedded credentials are rejected in that setting.
- Trusted Web and Admin origins stay on `CORS_ALLOWED_ORIGINS`, `WEB_APP_URL`, and `ADMIN_APP_URL`.
- `Authorization: Bearer <signed-session>` resolves the same user and permissions as a cookie. Invalid, unsigned, expired, and revoked credentials return `401`. A suspended account returns `403`.
- `GET /api/auth/token` issues a 300-second ES256 JWT bound to the current session. `GET /api/auth/jwks` exposes public keys. Application routes check the signature, issuer, audience, lifetime, and the live session and account. Logout and session revocation make both the bearer session and the JWT fail.
- Sending a cookie and a bearer credential together returns `400`.
- `@arogdisha/api-client` can send a bearer or JWT through `getBearerCredential` and then omits browser cookies. The client does not read or write browser storage.

## How a future app should sign in

1. Use the system browser or an operating-system auth session. Do not embed Google in a WebView.
2. Open the Google URL returned by sign-in initiation.
3. Register the app callback as an Android App Link, iOS Universal Link, or a private custom scheme. The configured callback must match the value sent as `callbackURL`.
4. After the API creates a session, store only a short-lived bearer credential or access JWT in platform secure storage (`expo-secure-store` or the equivalent). Do not use AsyncStorage, localStorage, or sessionStorage.
5. Send `Authorization: Bearer` on API requests. Do not attach the Web session cookie.
6. Renew by calling `GET /api/auth/token` while the signed session is still valid. Do not build a separate refresh-token service unless the owner approves one.
7. Sign out with `POST /api/auth/sign-out` using the bearer credential, then delete the secure-storage value. Revoke other devices with `POST /api/auth/revoke-sessions`.
8. Account switching means revoking the current session and repeating sign-in. There is one user record per Google account.

## Approval still required

The API removes `set-auth-token` from auth responses so browser JavaScript cannot read the signed session. A system browser also does not share the API host's HttpOnly cookie with a native app, and long-lived credentials must not be added to the callback query string.

Because of that, a native client cannot finish Google sign-in yet. The missing piece is an approved one-time handoff: the browser callback creates a single-use code, the app redeems it over HTTPS, and only the redeemed credential goes into secure storage. That handoff is not implemented. Do not add it by putting the session token in the deep link.

The installed `better-auth@1.7.30` package does not export an Expo client. Add a mobile client package only after dependency approval, and pin it to this server version.

Live Google OAuth was not executed in Phase 09C. Local tests use synthetic client credentials.
