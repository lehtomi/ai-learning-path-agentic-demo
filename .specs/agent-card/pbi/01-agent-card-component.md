# PBI 01: AgentCard component and test suite

## Directive

Create `src/app/widgets/agent-card/AgentCard.tsx` and `src/app/widgets/agent-card/AgentCard.test.tsx` together as one atomic unit. The component is a server component that accepts an `AgentData` prop (typed inline in the same file) and renders the full card layout: hero placeholder, header section with codename and status badge, stats table, and dossier prose section. All visual contract literals (colors, spacing, typography, dimensions) are applied as Tailwind utility classes exactly as specified in the spec's Visual Contract. No `"use client"` directive. No external image dependencies. The badge dot is a decorative SVG ellipse with `aria-hidden="true"` and no ARIA role.

The test file must use the spec's canonical sample as its default fixture (see Acceptance — canonical fixture) and assert all six canonical stat label/value pairs and the dossier opening text are present in the rendered DOM. The test file must also mount `<AgentCard data={...}>` with all three badge status variants (`Deep Cover`, `Active`, `Burned`) — verifying the correct dot color class for each. This PBI does not include `page.tsx`.

## Spec pointer

- `.specs/agent-card/spec.md#architecture`
- `.specs/agent-card/spec.md#visual-contract--figma-node-23202159439-literals-from-intake-no-figma-variables`
- `.specs/agent-card/spec.md#scenarios`

## Files in scope

- `src/app/widgets/agent-card/AgentCard.tsx`
- `src/app/widgets/agent-card/AgentCard.test.tsx`

## Acceptance (from spec Contract)

**Component shape**

- [ ] `src/app/widgets/agent-card/AgentCard.tsx` exists and is a server component (no `"use client"`).
- [ ] The component accepts an `AgentData` prop typed inline in the same file (or as a local type in the same file).
- [ ] `AgentData['status']` is typed as the literal union `"Deep Cover" | "Active" | "Burned"` (no wider type such as `string`).
- [ ] The badge dot color mapping is typed as `Record<AgentData['status'], string>` (or uses `satisfies Record<AgentData['status'], string>` on a const map). The type must be narrow enough that `Record<string, string>` or any index signature is NOT acceptable — widening the key type defeats exhaustiveness. Removing any of `"Deep Cover" | "Active" | "Burned"` from the union in `AgentData['status']` without removing the corresponding key from the map (or vice versa) must cause `npx tsc --noEmit` to report a TypeScript error. Verify exhaustiveness mentally before shipping: all three keys must be present in the map object literal and covered by the union.
- [ ] The outer column `className` matches `w-[393px]` and `mx-auto`.
- [ ] The hero placeholder renders with `aspect-[395/256]` in `className` (or equivalent inline style) and a gradient background — no remote image URL.
- [ ] The codename element `className` matches `text-[20px]` and `font-bold`.
- [ ] The badge element `className` matches `rounded-[40px]` and `bg-[#eeeeee]`.
- [ ] The badge dot for `Deep Cover` has a color class or style resolving to `#F97316`, carries `aria-hidden="true"`, and has no ARIA role attribute.
- [ ] The badge dot for `Active` resolves to `#22C55E`; for `Burned` resolves to `#EF4444`.
- [ ] Six stat rows are renderable given the appropriate data — each row is a flex row with label and value, separated by `border-b border-[#e4e4e4]` and padded `py-[10px]`.
- [ ] Stat card and Dossier card `className` matches `rounded-[8px]` and `w-[359px]`.
- [ ] Dossier section contains heading and full body text at full height (no truncation, no scroll).
- [ ] No cross-widget imports. No modifications to any file outside `src/app/widgets/agent-card/`.
- [ ] No `--font-inter` redeclaration or shadowing inside the component.

**Test suite — canonical-content coverage (fix #1)**

- [ ] `src/app/widgets/agent-card/AgentCard.test.tsx` exists and all tests pass under `npm run test:run`.
- [ ] The default test fixture uses the spec's canonical sample: codename `Specter`, status `Deep Cover`, stats `Real Name → Classified`, `Agency → Mossad`, `Specialty → Assassination & Sabotage`, `Location → Classified`, `Clearance level → 10 / 10`, `Missions completed → 78`, dossier body starting with `Identity fully classified`.
- [ ] Test asserts `getByText("Specter")` (or equivalent) finds an element in the DOM.
- [ ] Test asserts `getByText("Deep Cover")` finds an element in the DOM.
- [ ] Test asserts `getByText("Real Name")` finds an element in the DOM.
- [ ] Test asserts `getAllByText("Classified")` returns an array with `.toHaveLength(2)` — one element for the Real Name row value and one for the Location row value. Do NOT use `getByText("Classified")`, which throws when the text is non-unique.
- [ ] Test asserts `getByText("Agency")` and `getByText("Mossad")` both find elements in the DOM.
- [ ] Test asserts `getByText("Specialty")` and `getByText("Assassination & Sabotage")` both find elements in the DOM.
- [ ] Test asserts `getByText("Location")` finds an element in the DOM (label only; the value `Classified` is covered by the `getAllByText` assertion above).
- [ ] Test asserts `getByText("Clearance level")` and `getByText("10 / 10")` both find elements in the DOM.
- [ ] Test asserts `getByText("Missions completed")` and `getByText("78")` both find elements in the DOM.
- [ ] Test asserts `getByText("Dossier")` finds an element in the DOM.
- [ ] Test asserts an element containing the text `"Identity fully classified"` is present in the DOM (e.g. via `getByText(/Identity fully classified/)` or equivalent).

**Test suite — badge, structural, and styling coverage**

- [ ] Test mounts `<AgentCard>` with `status: "Deep Cover"` and asserts dot color class resolves to `#F97316`.
- [ ] Test mounts `<AgentCard>` with `status: "Active"` and asserts dot color class resolves to `#22C55E`.
- [ ] Test mounts `<AgentCard>` with `status: "Burned"` and asserts dot color class resolves to `#EF4444`.
- [ ] Test covers `Scenario: Badge renders as a pill` — badge `className` matches `/rounded-\[40px\]/` and `/bg-\[#eeeeee\]/`.
- [ ] Test covers `Scenario: Badge dot is decorative` — dot has `aria-hidden="true"` and no ARIA role.
- [ ] Test covers `Scenario: Stat card and Dossier card have correct width and radius` — both match `/w-\[359px\]/` and `/rounded-\[8px\]/`.
- [ ] Test covers `Scenario: Hero placeholder renders at correct aspect ratio` — hero element `className` matches `/aspect-\[395\/256\]/` or carries equivalent inline style.
- [ ] Test covers `Scenario: Outer column respects fixed width` — column container `className` matches `/w-\[393px\]/`.

**TypeScript compile gate (fix #4)**

- [ ] `npx tsc --noEmit` passes with zero errors. Because `AgentData['status']` is a literal union and the dot-color map is typed as `Record<AgentData['status'], string>`, any unhandled status variant causes a compile error rather than a silent runtime miss.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios from `.specs/agent-card/spec.md#scenarios` covered by `AgentCard.test.tsx`: `Default card renders all sections` (via canonical fixture assertions), `Badge renders as a pill`, `Badge dot is decorative`, `Stat card and Dossier card have correct width and radius`, `Hero placeholder renders at correct aspect ratio`, `Outer column respects fixed width`.
- All three badge variant branches (`Deep Cover`, `Active`, `Burned`) must be covered by individual test cases asserting dot color class.

## Dependencies

- Requires: none

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update agent-card` rather than improvising.
