# PBI 03: CopyInput leaf component

## Directive

Create `src/app/widgets/miro-sync/CopyInput.tsx`. This is a self-contained `"use client"` leaf component that receives a single `url: string` prop and renders a read-only `<input>` displaying the URL alongside an adjacent "Copy" button. When the button is clicked, the component calls `navigator.clipboard.writeText(url)`. On resolution, the button label changes to "Copied!" for 2 000 ms before reverting to "Copy". If the clipboard write is rejected (e.g. the browser denies permission), the label does NOT change to "Copied!" — it stays "Copy".

All styling follows the Visual Contract in the spec: input background `#0B1220`, border `1px solid #1E2939`, radius `8px`, height `40px`; Copy button height `40px`, width `80px`, background `#1E2939`, radius `8px`; focus rings `focus-visible:ring-2 focus-visible:ring-[#3B82F6]`. No inline `style` prop that assigns a JS `number` to a CSS custom property. Font-family CSS variables use the `[font-family:var(--font-…)]` arbitrary-property form.

A colocated test file `CopyInput.test.tsx` verifies: initial render (read-only input shows URL, button label "Copy"), successful clipboard write (label becomes "Copied!", reverts after 2 000 ms via `vi.useFakeTimers`), rejected clipboard write (label stays "Copy"), and a `console.error` spy that fails if React emits a hydration warning on mount.

Scope is limited to the two files listed below. This PBI has no dependency on any other pending PBI and can land in parallel with PBI 02.

## Spec pointer

- .specs/miro-sync/spec.md#architecture (CopyInput.tsx entry)
- .specs/miro-sync/spec.md#visual-contract (CopyInput / Copy button literals)
- .specs/miro-sync/spec.md#definition-of-done (DoD items 3, 15)
- .specs/miro-sync/spec.md#scenarios (Copy URL to clipboard · Clipboard write rejected)

## Files in scope

- `src/app/widgets/miro-sync/CopyInput.tsx`
- `src/app/widgets/miro-sync/CopyInput.test.tsx`

## Acceptance (from spec Contract)

- [ ] `CopyInput.tsx` carries `"use client"` as its first line.
- [ ] Renders a read-only `<input>` whose value equals the `url` prop.
- [ ] Renders a `<button type="button">` with initial label "Copy".
- [ ] Clicking "Copy" calls `navigator.clipboard.writeText(url)`.
- [ ] On successful clipboard write, button label changes to "Copied!" and reverts to "Copy" after 2 000 ms.
- [ ] On rejected clipboard write, button label remains "Copy".
- [ ] Input `className` matches `/bg-\[#0B1220\]/`, `/rounded-\[8px\]/`, `/h-\[40px\]/`.
- [ ] Copy button `className` matches `/bg-\[#1E2939\]/`, `/h-\[40px\]/`, `/w-\[80px\]/`, `/rounded-\[8px\]/`.
- [ ] Both input and button carry `focus-visible:ring-2` and `focus-visible:ring-\[#3B82F6\]` in their `className`.
- [ ] No inline `style` prop assigns a JS `number` to a CSS custom property.
- [ ] Font-family CSS variables use `[font-family:var(--font-…)]` form, not `font-[var(--font-…)]`.
- [ ] No `useMemo`/`useCallback` in the file.
- [ ] `CopyInput.test.tsx` installs a `console.error` spy before each mount; the spy receives zero calls on clean mount.
- [ ] `CopyInput.test.tsx` uses `vi.useFakeTimers` to advance 2 000 ms and confirm label reversion.
- [ ] `npm run lint` passes with no errors on both new files.
- [ ] `npm run test:run` passes with no skipped tests.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios: Copy URL to clipboard · Clipboard write rejected (in .specs/miro-sync/spec.md#scenarios)

## Dependencies

- Requires: none

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update miro-sync` rather than improvising.
