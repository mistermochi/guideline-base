# Clinical Guideline Authoring Guide

This file is a pointer to prevent rule drift. **Do not duplicate maintenance instructions here.**

- **Canonical source of truth**: [`/AGENTS.md`](../../AGENTS.md) (at the repository root)
- **Live in-app viewer**: Open **`#/agent-guide`** (**Agent Guide** in the sidebar), which imports root `AGENTS.md` directly via Vite `?raw`.

## Quick Verification

```bash
npm run validate   # Integrity checks + clinical safety & HK/UK SI linter
npm run lint       # TypeScript strict type-checking (tsc --noEmit)
npm run build      # Production Vite build (verifies lazy chunk splitting)
```

For full add, update, retire, conflict-precedence (newest publication date), recovery playbooks, and copy-ready templates, always read and edit **`/AGENTS.md`**.
