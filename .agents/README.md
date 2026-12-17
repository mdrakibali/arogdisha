# Arogdisha Agentic Engineering Directory (`.agents/`)

This directory contains the project-specific rules, agent role definitions, skills, and safe MCP configuration examples for **Arogdisha**.

> **Precedence:** Root [AGENTS.md](../AGENTS.md) and `.agents/rules/` are the authoritative source of truth. If a skill or external template conflicts with `.agents/rules/`, **`.agents/rules/` win**.

---

## 1. Cross-Client Discovery & Host Compatibility

Do **not** assume every AI coding client automatically discovers `.agents/`:

| Client | Native Discovery Behavior | Compatibility Guidance |
| --- | --- | --- |
| **Antigravity** | Reads root `AGENTS.md`, `.agents/rules/`, `.agents/skills/`, and plugin MCP servers | Primary target; discovers `.agents/skills/` and `.agents/rules/` directly |
| **OpenAI Codex** | Reads root `AGENTS.md` and `.agents/skills/` (when enabled) | May not auto-load `.agents/agents/` or `.agents/mcp_config.json`; reference `AGENTS.md` routing table explicitly |
| **Claude Code** | Reads `CLAUDE.md`, `.claude/rules/`, `.claude/skills/`, `.claude/agents/`, and `.mcp.json` | Does **not** automatically discover `.agents/` unless linked or explicitly instructed via `AGENTS.md` / `CLAUDE.md` |

- **Portability Rule:** Keep all canonical instructions in `AGENTS.md` and `.agents/` rather than duplicating content across client-specific folders. If a team member uses Claude Code, they may point a local `CLAUDE.md` or `.claude/` symlink to `AGENTS.md` / `.agents/` without committing duplicate rule files.

---

## 2. Safe MCP Configuration (`.agents/mcp_config.json`)

`.agents/mcp_config.json` defines non-secret local MCP servers (`chrome-devtools` and `shadcn`):
- **No secrets:** Never store Figma personal access tokens, OAuth client secrets, Cloudflare tokens, or database URLs in `.agents/mcp_config.json`.
- **Figma MCP:** In Antigravity, use the signed-in **Figma** plugin (`figma_figma`) rather than committing API keys or unverified MCP credentials.

---

## 3. Reference Attribution & Licenses

Reused skills in `.agents/skills/` preserve their upstream `LICENSE` / `LICENSE.txt` files and origin metadata (derived from `mdrakibali/zentonest-web` `skills-lock.json` and `rumman52/Outcome0S` read-only audit):
- `frontend-design` (`anthropics/skills`, `LICENSE.txt`)
- `shadcn` (`shadcn/ui`)
- `vercel-react-best-practices` (`vercel-labs/agent-skills`)
- `codebase-design` (`mattpocock/skills`)
- `web-perf` (`cloudflare/skills`)
- `git-commit` (`LICENSE`)
- `caveman` & `caveman-review` (`juliusbrussee/caveman`)
- `figma-to-arogdisha` (adapted from `figma-to-zentonest` and `figma-to-outcomeos` for Arogdisha)
