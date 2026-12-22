# Phase 04 Agent Migration Inventory — Arogdisha

> **Historical document:** Phase 03 plan for the Phase 04 agentic setup. The `.agents/` directory now exists; this inventory is retained for provenance only. Where it says `Baloo Da 2`, the implemented and authoritative Bengali font is `Baloo Da 2` (see `.agents/rules/05-design-system-tokens.md`).

- **Document Status:** `IN_REVIEW` (Phase 03 Audit for Phase 04 Execution — **No `.agents/` files or skills installed yet**)
- **Reference Repositories Audited (Read-Only):**
  1. [`mdrakibali/zentonest-web`](https://github.com/mdrakibali/zentonest-web/tree/main) (`main` branch — no explicit `LICENSE` file found in repo metadata; owned by Arogdisha project owner Md Rakib Ali)
  2. [`rumman52/Outcome0S`](https://github.com/rumman52/Outcome0S/tree/development) (`development` branch — no explicit `LICENSE` file found in repo metadata; contains hackathon-specific AetherMind 2026 rules)

---

## 1. Governance & Licensing Boundary

- **Do NOT copy:** Old project names (`ZentoNest`, `OutcomeOS`), domain copy, hackathon restrictions, unrelated application source code, credentials, or conflicting git rules (Arogdisha's `AGENTS.md` Section 5 governs Git & PR execution).
- **Attribution:** Any third-party skills installed in Phase 04 (e.g., `frontend-design`, `shadcn`, `git-commit` which carry `LICENSE` / `LICENSE.txt` files in `zentonest-web`) must be installed cleanly from their upstream/official sources with their respective licenses preserved.

---

## 2. Rules Migration Inventory (`.agents/rules/`)

| Reference File | Disposition | Phase 04 Action for Arogdisha |
| --- | --- | --- |
| `00-overview.md` | **Adapt** | Rewrite for Arogdisha Thakurgaon Web + Admin monorepo, Bengali-first, privacy/moderation boundaries |
| `01-folder-structure.md` | **Adapt** | Align with Arogdisha monorepo structure (`apps/web`, `apps/admin`, `packages/contracts`, etc.) |
| `02-naming-conventions.md` | **Reuse / Adapt** | Reuse TypeScript/React file & symbol naming conventions; adapt domain terms |
| `03-typescript-types.md` | **Reuse** | Reuse strict TypeScript type-safety rules (`no any`, explicit contracts) |
| `04-validation-zod.md` | **Reuse / Adapt** | Reuse Zod schema conventions; adapt for Bengali/English error messages & nullable-price rules (`BR-004`, `BR-012`) |
| `08-state-management.md` | **Reuse / Adapt** | Reuse TanStack Query / URL-state / minimal Zustand conventions |
| `09-components.md` | **Adapt** | Adapt for `shadcn/ui`, Lucide, `Baloo Da 2` + `Manrope`, WCAG 2.2 AA, and ≤250-line file target |
| `10-imports-exports.md` | **Reuse** | Reuse clean barrel/import boundary conventions |
| `11-error-formatting-env.md` | **Adapt** | Reuse formatting/env safety; adapt for Arogdisha non-technical Bengali errors & zero-PII logging |
| `12-git-workflow.md` | **Create / Sync** | Must match Arogdisha `AGENTS.md` Section 5 (`develop` integration, `gh` PR flow); do **not** copy OutcomeOS's GitHub-Desktop-only rule |
| *Healthcare & Moderation Guardrails* | **Newly Create** | Create `13-healthcare-privacy-moderation.md` enforcing `BR-030`–`BR-037` (no blood sales, approved-only ratings, no NID/medical records, no embedded maps/ETA) |

---

## 3. Subagents Migration Inventory (`.agents/agents/`)

| Reference Agent | Disposition | Phase 04 Action |
| --- | --- | --- |
| `architect.md` | **Adapt** | Adapt for Arogdisha contracts, the selected ViNext foundation, and frontend/backend decoupling |
| `ui-ux.md` | **Adapt** | Adapt for Arogdisha Design System (`#064E3B`, `Baloo Da 2`, `1440px`/`768px`/`390px`, WCAG 2.2 AA) |
| `reviewer.md` | **Adapt** | Adapt to check healthcare privacy, moderation gates, and ≤250-line rule |
| `verifier.md` | **Adapt** | Adapt for lint, typecheck, Vitest, Playwright, and truthfulness verification |
| `debugger.md` | **Reuse / Adapt** | Reuse general debugging workflow |

---

## 4. Skills & MCP Configuration Inventory

- **`.agents/skills/`:**
  - **Reuse (from official/licensed upstream in Phase 04):** `shadcn`, `frontend-design`, `vercel-react-best-practices`, `web-perf`, `codebase-design` (evaluate), `git-commit`.
  - **Exclude:** `figma-to-zentonest`, `figma-to-outcomeos` (project-specific), `caveman` / `caveman-review` (optional personal style, not needed as project standard).
  - **Newly Create in Phase 04:** `figma-to-arogdisha` (mapping Arogdisha Figma tokens, `Baloo Da 2`, Bengali/English copy, and `BR-030`–`BR-037` safeguards).
- **`.agents/mcp_config.json`:**
  - **Reuse:** `chrome-devtools` (`chrome-devtools-mcp@latest`), `shadcn` (`shadcn@latest mcp`), and `figma` (using Antigravity's built-in/plugin Figma MCP rather than unverified npm packages unless needed).
