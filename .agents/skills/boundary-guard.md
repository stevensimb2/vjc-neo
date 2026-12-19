# Boundary Guard Skill

Follow these rules on every task:

1. **Read Core Contracts First**: Always read `prisma/schema.prisma`, `src/types/content.ts`, and `package.json` before writing or modifying code.
2. **Respect Strict File Boundaries**: Never edit files outside your assigned Strict File Boundary. If a cross-boundary change is required, report it instead of editing outside scope.
3. **No `npm install` in Phase 1**: All dependencies are installed upfront in the base commit. Never run `npm install`, `npm update`, or modify `package.json` / `package-lock.json` in Phase 1 parallel worktrees.
4. **3-Strike Failure Stop**: If you hit 3 consecutive build, type-check, or runtime verification failures, STOP immediately and log the exact error output, failing files, and attempted fixes to `BLOCKED.md`.
