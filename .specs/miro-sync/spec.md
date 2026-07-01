# Feature: Miro Sync Widget

## Blueprint

### Context

The learner wants to push a snapshot of any practice-platform widget to a live Miro board. They fill in a form — a slug identifying the widget being exported, an optional code snippet, a screenshot file, and an optional note — and click "Send to Miro." A Next.js Route Handler receives the multipart form data, calls the Miro REST API v2 to create a frame on a configured board, populates the frame with the uploaded artifacts, and returns a shareable deep-link URL. The URL is shown in a read-only copyable input on success.

The widget is entirely self-contained under `src/app/widgets/miro-sync/`. It never reads, imports, or traverses any sibling widget folder. Credentials (`MIRO_ACCESS_TOKEN`, `MIRO_BOARD_ID`) are read server-side in the Route Handler and never surfaced to the client.

All open questions from the intake are resolved by the Learner Decisions section of `.specs/_intake/miro-sync-v2.md`. Specific resolutions that shape the implementation:

- **Slug** is a required, non-empty free-text field that becomes the Miro frame title (sent as the `title` field of `POST /v2/boards/{boardId}/frames`).
- **Code snippet** is rendered as a plain text item via `POST /v2/boards/{boardId}/texts` (no "code card" type exists in Miro REST API v2).
- **Screenshot** is uploaded as a base64-encoded image via `POST /v2/boards/{boardId}/images`.
- **Note** is rendered as a sticky note via `POST /v2/boards/{boardId}/sticky_notes`.
- **Deep-link URL** is constructed by the Route Handler as `https://miro.com/app/board/<MIRO_BOARD_ID>/?moveToWidget=<frameId>` using the `id` returned by the frames endpoint. The exact format must be verified during `/build` against the Miro docs; if the format differs, the spec is updated in the same commit as the code change (same-commit rule).
- **Layout** inside the frame: items are positioned with explicit `x`/`y` coordinates passed to each Miro API call. Screenshot at origin `(0, 0)`, code text at `(600, 0)`, sticky note at `(600, 400)`. Coordinates are fixed literals; no dynamic layout engine is used.
- **File constraint**: screenshot must be PNG or JPEG, max 5 MB. The Route Handler returns `{ error: "File too large or unsupported type" }` (HTTP 400) if the constraint is violated.
- **Missing credentials**: Route Handler validates `MIRO_ACCESS_TOKEN` and `MIRO_BOARD_ID` at request time; returns `{ error: "Miro not configured" }` (HTTP 503) if either is absent. The widget renders normally without tokens — only the API call fails.
- **Form reset**: the form does not auto-clear after success. The deep-link URL appears below the form in a copyable input. A "Send another" button clears the result and resets the form.

### Architecture

- **API contracts:**
  - `POST /widgets/miro-sync/api` — Route Handler. Accepts `multipart/form-data` with fields: `slug` (string, required), `code` (string, optional), `screenshot` (File, required), `note` (string, optional). On success returns HTTP 200 `{ url: string }`. On validation failure returns HTTP 400 `{ error: string }`. On missing credentials returns HTTP 503 `{ error: string }`. On Miro API failure returns HTTP 502 `{ error: string }`.

- **New files (created by this spec):**
  - `src/app/widgets/miro-sync/page.tsx` — server component route at `/widgets/miro-sync`. Renders the page heading and mounts `<MiroSyncForm />`.
  - `src/app/widgets/miro-sync/MiroSyncForm.tsx` — `"use client"` component. Owns all form state: `slug`, `code`, `screenshot` (File | null), `note`, `status` (`"idle" | "loading" | "success" | "error"`), `resultUrl` (string | null), `errorMessage` (string | null). Submits via `fetch` to `/widgets/miro-sync/api`. Renders the copyable result section on success.
  - `src/app/widgets/miro-sync/CopyInput.tsx` — `"use client"` leaf component. Renders a read-only `<input>` displaying a URL string and an adjacent `Copy` button that calls `navigator.clipboard.writeText(...)` and shows "Copied!" for 2 000 ms before reverting.
  - `src/app/widgets/miro-sync/api/route.ts` — Route Handler (`POST`). Parses multipart form data via the Web `Request` API (`request.formData()`). Validates slug (non-empty), screenshot (present, PNG/JPEG, ≤ 5 MB), and credentials. Calls Miro API to create frame, image, text (if code provided), and sticky note (if note provided). Returns `{ url }` or `{ error }`.
  - `src/app/widgets/miro-sync/miroClient.ts` — internal module exporting `createFrame`, `addImage`, `addText`, `addStickyNote`. Each function takes a board ID, an access token, and the relevant payload; returns the Miro API response. All `fetch` calls to `api.miro.com` are isolated here so tests can mock at this boundary.
  - `src/app/widgets/miro-sync/MiroSyncForm.test.tsx` — Vitest + Testing Library tests for the form component (happy path render, loading state, success state, error display, `console.error` spy).
  - `src/app/widgets/miro-sync/api/route.test.ts` — Vitest tests for the Route Handler: missing credentials, invalid file type, file too large, Miro API failure, happy path. Mocks `miroClient.ts` functions.

- **Dependencies:**
  - No new npm packages. The Web `Request.formData()` API is available in Next.js Route Handlers without additional libraries.
  - `lucide-react` for iconography (already in the project).

- **Constraints:**
  - All Miro client code, multipart parsing, and env-reading logic live inside `src/app/widgets/miro-sync/`. Nothing is added to `src/lib/`.
  - `MIRO_ACCESS_TOKEN` and `MIRO_BOARD_ID` are read via `process.env` inside `api/route.ts` only, never imported into any client component.
  - Tests use `vi.stubEnv` to inject environment variables; `npm run build` and `npm run test:run` must pass with no token set in the environment.
  - No `useMemo`/`useCallback` for memoization — the React Compiler is enabled (`next.config.ts → reactCompiler: true`).
  - The Route Handler file is at `src/app/widgets/miro-sync/api/route.ts`; the widget page is at `src/app/widgets/miro-sync/page.tsx`. These are different route segments — no conflict.

### Decisions

- **Objection 4 (process.env invariant):** Add a static assertion test in PBI 04 — a small test checks that `MiroSyncForm.tsx` source text does not contain `process.env`, catching credential leakage in CI automatically. 2026-07-01.
- **Objection 5 (slug validation):** The slug `<input>` carries the HTML `required` attribute — browser blocks submit before fetch fires. Server 400 path for empty slug still exists as defence-in-depth. 2026-07-01.

### Visual Contract (proposed — confirm with learner)

No Figma reference was provided. The following literals are drawn from `.specs/_templates/design-contract.md`, defaulting to Pomodoro-aligned values.

**Page chrome** (owned by `src/app/layout.tsx`, not overridden):

- Background: `#030712`, max-width `1280px`, padding `48px`.

**Page heading:**

- Text: `"Miro Sync"`, Space Grotesk Bold `36px / 40px`, gradient `linear-gradient(90deg, #51A2FF 0%, #AD46FF 100%)` clipped to text.
- Subtitle: `"Export a widget snapshot to your Miro board."`, Inter Regular `16px / 24px`, color `#99A1AF`.
- Gap between heading and subtitle: `8px`. Gap between header block and form card: `32px`.

**Form card — Option A (Standard, Pomodoro-aligned):**

- Background: `#101828`, border: `1px solid #1E2939`, border radius: `10px`, padding: `33px 33px 32px`.
- Max-width: `640px`, centered in the container.

**Typography — Scale 2 (Compact):**

- Field labels: Inter Regular `14px / 20px`, color `#99A1AF`.
- Input text: Inter Regular `14px / 20px`, color `#FFFFFF`.
- Helper / error text: Inter Regular `12px / 16px`, color `#99A1AF` (helper) or `#EF4444` (error).

**Input fields (text and textarea):**

- Background: `#0B1220`, border: `1px solid #1E2939`, border radius: `8px`, height: `40px` (text), `96px` (textarea), padding `8px 12px`.
- Text `#FFFFFF`, placeholder color `#6B7280`.
- Focus: `outline-none ring-2 ring-[#3B82F6]`.
- Full width within the card.

**File upload input:**

- Styled as a bordered drop-zone area, background `#0B1220`, border `1px dashed #1E2939`, radius `8px`, padding `24px`, centered text `#99A1AF` `12px`.
- Shows selected filename in color `#FFFFFF` once a file is chosen.

**Spacing — Rhythm 1 (8-grid):**

- Gap between form fields: `gap-[16px]`. Gap between form and result section: `gap-[24px]`.

**Color palette — Blue (default, Pomodoro-aligned):**

- Primary action ("Send to Miro"): background `#155DFC`, text `#FFFFFF`.
- "Send another" button: background `#1E2939`, text `#FFFFFF`.
- Focus rings: `focus-visible:ring-2 focus-visible:ring-[#3B82F6]`.
- Primary text: `#FFFFFF`. Secondary text: `#99A1AF`. Error text: `#EF4444`.

**Buttons — Shape C (Rectangle):**

- Height `44px`, auto width, border radius `8px`, `16px` horizontal padding.
- "Send to Miro": `type="submit"`, primary color.
- "Send another": `type="button"`, secondary color.
- "Copy" (inside `CopyInput`): `type="button"`, secondary color, height `40px`, width `80px`.
- Loading state: "Send to Miro" button shows "Sending…" and is `disabled` while the fetch is in flight.

**Result section (visible only on success):**

- Label: `"Miro frame link"`, Inter Regular `14px / 20px`, color `#99A1AF`.
- `CopyInput` component: read-only `<input>` displaying the URL + adjacent `Copy` / `Copied!` button.
- Below the `CopyInput`: "Send another" button.

**Error section (visible only on error):**

- Inline error message in color `#EF4444`, Inter Regular `14px / 20px`, displayed below the "Send to Miro" button.

**Iconography:**

- `lucide-react`, size `16px`, stroke width `2`. Decorative icons `aria-hidden="true"`.

---

## Contract

### Definition of Done

- [ ] `src/app/widgets/miro-sync/page.tsx` exists as a server component (no `"use client"`) and renders `<MiroSyncForm />`.
- [ ] `src/app/widgets/miro-sync/MiroSyncForm.tsx` exists with `"use client"` directive and renders without errors when no environment variables are set.
- [ ] `src/app/widgets/miro-sync/CopyInput.tsx` exists with `"use client"` directive; renders a read-only `<input>` and a `Copy` button.
- [ ] `src/app/widgets/miro-sync/api/route.ts` exists and exports a `POST` function.
- [ ] `src/app/widgets/miro-sync/miroClient.ts` exists and exports `createFrame`, `addImage`, `addText`, `addStickyNote` functions.
- [ ] The form contains a text input for `slug`, a textarea for `code`, a file input for `screenshot`, a textarea for `note`, and a submit button labeled "Send to Miro".
- [ ] The `slug` field is required; the form cannot be submitted with an empty slug (the Route Handler returns HTTP 400 `{ error: "…" }` and the UI displays the error message).
- [ ] The `screenshot` file input is required; the Route Handler returns HTTP 400 `{ error: "File too large or unsupported type" }` when a file exceeding 5 MB or of non-PNG/JPEG type is supplied.
- [ ] The Route Handler returns HTTP 503 `{ error: "Miro not configured" }` when `MIRO_ACCESS_TOKEN` or `MIRO_BOARD_ID` is absent from the environment.
- [ ] The Route Handler calls `createFrame` with `title` equal to the submitted `slug` value.
- [ ] The Route Handler calls `addImage` when a screenshot is provided.
- [ ] The Route Handler calls `addText` when a non-empty code snippet is provided; it does NOT call `addText` when code is empty or omitted.
- [ ] The Route Handler calls `addStickyNote` when a non-empty note is provided; it does NOT call `addStickyNote` when note is empty or omitted.
- [ ] On Miro API failure, the Route Handler returns HTTP 502 `{ error: "Miro API error" }` and the UI displays the error message inline.
- [ ] On success, the Route Handler returns HTTP 200 `{ url: string }` and `MiroSyncForm` renders the `CopyInput` with the returned URL.
- [ ] `CopyInput` calls `navigator.clipboard.writeText(url)` when the `Copy` button is clicked; the button label changes to "Copied!" for 2 000 ms then reverts to "Copy".
- [ ] The "Send to Miro" button is `disabled` and shows "Sending…" while the fetch is in flight.
- [ ] The "Send another" button (visible on success) clears `resultUrl` and resets the form to its initial state.
- [ ] All interactive elements have `type="button"` (or `type="submit"` where appropriate) and a visible `focus-visible:ring-2 focus-visible:ring-[#3B82F6]` focus ring.
- [ ] The form card root element's `className` matches `/rounded-\[10px\]/` and `/bg-\[#101828\]/`.
- [ ] Tests use `vi.stubEnv` for credential injection; `npm run test:run` passes with no `MIRO_ACCESS_TOKEN` or `MIRO_BOARD_ID` in the environment.
- [ ] `MiroSyncForm.test.tsx` includes a `console.error` spy that fails the suite if React emits a hydration warning on mount.
- [ ] `npm run lint` passes with no errors on all new files.
- [ ] `npm run build` succeeds with no token set.
- [ ] `npm run test:run` passes with no skipped tests.
- [ ] No file outside `src/app/widgets/miro-sync/` is created or modified.

### Regression Guardrails

- Deleting `src/app/widgets/miro-sync/` leaves the rest of the repo in a passing `npm run test:run` state.
- `MiroSyncForm.tsx` and `CopyInput.tsx` must not contain any inline `style` prop that assigns a JavaScript `number` (not `string`) to a CSS custom property (Constitution hydration rule).
- Neither client component uses the `font-[var(--font-…)]` Tailwind shorthand; font-family CSS variables use the `[font-family:var(--font-…)]` arbitrary-property form (Constitution hydration rule).
- `process.env.MIRO_ACCESS_TOKEN` and `process.env.MIRO_BOARD_ID` are accessed only inside `src/app/widgets/miro-sync/api/route.ts`, never inside any file with `"use client"`.
- No import from `src/lib/` that names a miro-sync concept; no import from any other widget folder.
- No `useMemo`/`useCallback` introduced (React Compiler is enabled).
- No `// @ts-ignore`, no `--no-verify`, no skipped tests.

### Scenarios

```gherkin
Scenario: Happy path — all fields provided
  Given MIRO_ACCESS_TOKEN and MIRO_BOARD_ID are set in the environment
  And miroClient functions are mocked to resolve successfully
  And the createFrame mock returns { id: "frame123" }
  When the learner fills in slug "flashcard", pastes a code snippet, selects a valid PNG file under 5 MB, and writes a note
  And the learner clicks "Send to Miro"
  Then the Route Handler calls createFrame with title "flashcard"
  And calls addImage with the screenshot data
  And calls addText with the code snippet
  And calls addStickyNote with the note
  And returns HTTP 200 { url: "https://miro.com/app/board/<boardId>/?moveToWidget=frame123" }
  And the CopyInput is visible displaying the returned URL

Scenario: Optional fields omitted — only slug and screenshot provided
  Given MIRO_ACCESS_TOKEN and MIRO_BOARD_ID are set
  And miroClient functions are mocked to resolve successfully
  When the learner fills in slug "pomodoro" and selects a valid PNG file; code and note fields are left empty
  And the learner clicks "Send to Miro"
  Then the Route Handler calls createFrame and addImage
  And does NOT call addText
  And does NOT call addStickyNote
  And returns HTTP 200 { url: "…" }

Scenario: Missing credentials
  Given MIRO_ACCESS_TOKEN is absent from the environment
  When any POST request reaches the Route Handler
  Then the Route Handler returns HTTP 503 { error: "Miro not configured" }
  And the MiroSyncForm displays the error message inline

Scenario: Empty slug rejected
  Given MIRO_ACCESS_TOKEN and MIRO_BOARD_ID are set
  When the learner leaves the slug field empty and clicks "Send to Miro"
  Then the Route Handler returns HTTP 400 { error: "Slug is required" }
  And the MiroSyncForm displays the error message inline
  And no Miro API call is made

Scenario: Screenshot file too large
  Given MIRO_ACCESS_TOKEN and MIRO_BOARD_ID are set
  When the learner submits a screenshot file larger than 5 MB
  Then the Route Handler returns HTTP 400 { error: "File too large or unsupported type" }
  And no Miro API call is made

Scenario: Unsupported file type
  Given MIRO_ACCESS_TOKEN and MIRO_BOARD_ID are set
  When the learner submits a screenshot file with MIME type "image/gif"
  Then the Route Handler returns HTTP 400 { error: "File too large or unsupported type" }
  And no Miro API call is made

Scenario: Miro API failure
  Given MIRO_ACCESS_TOKEN and MIRO_BOARD_ID are set
  And the createFrame mock rejects with an error
  When the learner submits a valid form
  Then the Route Handler returns HTTP 502 { error: "Miro API error" }
  And the MiroSyncForm displays the error message inline

Scenario: Loading state during submission
  Given the learner has filled in all required fields
  When the learner clicks "Send to Miro"
  Then the button label changes to "Sending…" and the button becomes disabled
  And the button reverts to "Send to Miro" (enabled) once the fetch resolves or rejects

Scenario: Copy URL to clipboard
  Given the form has successfully submitted and CopyInput displays a URL
  When the learner clicks the "Copy" button
  Then navigator.clipboard.writeText is called with the displayed URL
  And the button label changes to "Copied!"
  And after 2000 ms the button label reverts to "Copy"

Scenario: Clipboard write rejected
  Given the form has successfully submitted and CopyInput displays a URL
  And navigator.clipboard.writeText is mocked to return a rejected Promise
  When the learner clicks the "Copy" button
  Then the button label does NOT change to "Copied!"
  And the label remains "Copy"

Scenario: Send another resets the form
  Given the form has successfully submitted and the CopyInput and "Send another" button are visible
  When the learner clicks "Send another"
  Then the CopyInput is removed from the DOM
  And the form fields are reset to their initial empty state
  And the "Send to Miro" button is visible and enabled

Scenario: Widget renders without credentials in the environment
  Given MIRO_ACCESS_TOKEN and MIRO_BOARD_ID are NOT set
  When the page at /widgets/miro-sync is rendered
  Then the form is visible with all four fields and the "Send to Miro" button
  And no credential-related error is displayed in the UI (the error appears only after form submission)

Scenario: No hydration mismatch on mount
  Given a console.error spy is installed before mounting MiroSyncForm
  When the component is mounted in a jsdom environment
  Then the spy receives zero calls
```
