# PBI 05: Server component route page

## Directive

Create `src/app/widgets/miro-sync/page.tsx`. This is a Next.js server component (no `"use client"` directive) that registers the `/widgets/miro-sync` route. It renders a page heading block ("Miro Sync" title and subtitle) and mounts `<MiroSyncForm />`.

The heading block follows the Visual Contract: the title "Miro Sync" uses Space Grotesk Bold 36px with a gradient `linear-gradient(90deg, #51A2FF 0%, #AD46FF 100%)` clipped to text; the subtitle "Export a widget snapshot to your Miro board." uses Inter Regular 16px color `#99A1AF`; gap between title and subtitle `8px`; gap between the header block and the form card `32px`. The page chrome (background `#030712`, max-width `1280px`, padding `48px`) is inherited from `src/app/layout.tsx` and not overridden here.

No test file is produced in this PBI: the route page is a thin server wrapper with no logic; the component it mounts is tested in PBI 04.

Scope is limited to the single file listed below.

## Spec pointer

- .specs/miro-sync/spec.md#architecture (page.tsx entry)
- .specs/miro-sync/spec.md#visual-contract (page heading literals)
- .specs/miro-sync/spec.md#definition-of-done (DoD items 1, 21)
- .specs/miro-sync/spec.md#scenarios (Widget renders without credentials in the environment)

## Files in scope

- `src/app/widgets/miro-sync/page.tsx`

## Acceptance (from spec Contract)

- [ ] `src/app/widgets/miro-sync/page.tsx` exists with no `"use client"` directive (server component).
- [ ] The file imports and renders `<MiroSyncForm />` from `./MiroSyncForm`.
- [ ] The page heading text "Miro Sync" is present in the JSX.
- [ ] The subtitle text "Export a widget snapshot to your Miro board." is present in the JSX.
- [ ] The heading `className` applies a gradient-to-text pattern (e.g. `bg-clip-text text-transparent` with an inline `backgroundImage` or Tailwind arbitrary `bg-[linear-gradient(...)]`).
- [ ] Gap between heading block and form: `className` matches `/gap-\[32px\]/` or `mt-[32px]` on the form wrapper.
- [ ] No file outside `src/app/widgets/miro-sync/` is created or modified.
- [ ] `npm run lint` passes with no errors on the new file.
- [ ] `npm run build` succeeds with no token set in the environment.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run && npm run build`
- Scenarios: Widget renders without credentials in the environment (in .specs/miro-sync/spec.md#scenarios)

## Dependencies

- Requires: PBI 04 (`MiroSyncForm.tsx` must exist before `page.tsx` can import it)

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update miro-sync` rather than improvising.
