# Phase 03 Design Report — Arogdisha

- **Document Status:** `IN_REVIEW` (Awaiting Project Owner Sign-Off)
- **Visual Source of Truth:** [Figma — Arogdish (Page 1, node `0:1`)](https://www.figma.com/design/ewARX3sibODOaRUj6nbbR4/Arogdish)

---

## 1. Executive Summary

Phase 03 design documentation is complete and reconciled with Phase 02 requirements. Figma Page 1 (`0:1`) provides **15 sections** covering Desktop (`1440px`) Public Website, Authenticated Account & Contribution flows, UI States & Prototype Overlays, Mobile (`390px`) core screens (`M01`–`M16`), initial Tablet (`768px`) screens (`T01`–`T02`), and the complete Admin & Moderation Operations Workspace (`D01`–`D19`).

---

## 2. Design System Verification Summary

All core tokens were verified directly via Figma `get_variable_defs` on `4:103` and `52:587`:
- Colors: `#064E3B` (Primary), `#087F5B` (Action), `#DDF4E7` (Accent), `#FFFFFF` (Background), `#F4F9F5` (Muted), `#172B23` (Foreground), `#52635B` (Muted foreground), `#DCE5DF` (Border).
- Typography: `Hind Siliguri` (Bengali) and `Manrope` (English).
- Stack Targets: Lucide icons, `shadcn/ui`, Tailwind CSS v4 (light-first).

---

## 3. Coverage Gaps & Residual States

1. **Tablet (`768px`):** Only 2 frames (`T01`, `T02`) exist in Figma; remaining tablet views will follow [RESPONSIVE_DESIGN.md](./RESPONSIVE_DESIGN.md).
2. **Mobile (`390px`):** `M01`–`M16` cover core public discovery and complaint/login flows, while Ambulance, Help, Contribution category forms, Review forms, Account pages, and Legal pages lack dedicated `390px` frames.
3. **Superseded / Deferred Visuals:** Residual location-permission state (`22:1548`) and schematic map note (`18:138`) are excluded per `BR-037`; Android screens (`52:256`) and APK download pages (`22:1087`, `22:1186`) are deferred per the proposed roadmap amendment.
4. **Placeholder Assets (`18:138`):** Illustrative AI photos must be replaced with consented/authentic assets before pilot launch.

---

## 4. Phase 04 Readiness Assessment

- **Status:** `IN_REVIEW` — Ready for **Phase 04 — Frontend Engineering Foundation** upon owner approval of:
  1. Reconciled Phase 02 requirements (`docs/02-requirements/REQUIREMENTS_REPORT.md`).
  2. Phase 03 design handoff (`docs/03-design/`), including the 3 open handoff questions in [FIGMA_HANDOFF.md](./FIGMA_HANDOFF.md).
  3. Proposed Android deferral roadmap amendment (`PROJECT_ROADMAP.md`).
  4. Phase 04 Agent Migration Inventory ([AGENT_MIGRATION_INVENTORY.md](../04-engineering/AGENT_MIGRATION_INVENTORY.md)).

