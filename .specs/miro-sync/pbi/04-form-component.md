# PBI 04: MiroSyncForm component and form tests

## Directive

Create `src/app/widgets/miro-sync/MiroSyncForm.tsx` and `src/app/widgets/miro-sync/MiroSyncForm.test.tsx`. These two files land as one atomic unit.

`MiroSyncForm.tsx` is a `"use client"` component that owns all form state: `slug` (string), `code` (string), `screenshot` (File | null), `note` (string), `status` (`"idle" | "loading" | "success" | "error"`), `resultUrl` (string | null), `errorMessage` (string | null). On submit it calls `fetch("/widgets/miro-sync/api", { method: "POST", body: FormData })`. While the fetch is in flight, `status` is `"loading"` — the "Send to Miro" button shows "Sending…" and is `disabled`. On HTTP 200 it sets `status` to `"success"` and stores `resultUrl`; it renders `<CopyInput url={resultUrl} />` and a "Send another" button. On any non-200 response or network error it sets `status` to `"error"` and stores `errorMessage`; it renders the error message inline in color `#EF4444`. The "Send another" button clears `resultUrl`, resets `errorMessage`, and resets all form fields to their initial empty state.

The slug `<input>` carries the HTML `required` attribute so the browser blocks submission before fetch fires when the field is empty. The server HTTP 400 path for an empty slug still exists as defence-in-depth.

`MiroSyncForm.tsx` must not read `process.env` under any circumstances — credentials are accessed only in the server-side Route Handler.

Styling follows the Visual Contract: form card `bg-[#101828] rounded-[10px] border border-[#1E2939] p-[33px] max-w-[640px] mx-auto`; field gaps `gap-[16px]`; labels Inter Regular 14px `#99A1AF`; inputs `bg-[#0B1220] border border-[#1E2939] rounded-[8px]`; "Send to Miro" button `bg-[#155DFC] h-[44px] rounded-[8px]`; all interactive elements carry `focus-visible:ring-2 focus-visible:ring-[#3B82F6]`. No inline `style` prop that assigns a JS `number` to a CSS custom property. Font-family CSS variables use the `[font-family:var(--font-…)]` arbitrary-property form. No `useMemo`/`useCallback`.

`MiroSyncForm.test.tsx` covers: happy-path render (all four fields and submit button visible when no env vars set), loading state (button disabled, label "Sending…"), success state (CopyInput visible, "Send another" button visible), error display (error message rendered in DOM), "Send another" resets form, a `console.error` spy that fails if React emits a hydration warning on mount, a static assertion that `MiroSyncForm.tsx` source text does not contain `process.env`, and assertions that fetch is called with URL `/widgets/miro-sync/api` and method `POST`. Tests mock `fetch` via `vi.fn()` or `vi.stubGlobal`.

Scope is limited to the two files listed below. The route (`page.tsx`) is not created here.

## Spec pointer

- .specs/miro-sync/spec.md#architecture (MiroSyncForm.tsx entry)
- .specs/miro-sync/spec.md#visual-contract (form card, field, button, result section, error section literals)
- .specs/miro-sync/spec.md#decisions (Objection 4 — process.env invariant, Objection 5 — slug required attribute)
- .specs/miro-sync/spec.md#definition-of-done (DoD items 2, 6, 13–14, 16–17, 18–20)
- .specs/miro-sync/spec.md#scenarios (Happy path · Loading state · Miro API failure · Send another resets · Widget renders without credentials · No hydration mismatch)

## Files in scope

- `src/app/widgets/miro-sync/MiroSyncForm.tsx`
- `src/app/widgets/miro-sync/MiroSyncForm.test.tsx`

## Acceptance (from spec Contract)

- [ ] `MiroSyncForm.tsx` carries `"use client"` as its first line.
- [ ] Renders without errors when no `MIRO_ACCESS_TOKEN` or `MIRO_BOARD_ID` is in the environment.
- [ ] The form contains: a text `<input>` for `slug`, a `<textarea>` for `code`, a file `<input>` for `screenshot`, a `<textarea>` for `note`, and a `<button type="submit">` labeled "Send to Miro".
- [ ] The slug `<input>` has the `required` HTML attribute.
- [ ] While fetch is in flight, the submit button shows "Sending…" and is `disabled`.
- [ ] On HTTP 200, `<CopyInput url={resultUrl} />` is rendered and the "Send another" `<button type="button">` is visible.
- [ ] On non-200 response, an inline error message is displayed in color `#EF4444` containing the server-returned error text.
- [ ] Clicking "Send another" removes `CopyInput` from the DOM, resets all form fields to empty, and makes the submit button visible and enabled.
- [ ] The form card root `className` matches `/rounded-\[10px\]/` and `/bg-\[#101828\]/`.
- [ ] "Send to Miro" button `className` matches `/bg-\[#155DFC\]/` and `/h-\[44px\]/` and `/rounded-\[8px\]/`.
- [ ] All interactive elements carry `focus-visible:ring-2` and `focus-visible:ring-[#3B82F6]` in their `className`.
- [ ] No inline `style` prop assigns a JS `number` to a CSS custom property.
- [ ] Font-family CSS variables use `[font-family:var(--font-…)]` form, not `font-[var(--font-…)]`.
- [ ] No `useMemo`/`useCallback` in the file.
- [ ] `MiroSyncForm.tsx` does not contain `process.env` anywhere in its source text.
- [ ] `MiroSyncForm.test.tsx` installs a `console.error` spy before each mount; the spy receives zero calls on clean mount.
- [ ] `MiroSyncForm.test.tsx` mocks `fetch` rather than making real HTTP calls.
- [ ] `MiroSyncForm.test.tsx` asserts that when the form is submitted, `fetch` is called with URL `/widgets/miro-sync/api` and method `POST`.
- [ ] `MiroSyncForm.test.tsx` contains a static assertion test that reads the source text of `MiroSyncForm.tsx` (e.g. via `import.meta.url` / `fs.readFileSync`) and asserts it does not contain the string `process.env`.
- [ ] `npm run lint` passes with no errors on both new files.
- [ ] `npm run test:run` passes with no skipped tests.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios: Happy path (UI side) · Loading state during submission · Miro API failure (UI side) · Send another resets the form · Widget renders without credentials · No hydration mismatch on mount (all in .specs/miro-sync/spec.md#scenarios)

## Dependencies

- Requires: PBI 03 (`CopyInput.tsx` must exist before `MiroSyncForm.tsx` can import it)

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update miro-sync` rather than improvising.
