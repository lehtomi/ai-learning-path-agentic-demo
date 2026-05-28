# PBI 02: Route page and page-level test suite

## Directive

Create `src/app/widgets/agent-card/page.tsx` and `src/app/widgets/agent-card/page.test.tsx` together as one atomic unit. The page is a Next.js App Router server component that overrides the shell background via the `-m-[48px] bg-[#f3f3f3] min-h-screen p-[48px]` wrapper pattern (as described in `AGENTS.md` Architecture → `layout.tsx` override pattern), declares the hardcoded `agentData` const inline, and renders `<AgentCard data={agentData} />`. No `"use client"` directive.

The test file covers two distinct concerns: (a) the page-level background-override className regression guard, and (b) an automated no-`"use client"` scan of every `.tsx` file in the widget folder. This PBI does not modify `AgentCard.tsx` or `AgentCard.test.tsx`.

## Spec pointer

- `.specs/agent-card/spec.md#architecture`
- `.specs/agent-card/spec.md#definition-of-done`
- `.specs/agent-card/spec.md#scenarios`

## Files in scope

- `src/app/widgets/agent-card/page.tsx`
- `src/app/widgets/agent-card/page.test.tsx`

## Acceptance (from spec Contract)

**Page component**

- [ ] `src/app/widgets/agent-card/page.tsx` exists and is a valid Next.js App Router server component (no `"use client"`).
- [ ] `page.tsx` root element `className` matches `-m-[48px]` and `bg-[#f3f3f3]`.
- [ ] Hardcoded agent data in `page.tsx` matches the spec sample: codename `Specter`, badge `Deep Cover`, all six stat rows (`Real Name → Classified`, `Agency → Mossad`, `Specialty → Assassination & Sabotage`, `Location → Classified`, `Clearance level → 10 / 10`, `Missions completed → 78`), and full dossier body text.
- [ ] No `"use client"` directive appears in `page.tsx`.
- [ ] No cross-widget imports. No modifications to `src/lib/`, `src/app/layout.tsx`, or any other widget folder.
- [ ] `npm run lint` passes with zero errors.
- [ ] `npm run build` succeeds (TypeScript compilation included).

**Background-override regression guard + page integration smoke (fix #2)**

- [ ] `src/app/widgets/agent-card/page.test.tsx` exists and all tests pass under `npm run test:run`.
- [ ] The test imports and renders the default export of `page.tsx`.
- [ ] The test queries the outermost rendered element and asserts its `className` matches `/-m-\[48px\]/`.
- [ ] The test queries the outermost rendered element and asserts its `className` matches `/bg-\[#f3f3f3\]/`.
- [ ] The test asserts `getByText("Specter")` finds an element in the rendered page output (confirming `page.tsx` actually passes agent data through to `<AgentCard>`).
- [ ] The test asserts that a container element whose `className` matches `/w-\[393px\]/` is present in the rendered page output (confirming the outer column width is wired end-to-end at the page boundary). This closes the integration gap for the `Outer column respects fixed width`, `Stat card / Dossier card width and radius`, and `Hero placeholder aspect ratio` scenarios at the page boundary — PBI 01 still owns the component-level assertions; this smoke confirms `page.tsx` renders `<AgentCard>` correctly.

**Automated no-`"use client"` guardrail (fix #3)**

- [ ] `page.test.tsx` contains a test that reads every `.tsx` file under `src/app/widgets/agent-card/` using `fs.readdirSync` (or equivalent Node.js file system calls) and asserts that none of them contains the literal string `"use client"`.
- [ ] The widget folder path used in the scan must be resolved relative to the test file itself using `path.dirname(fileURLToPath(import.meta.url))` or `new URL('.', import.meta.url)` — NOT `process.cwd()` or any other caller-dependent reference. This ensures the test passes regardless of which directory the test runner is invoked from.
- [ ] The no-`"use client"` test enumerates files at runtime so it automatically covers any new `.tsx` file added to the widget folder in future PBIs without requiring a manual update to the test.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios from `.specs/agent-card/spec.md#scenarios` exercised by `page.test.tsx`:
  - `Page background override is applied` — outermost element className matches `/-m-\[48px\]/` and `/bg-\[#f3f3f3\]/`.
  - `No "use client" directive in the widget` — every `.tsx` file under `src/app/widgets/agent-card/` is read and checked programmatically (path resolved via `import.meta.url`, not `process.cwd()`).
  - `Default card renders all sections` (page-boundary smoke) — `getByText("Specter")` and a `/w-\[393px\]/` container are present in the page render.
  - `Outer column respects fixed width`, `Stat card / Dossier card width and radius`, and `Hero placeholder aspect ratio` — integration gap closed at the page boundary by the `/w-\[393px\]/` container smoke; full structural assertions remain in PBI 01's `AgentCard.test.tsx`.

## Dependencies

- Requires: PBI 01 (`AgentCard.tsx` must exist before `page.tsx` can import the component)

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update agent-card` rather than improvising.
