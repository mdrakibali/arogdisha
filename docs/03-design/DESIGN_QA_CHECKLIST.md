# Design QA Checklist — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Usage:** Verified during Phase 05/07 frontend implementation and Phase 10 QA before release.

---

## 1. Visual & Token Fidelity

- [ ] All colors use semantic tokens from [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) (`#064E3B`, `#087F5B`, `#DDF4E7`, `#FFFFFF`, `#F4F9F5`, `#172B23`, `#52635B`, `#DCE5DF`).
- [ ] Bengali copy renders in `Hind Siliguri`; English copy/admin renders in `Manrope`.
- [ ] Brand logo (`62:239`) uses complete icon + wordmark with correct light/dark contrast.
- [ ] Desktop (`1440px` / `1240px` max-width), Tablet (`768px`), and Mobile (`390px`) render without horizontal overflow.

## 2. Accessibility (`WCAG 2.2 AA`)

- [ ] Text and interactive controls meet ≥ 4.5:1 (normal) / ≥ 3:1 (large) contrast.
- [ ] Full keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`) and visible `:focus-visible` rings work on all menus, modals, and tables.
- [ ] Modals trap focus and restore focus on close; all icon buttons have descriptive `aria-label`s.
- [ ] Bengali text scales cleanly to 200% zoom without clipping or overlapping CTAs (`AC-033`).

## 3. Data, Privacy & Moderation Boundaries

- [ ] Anonymous browsing works without login; Google sign-in is prompted only for contributions, corrections, reviews, and complaints.
- [ ] External Google Maps links open directions; **no embedded map, fabricated distance, or ETA** is shown.
- [ ] Missing prices/schedules render as `Unavailable` (`তথ্য পাওয়া যায়নি`), never `0`.
- [ ] Blood banks display transfusion services/fees only with explicit **no blood sales** notice.
- [ ] Public ratings/reviews reflect `APPROVED` reviews only; complaints route strictly to the restricted queue.
- [ ] Placeholder AI photography (`18:138`) is never published as real facility/doctor photography.

