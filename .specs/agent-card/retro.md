# Agent-Card Pipeline Retro

## Pipeline Summary

- **Dates:** 2026-05-28 (all activity in one day)
- **Intake:** `.specs/_intake/secret-agent-reference-card.md`
- **Spec:** `.specs/agent-card/spec.md`
- **PBIs:** 02 total (01-agent-card-component.md, 02-page-route.md)
- **Commits:** 3 total
  - Code commits: 2 (`33d4125` PBI-01, `c84a9e9` PBI-02)
  - Spec catch-up commit: 1 (`f6c230c` intake + both PBIs bundled)
- **Build iterations:**
  - PBI-01: 1 iteration (gates green first try)
  - PBI-02: 4 iterations (see friction below)
- **Critic verdicts:** `/review` PASS on both PBIs
- **Triage entries:** None (no production signals)
- **Preflight gate verdict:** RED on Constitution §27 (same-commit rule violation). Learner explicitly accepted and shipped anyway.

## Kept (What Worked)

- **Learner clarity on intake.** The `/discover` intake captured the learner's intent ("implement the design from Figma") with a resolved `## Learner Decisions` bundle addressing all 7 initial objections in one round of `AskUserQuestion`. Spec authorship was unambiguous.
- **Spec detail and DoD clarity.** The spec was comprehensive enough that `/challenge-plan` caught coverage gaps (canonical fixture, page-level test owner, exhaustiveness typing) and `@Lead` iterated to PASS in 3 cycles without re-opening the learner's intent.
- **Component-level test coverage.** PBI-01's test suite (AgentCard.test.tsx) was thorough: canonical fixture assertions, all three badge variants, structural scenarios, className regex assertions. All specs scenarios are exercisable via the test API.
- **Integration test discipline.** PBI-02 introduced page-level regression guards (background override, page-integration smoke, automated no-`"use client"` scan) that caught the self-referential test-filename issue early in build cycles.
- **Dev iteration discipline.** PBI-02's 4 iterations revealed a non-obvious issue (the `"use client"` scan was self-detecting the directive in the test file's describe/it names) and the dev solved it via runtime-built directive string. The constraint ("do not write the directive as a literal") prevented self-detection and was honored in the final build.

## Friction (What Cost Iterations or Stalled)

- **§27 catch-up commit (code split from spec).** Commits `33d4125` and `c84a9e9` shipped code without corresponding `.specs/agent-card/` artifacts. Spec/intake files were bundled into catch-up commit `f6c230c` later. Constitution §27 explicitly forbids this ("same-commit rule"). Root cause: `/build` orchestrates code commits only (via `@Dev`); it has no mechanism to stage and commit spec artifacts that were already written by `@Lead` in a prior `/spec` or `/plan` phase. Learner explicitly accepted the violation and shipped anyway (PR body documented the choice). The preflight check in `/ship` (Constitution §27 scanner) caught the violation but could not prevent it without human intervention.

- **PBI-02 build iteration count: 4 cycles.** The dev reported that `new URL(".", import.meta.url)` throws under Vitest+jsdom ("The URL must be of scheme file") and only `path.dirname(fileURLToPath(import.meta.url))` works. The PBI suggested both forms as equivalent options (line 44: "`path.dirname(fileURLToPath(import.meta.url))` or `new URL('.', import.meta.url)`"), but only the second works in this repo. Iterations 1–2 explored this incompatibility; iterations 3–4 refinements after Critic feedback on test edge cases. The spec was not wrong, but it missed the jsdom caveat.

- **3 `/challenge-plan` cycles (minor).** First plan pass found 2 minor issues (test split + missing variant tests). Second cycle found 4 (2 major: canonical-content coverage missing, page-bg-override scenario had no test owner; 2 minor edge cases). Third cycle found 4 more minor edge cases (getByText("Classified") ambiguity, page-integration smoke gap, path-resolution ambiguity, exhaustiveness wording). This is normal seasoning for a complex spec with multiple concerns (component + page integration + regression guards). Each cycle's feedback was valid. Not a pattern defect.

- **Figma MCP nodeId red herring (minor).** Initial intake pointed at node `23202:159437` (a raster screenshot) instead of `23202:159439` (the actual design layout). The learner corrected the URL. The analyst should have flagged that the first nodeId returned only a raster image, not a design structure.

- **`new URL(".", import.meta.url)` equivalence claim (minor).** The PBI stated two path-resolution forms as equivalent, but only the second works under Vitest+jsdom. Future devs will copy the pattern and hit the same wall. Worth a one-liner in AGENTS.md.

## Proposed Amendments

### Amendment 1 — @Dev persona scope: coordinate spec artifact commits with code
Target: `.claude/agents/dev.md` ⭐
Rationale: Constitution §27 (same-commit rule) is violated when code ships in one commit and specs in another catch-up commit. The root cause is that `/build` orchestrates code commits via `@Dev`, but `@Dev` has no directive to stage and commit matching `.specs/` artifacts that were already finalized by `@Lead`. This amendment clarifies that `@Dev` should stage and commit spec files before micro-committing code, closing the coordination gap.

Diff:
```diff
## Boundaries.

- Does not redesign architecture — flags issues to `@Lead`.
- Does not self-approve — hands off to `@Critic` via `/review`.
- Does not edit `.specs/` (only `@Lead` does, except for the same-commit rule when implementation reveals a contract change — in which case stop and request `/spec update`).
+ - If this PBI's `.specs/<domain>/spec.md` and `.specs/<domain>/pbi/*.md` files were already finalized by `@Lead` (in a prior `/spec` or `/plan` phase), stage them in the same micro-commit as code. Constitution §27 requires code and spec to ship together; never ship code in one commit and specs in a later catch-up commit.
- Does not push to remote, force-push, or open PRs (only `/ship` does, in the main thread, with explicit human approval).
```

### Amendment 2 — AGENTS.md: document jsdom URL constructor incompatibility
Target: `AGENTS.md` (Conventions section)
Rationale: The PBI described `new URL(".", import.meta.url)` as equivalent to `path.dirname(fileURLToPath(import.meta.url))`, but the first form throws under Vitest+jsdom ("The URL must be of scheme file"). Future devs will copy the pattern and encounter the same failure. Worth a one-liner alongside the existing Tailwind hydration and CPU caveat.

Diff:
```diff
## Conventions (judgment, not toolchain)

- **Server components by default.** Add `"use client"` only when the component needs interactivity, browser APIs, or React state/effects.
- **Tests colocated** as `*.test.ts(x)` next to the code (template: `src/smoke.test.tsx`). Use Testing Library queries.
- **CSS Modules only for genuinely scoped, non-utility cases** (see `page.module.css`). Tailwind is the default.
- **Fonts via `next/font/google`** — never `<link rel="stylesheet">`.
- **No `--no-verify`, no `// @ts-ignore`, no skipped tests** to make a gate pass (factory rule).
- **Tests assert what they can observe under jsdom.** Tailwind utilities do not fully resolve to computed style under jsdom + Vitest, so most widget tests assert on `className` substring presence (e.g. `expect(card.className).toMatch(/p-\[24px\]/)`) rather than `getComputedStyle(card).padding === "24px"`. This is a known limit of the framework choice, not a defect. Two consequences: (a) a regression in `globals.css` (e.g. an unlayered universal-selector reset overriding utility classes) is invisible to `npm run test:run` even though the rendered output is wrong; (b) hydration drift between Tailwind class shapes (e.g. `font-[var(--font-…)]` vs. `[font-family:var(--font-…)]`) can pass the className regex on both sides while emitting a `console.error` in the browser. Counter-measures: at minimum, install a `console.error` spy on any Vitest scenario that mounts a client component, and avoid universal-selector resets in `globals.css` that sit outside an `@layer`. Pomodoro Amendment 2026-05-08 #6 (`.specs/pomodoro/spec.md`, `.specs/pomodoro/pbi/13-hydration-guardrail.md`) is the canonical worked example.
+ - **Paths in Vitest: use `path.dirname(fileURLToPath(import.meta.url))`**, not `new URL(".", import.meta.url)`. The latter throws "The URL must be of scheme file" under jsdom, even though it works in browser code. When you need a file-system path relative to the current module in a test, use `import { fileURLToPath } from "url"; import { dirname } from "path"` and form paths via `dirname(fileURLToPath(import.meta.url))`.
```

### Amendment 3 — `.claude/agents/analyst.md`: flag raster-only Figma nodeIds
Target: `.claude/agents/analyst.md`
Rationale: The intake initially pointed at a Figma raster screenshot instead of the actual design layout. The analyst should defensively check whether `get_design_context` returns only raster/image content (suggesting a screenshot node rather than a design layer), and flag for verification.

Diff:
```diff
## Boundaries.

- Does not write specs (hands off to `@Lead` via `/spec`).
- Does not call `/challenge` on intake (hands off to `@Critic`).
+ - When extracting Figma design context, check that the returned metadata describes a layout (nested components, frames, text layers, etc.), not a single raster image. If `get_design_context` returns only an `<Image>` element with no nested structure, flag: "Figma nodeId appears to be a raster screenshot, not a design layout. Verify the correct nodeId is referenced." Do not invent visual claims from raster content.
- Does not make implementation decisions.
```

---

**Summary for orchestrator:** Three amendments proposed. Amendment 1 (dev.md) is headline — it closes the §27 violation gap by clarifying that `@Dev` must stage spec artifacts before code commits. Amendment 2 (AGENTS.md) is a one-liner about jsdom URL incompatibility. Amendment 3 (analyst.md) adds a defensive check for Figma raster-only nodeIds.
