# Arogdisha Agentic Engineering Directory (`.agents/`)

This directory holds the canonical rules, role specifications, skills, orchestration matrix, and non-secret MCP configuration for **Arogdisha**.

> **Precedence:** `.agents/rules/` are the authoritative source of truth. If a skill or host template conflicts with `.agents/rules/`, **`.agents/rules/` win**.

---

## 1. Host Compatibility & Discovery Mechanisms

Do **not** assume all AI coding clients discover `.agents/` identically:

| Host | Native Discovery | Repository Adapter / Guidance | Limitations |
| --- | --- | --- | --- |
| **Antigravity** | Auto-discovers `AGENTS.md`, `.agents/rules/`, `.agents/skills/`, and plugin MCPs (`figma_figma`, etc.) | Primary host; uses `.agents/` directly | Custom `.agents/agents/*.md` personas are invoked via `invoke_subagent` when registered in the host |
| **OpenAI Codex** | Auto-discovers root `AGENTS.md` and `.agents/skills/*/SKILL.md` (progressive disclosure) | Reads `AGENTS.md` routing tables to locate `.agents/rules/` and `.agents/ORCHESTRATION.md` | Does not auto-spawn `.agents/agents/*.md` personas or auto-load `.agents/mcp_config.json`; use sequential fallback in `.agents/rules/15-agent-orchestration.md` |
| **Claude Code** | Auto-discovers `CLAUDE.md`, `.claude/rules/`, `.claude/skills/`, `.claude/agents/`, and `.mcp.json` | Root [CLAUDE.md](../CLAUDE.md) contains a single `@AGENTS.md` pointer (zero duplication) | Does not auto-scan `.agents/skills/` or `.agents/agents/` natively without local `.claude/` symlinks or explicit reads via `AGENTS.md` |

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
