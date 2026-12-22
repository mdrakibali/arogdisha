# Arogdisha Agentic Engineering Directory (`.agents/`)

This directory holds the canonical rules, role specifications, skills, orchestration matrix, and non-secret MCP configuration for **Arogdisha**.

> **Precedence:** `.agents/rules/` are the authoritative source of truth. If a skill or host template conflicts with `.agents/rules/`, **`.agents/rules/` win**.

---

## 1. Host Compatibility & Discovery Mechanisms

Do **not** assume all AI coding clients discover `.agents/` identically:

| Host | Native Discovery | Repository Adapter / Guidance | Limitations |
| --- | --- | --- | --- |
| **Antigravity** | Discovers `AGENTS.md`, `GEMINI.md`, and `.agents/` from each workspace folder and its parents up to repository root. `.agents/rules/*.md`, `skills/`, `agents/`, and `mcp_config.json` are supported locations. | Root `AGENTS.md` is global; apps/packages may add small scoped `AGENTS.md` files when a workspace is opened directly. | Does not scan below the active workspace folder. Root-level `.agents/rules/*.md` files require valid YAML `trigger` frontmatter; customization folders are scanned one level deep. Opening repo root alone will not load `apps/web/AGENTS.md`. |
| **OpenAI Codex** | Builds an instruction chain from global config, repository root, and each directory down to the current working directory; checks `AGENTS.override.md` before `AGENTS.md` per directory. | Keep root governance in `AGENTS.md`; add concise workspace-specific `AGENTS.md` only where needed and run Codex from that workspace to load it. The root file routes to `.agents/rules/` and `.agents/ORCHESTRATION.md`. | Does not discover descendant instructions when started at the repo root. `.agents/agents/*.md` personas and `.agents/mcp_config.json` are not Codex instruction mechanisms; use available Codex features or the sequential role checklist. |
| **Claude Code** | Supports `CLAUDE.md` hierarchy and, in supported versions/configuration, `AGENTS.md`; also supports project `.claude/rules/` with optional path scoping. | Root [CLAUDE.md](../CLAUDE.md) imports root `AGENTS.md` without duplicating it. Add scoped workspace instructions only as concise `AGENTS.md` files or path-scoped `.claude/rules/`; inspect `/memory` and `/context all` for actual loaded sources. | When a `CLAUDE.md` exists in the project path, the default instruction mode reads CLAUDE files rather than root AGENTS directly; the import preserves root governance. Nested instructions load as work enters a subdirectory. AGENTS support depends on version and project-instruction settings. `.agents/skills/` and `.agents/agents/` are not Claude-native paths. |

### What Is Actually Loaded (be honest about your host)

- **Claude Code:** only root `AGENTS.md` (through the `@AGENTS.md` import in `CLAUDE.md`) is auto-loaded. `.agents/rules/*.md`, `.agents/skills/`, and `.agents/agents/` are **not** natively discovered; they apply only when an agent reads them explicitly because `AGENTS.md` says to. Skills do not appear in Claude Code's skill list and the agent files are not Claude Code subagents unless mirrored under `.claude/skills/` and `.claude/agents/` (not done; unverified).
- **`model: flash_lite`** in `.agents/agents/*.md` frontmatter is Antigravity-specific and is not a Claude Code model alias.
- **No `tools:` frontmatter** exists in the agent files, so "read-only" agents are read-only by prose instruction only; no host enforces it.
- `rules/` `trigger:` values (`always_on`, `model_decision`) are honored only by Antigravity.

### Workspace Instructions

- Keep root `AGENTS.md` the global governance source. Do not copy its general rules into every workspace.
- The `apps/web`, `apps/admin`, and `apps/api` workspaces exist. None has its own `AGENTS.md` yet; add one (e.g., a short `apps/api/AGENTS.md` pointing to rules 18-19) only when it holds rules beyond the global baseline. Backend rules currently live in `rules/18-backend-architecture.md` and `rules/19-database-migrations.md`.
- `apps/mobile` does not exist; its `AGENTS.md` is deferred until the mobile track is explicitly resumed.
- Add `packages/<name>/AGENTS.md` only for justified shared packages with package-specific runtime, export, or test requirements. Do not create instruction files for absent or empty packages.
- Confirm discovery from the actual host session after adding scoped files; an instruction file existing in Git does not prove that the active host loaded it.

The host-specific behavior above was checked against official documentation on 2026-12-17. Revalidate it when upgrading clients because versions and settings can change.

- [Antigravity customization discovery](https://antigravity.google/docs/customization-discovery) and [rules](https://antigravity.google/docs/rules)
- [Codex AGENTS.md instructions](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- [Claude Code memory and instruction discovery](https://code.claude.com/docs/en/memory)

---

## 2. Safe MCP Configuration (`.agents/mcp_config.json`)

`.agents/mcp_config.json` configures only non-secret local developer MCP servers (`chrome-devtools` and `shadcn`):
- **No secrets:** Never commit Figma tokens, OAuth secrets, Cloudflare tokens, or database URLs.
- **Figma MCP:** Use Antigravity's authenticated Figma plugin (`figma_figma`) rather than storing credentials in repo config.

---

## 3. Reference Attribution & Licenses

Reused third-party skills in `.agents/skills/` preserve their upstream `LICENSE` / `LICENSE.txt` files and origin metadata (audited from `mdrakibali/zentonest-web` `skills-lock.json` and `rumman52/Outcome0S` read-only):
- `frontend-design` (`anthropics/skills`, `LICENSE.txt`)
- `shadcn` (`shadcn/ui`)
- `vercel-react-best-practices` (`vercel-labs/agent-skills`)
- `codebase-design` (`mattpocock/skills`)
- `web-perf` (`cloudflare/skills`)
- `git-commit` (`LICENSE`)
- `caveman` & `caveman-review` (`juliusbrussee/caveman`)
- `figma-to-arogdisha` (adapted for Arogdisha from `figma-to-zentonest` and `figma-to-outcomeos`)
