---
trigger: model_decision
description: Application-owned client state and API cache boundaries for Arogdisha frontend workspaces.
---

# 08 — State Management

## Purpose
Prevent unnecessary client complexity, stale derived state, and redundant re-renders.

## Mandatory Requirements
- Keep ephemeral UI state (dropdown open, modal state, form inputs) local to the owning component; lift shared state only to the nearest common parent.
- Derive computed values (filtered counts, formatted dates, summary totals) during render rather than synchronizing state via `useEffect`.
- Store shareable/navigable directory filters (upazila, specialty, test selection, page) in URL search parameters.
- Use **TanStack Query** for async API/mock data fetching, caching, and invalidation only after the owner approves the dependency (it is **not installed** today). The data-fetching pattern for the integration phase is an open owner decision; see `docs/backend/FRONTEND_API_MAPPING.md` for loading/empty/error rules.
- Introduce a global client store (e.g., Zustand) only when genuinely decoupled components require shared client state.

## Prohibited Practices
- Mirroring server/API data into `useState` + `useEffect` when TanStack Query or server components suffice.
- Using `useEffect` to compute derived values from props or state.

## Verification & Related Docs
- **Check:** Review hooks/components for unnecessary `useEffect` chains or duplicated server state.
- **Related:** `.agents/skills/vercel-react-best-practices/SKILL.md`, `09-components.md`.
