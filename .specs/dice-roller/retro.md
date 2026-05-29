# Retro: Dice Roller Widget

## Pipeline summary

**Dates:** 2026-05-29 (single day)

**PBI count:** 2 (01-roll-dice-helper, 02-dice-roller-card-and-route)

**Build iteration count:**
- PBI 01: 1 iteration (commit f1c4882)
- PBI 02: 2 iterations (commit 00b6a50 — Phase 1 Ralph Loop; Phase 2 Critic review)

**Review verdicts:**
- Both PBIs passed Phase 2 Critic review.

**Pipeline events:**
- `/challenge` on intake returned PASS on first submission.
- Spec approval gate (`discover.md` §4) paused for learner approval; learner approved.
- `/challenge-plan` returned 1 minor objection about test seam specification (the PBI's acceptance criteria asked for "deterministic injected rand" without naming the seam where injection would occur). Learner accepted the objection; Dev independently resolved it during build by adding `rand?: () => number` prop to `DiceRollerCard`.
- Pre-existing tsc noise from stale routes (`agent-card`, `markdown-editor`) in `.next/types/validator.ts` and `.next/dev/types/validator.ts` — developer correctly identified as pre-existing and did not block. **Second consecutive `/build` in this repo where this noise appeared and was worked around.**
- `/ship` preflight: **same-commit-rule violation detected and caught** (Constitution §29). Spec, intake, and PBI files were untracked when code commits landed; preflight flagged this as a catch-up-commit shape (two feature commits without spec, followed by a single "docs(specs): land …" commit). Learner/orchestrator resolved it by creating a third commit (`ede7477`) to land specs before the push.

## Kept (what worked)

- **Intake discipline — 6 open questions, all answered by spec defaults.** The Analyst's intake (.specs/_intake/dice-roller.md) surfaced all six design unknowns (layout, control shapes, history order, initial state, empty history placeholder, history metadata) cleanly. The spec resolved each to a sensible default without requiring another round of user feedback. Template and defaults-bundle pattern working as intended.

- **Spec approval gate halting before decomposition.** The new spec approval gate (`discover.md` §4, introduced this pipeline run) created a natural pause for human review of the full spec before PBI work began. Learner approved once; no iteration needed on the spec itself. This gate is correctly placed — it fires on every run (not gated on objections) and prevents decomposition work on an unapproved spec.

- **Test seam inferred correctly by Dev.** The `/challenge-plan` objection about "deterministic injected rand" was learner-accepted. The Dev independently recognized the requirement and added `rand?: () => number` to `DiceRollerCard.tsx` without prompting. Spec was coherent enough to enable this inference; no blockers.

- **Both PBIs clean at Phase 2.** No Critic violations on either PBI after build iterations. Acceptance criteria in spec and PBIs were precise enough (per-die badge counts, focus rings, color literals, history cap) to guide implementation without ambiguity.

- **PBI 01 single-iteration build.** Pure `rollDice` helper with deterministic tests passed first gate. Scoped correctly — utilities-only, no state, no React.

- **Constitution hydration guardrail pattern carrying over.** Both PBIs included explicit console.error spy assertions (per pomodoro Amendment 2026-05-08 #6 / AGENTS.md Conventions). No hydration mismatches in PBI 02 output.

## Friction (what cost iterations or stalled)

- **PBI 02 required 2 build iterations to reach Critic PASS.** Commit 00b6a50 touched all three files (page.tsx, DiceRollerCard.tsx, DiceRollerCard.test.tsx) in one commit, yet only passed on the second Phase 1 attempt. Dev's own post-build report identified the first-iteration failures: "two `render()` calls in one test body causing duplicate role queries; `getByText('12')` matching `<option value="12">`; and a history list query using a nullish coalescing fallback that was never needed once the `aria-label` was in place." All three were test scoping issues (not code bugs), but they escaped the Analyst's intake and the spec's Definition of Done. **Hypothesis: the spec's acceptance criteria did not specify `aria-label` values for the history container or total sum display, leaving the test queries under-constrained.** The Dev had to infer the a11y pattern post-hoc (adding `aria-label="History"` and `aria-label="Total"`), which then made the test queries unambiguous. (Citation: Definition of Done line 108 — the spec said `queryByRole("list", { name: /results/i })` but did not prescribe the `aria-label` text for the history and total sections.)

- **Same-commit-rule violation caught at `/ship` preflight, not earlier.** Constitution §29 ("Same-commit rule. When code reveals a spec is wrong, the spec update ships in the same commit as the code change") was not enforced at the `/build` phase — the system allowed two code-only commits (f1c4882, 00b6a50) to merge without their corresponding spec/intake/PBI artifacts. The `/ship` preflight caught the catch-up-commit shape and flagged it (`.claude/commands/ship.md` line 32, same-commit-rule check), but by then the code was already committed. This required a manual fix-up: a third "docs(specs)" commit had to be created and pushed. **The Constitution rule exists; the enforcement boundary is too late.** The violation should surface at `/build` preflight (or earlier, at the start of the `/build` process), not retroactively at `/ship`. (Evidence: git log shows f1c4882 and 00b6a50 committed without a corresponding spec commit, then ede7477 added specs later; ship.md:31-32 documents the check but it runs in phase 5, after code is already committed.)

- **Pre-existing tsc validator noise recurring.** This is the **second consecutive `/build` run** where stale Next.js routes under `.next/types/validator.ts` and `.next/dev/types/validator.ts` emit errors for routes that no longer exist (`agent-card`, `markdown-editor`). Both Dev runs correctly identified this as pre-existing and did not block. However, the noise remains in the repo and will recur on every build. It is not a blocker for this widget, but it degrades signal-to-noise for future builds and suggests `.next/` cleanup or a pre-build cache clear is needed. (Evidence: `git log` shows commits 50fc1d9 (url-shortener retro, prior domain) also had this noise.)

## Proposed amendments

### Amendment 1 — Enforce same-commit rule at `/build` preflight (not `/ship`)

**Target:** `.claude/commands/build.md`

**Rationale:** The Constitution's same-commit rule §29 exists to keep specs and code synchronized. Currently it is checked at `/ship` preflight (line 32 of ship.md), which is too late — code has already been committed. This pipeline landed two code commits (f1c4882, 00b6a50) before specs were added (ede7477), requiring a manual third commit to fix. The check should fire at the start of the `/build` workflow so the learner can correct it before committing code.

**Diff:**

Add the following check to the beginning of the `/build` process (after precondition verification, before invoking the Dev subagent). If the check fails, surface the violation and halt rather than proceeding with the build.

```markdown
### 2.5. Same-commit rule preflight

Before invoking the Dev subagent, verify that if this PBI's spec or intake files are currently untracked or have uncommitted changes, the PBI code changes are also untracked (i.e., the user has not yet committed code for a spec that isn't also committed). Conversely, if the PBI code files have been committed in a prior commit, verify that the corresponding `.specs/<domain>/spec.md`, `.specs/<domain>/pbi/<pbi-id>.md`, and `.specs/_intake/<domain>.md` files are also committed on the current branch.

Implementation: `git status` check to flag cases where:
- Code commits exist on the current branch (against main) but spec/PBI/intake commits do not (or vice versa).
- Any code change is staged/unstaged while spec/intake files are untracked or unstaged.

If the check fails, print: `Same-commit rule violation: code and spec artifacts must be committed together. Either commit the spec/intake/PBI files now (before re-running /build) or revert the code commits and commit them together with the spec.` Stop and surface to the learner.
```

### Amendment 2 — Strengthen acceptance criteria in spec for a11y labeling

**Target:** `.specs/_templates/design-contract.md`

**Rationale:** The spec's Definition of Done for PBI 02 prescribed test queries (e.g. `queryByRole("list", { name: /results/i })`) but did not prescribe the `aria-label` values that make those queries deterministic. This left the test author to infer the labeling pattern post-hoc, which caused the first build iteration of PBI 02 to fail on role/text queries. By adding a template entry for a11y labeling decisions to the design-contract template, future specs can be more specific about which elements must have `aria-label` and what text they should contain.

**Diff:**

Add a new section to `.specs/_templates/design-contract.md` after the "Color palette" section:

```markdown
**Accessibility (a11y) labels — Element naming**

When a component has multiple lists, sections, or value displays that may be queried by role and accessible name in tests, specify the `aria-label` text for each:

- History section `<ul aria-label="History">` — the list of prior rolls
- Total sum `<div aria-label="Total">` — the aggregate roll result
- (widget-specific additions as needed)

Rationale: Test queries using `getByRole("list", { name: "History" })` require the element to have both the role and the exact accessible name. Omitting the `aria-label` specification from the spec forces the implementer to infer it, and divergence between spec intent and implementation causes test flakiness.
```

### Amendment 3 — Document and automate `.next/` cache cleanup in dev setup

**Target:** `AGENTS.md` and/or `.claude/commands/build.md`

**Rationale:** Pre-existing tsc noise from stale validator routes under `.next/types/` and `.next/dev/` has recurred across two consecutive pipeline runs (url-shortener, dice-roller). This is not a blocking issue per pipeline, but it accumulates cognitive load and masks real errors. A simple `rm -rf .next/` before `npm run build` in the Ralph Loop would clear stale cache and reduce noise. This should be automated in the build workflow.

**Diff (Option A — automate in build.md):**

In `.claude/commands/build.md`, before the Dev subagent is invoked or before `npm run build` is called, add a cleanup step:

```markdown
### 2. Clear Next.js cache

Run `rm -rf .next/` to remove stale type definitions from prior routes. This prevents validator.ts noise from confusing the signal in this build.
```

**Diff (Option B — document in AGENTS.md):**

Add to `AGENTS.md` under the "Stack" section:

```markdown
- **Next.js `.next/` cache:** Stale validator types under `.next/types/validator.ts` and `.next/dev/types/validator.ts` can reference routes that no longer exist (e.g. deleted widgets). Before running `npm run build` or `npm run test:run`, clear the cache with `rm -rf .next/` to avoid spurious tsc errors.
```

(Recommend Option A — automation is safer than documentation, as developers may skip documented cleanup steps.)
