# State Management

- Keep interaction state local to the component that owns it; lift shared state to the nearest common parent.
- Derive computed values during render rather than duplicating state or using unnecessary `useEffect` chains.
- Use URL search parameters for shareable/navigable directory filters (upazila, specialty, test selection, pagination).
- Use TanStack Query for async API/mock data fetching and caching; add a client store (e.g., Zustand) only when genuinely decoupled state requires it.
