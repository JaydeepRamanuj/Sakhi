---
description: Pick the next roadmap task, implement it against its spec, verify, and tick it off
---

1. Read `docs/specs/06-roadmap.md` and pick the first unchecked task in the lowest open
   phase (or the task named here: $ARGUMENTS).
2. Read the spec sections it references and `CLAUDE.md` hard rules.
3. Implement it. Use shadcn components and design tokens; keep copy warm.
4. Add/extend Vitest tests for any domain logic.
5. Run `pnpm check` and `pnpm build`; fix everything.
6. For UI changes run `/ui-check` and look at the screenshots.
7. Tick the task in the roadmap, update specs if anything changed, and commit.
