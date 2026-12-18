# Authorization, RBAC & Resource Ownership — Arogdisha

- **Status:** `IMPLEMENTED — Phase 05`
- **Enforcement:** Server-side only (`requireAuth`, `requireRole`, `requirePermission`, `verifyScopedDelegation`, `assertResourceOwnership`).

---

## 1. Role–Permission Matrix

| Permission | `USER` | `TRUSTED_CONTRIBUTOR` | `VERIFIER` | `MODERATOR` | `ADMIN` |
| --- | :---: | :---: | :---: | :---: | :---: |
| `profile:read` / `profile:update` | Yes | Yes | Yes | Yes | Yes |
| `contribution:create` / `manage_own` | Yes | Yes | Yes | Yes | Yes |
| `review:create` | Yes | Yes | Yes | Yes | Yes |
| `test_price:manage` / `verification:execute` | No | No | Scoped | Yes | Yes |
| `directory:manage` / `doctor:manage` | No | No | No | Yes | Yes |
| `moderation:review` / `moderation:submission` | No | No | No | Yes | Yes |
| `user:manage` / `role:delegate` / `audit:read` | No | No | No | No | Yes |

---

## 2. Authorization Decision Flow

```mermaid
flowchart TD
    R[Incoming Request] --> A{Verified Better Auth Session?}
    A -- No --> U401[401 UNAUTHORIZED]
    A -- Yes --> S{user.status == ACTIVE?}
    S -- No --> F403[403 FORBIDDEN - Suspended]
    S -- Yes --> P{Has Role Permission?}
    P -- No --> F403
    P -- Yes --> D{Scoped Role e.g. VERIFIER?}
    D -- No --> O{Resource Ownership Check}
    D -- Yes --> DL[Check active non-expired role_delegations for upazila/category]
    DL -- Missing/Expired --> F403
    DL -- Valid --> OK[Allow Handler]
    O -- Owner or Elevated --> OK
    O -- Not Owner --> F403
```

