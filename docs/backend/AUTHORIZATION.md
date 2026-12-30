# Authorization, RBAC & Resource Ownership — Arogdisha

- **Status:** `IMPLEMENTED — Phase 05`
- **Enforcement:** Server-side only (`requireAuth`, `requireRole`, `requirePermission`, `assertResourceOwnership`).

---

## 1. Role–Permission Matrix

| Permission | `USER` | `ADMIN` |
| --- | :---: | :---: |
| `profile:read` / `profile:update` | Yes | Yes |
| `contribution:create` / `manage_own` | Yes | Yes |
| `review:create` | Yes | Yes |
| `test_price:manage` / `verification:execute` | No | Yes |
| `directory:manage` / `doctor:manage` | No | Yes |
| `moderation:review` / `moderation:submission` | No | Yes |
| `user:manage` / `role:delegate` / `audit:read` | No | Yes |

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
    P -- Yes --> O{Resource Ownership Check}
    O -- Owner or Admin --> OK[Allow Handler]
    O -- Not Owner --> F403
```

