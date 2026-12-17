# Accessibility Guidelines — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Target Standard:** **WCAG 2.2 Level AA** (`NFR-006`–`NFR-009`, `AC-032`–`AC-033`)

---

## 1. Visual & Color Contrast

- Primary body text `#172B23` on `#FFFFFF` and `#F4F9F5` exceeds 4.5:1 contrast.
- Muted metadata `#52635B` on `#FFFFFF` must be verified against 4.5:1 for normal text (`≥ 14px`–`16px`) and never used for critical action labels on tinted backgrounds without contrast verification.
- White `#FFFFFF` text/icons on `#064E3B` (Admin sidebar) and `#087F5B` (Action buttons) must maintain ≥ 4.5:1 contrast.
- Never convey status (e.g., `Verified`, `Stale`, `Needs revision`, `Rejected`) by color alone—pair with clear Bengali text labels and Lucide icons.

---

## 2. Keyboard Navigation & Focus Management

- All interactive elements (navbar dropdowns `11:84`, mobile drawer `51:777`, category tiles, filters, selects `63:1276`, star ratings `60:275`, modals `49:165`–`59:222`, admin sidebar & table actions) must be reachable via `Tab` / `Shift+Tab`, `Enter` / `Space`, and `Escape` (to close overlays/dropdowns).
- Provide a visible `:focus-visible` ring (high-contrast `#087F5B` / `#064E3B` outline with offset) on every focusable control.
- Trap focus inside open modal dialogs (Google Sign-In, Report Post, Withdraw Confirmation) and restore focus to the trigger element on close.
- Provide a "Skip to main content" link at the top of Public Website and Admin Portal pages.

---

## 3. Bengali Typography, Low-Literacy & Screen Readers

- Render Bengali copy in `Hind Siliguri` with proper Unicode normalization so conjuncts (*juktakkhor*) never break (`NFR-022`).
- Support 200% browser zoom without horizontal overflow or clipped CTAs (`AC-033`).
- Use semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`, `<aside>` for Admin sidebar), single `<h1>` per page, and `lang="bn"` / `lang="en"` attributes where mixed.
- Pair every icon-only button (e.g., mobile menu toggle, modal close, star rating buttons `60:275`, admin table actions) with descriptive `aria-label` text in Bengali (public) or English (admin).
- Associate every form input with a visible `<label>`, clear `aria-describedby` helper/privacy hints (e.g., *"ব্যক্তিগত চিকিৎসা তথ্য লিখবেন না"* in `22:1548`), and inline error messages (`aria-live="polite"`).

