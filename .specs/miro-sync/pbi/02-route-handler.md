# PBI 02: Route Handler and route tests

## Directive

Create `src/app/widgets/miro-sync/api/route.ts` and its colocated test file `src/app/widgets/miro-sync/api/route.test.ts`. These two files land as one atomic unit — the Route Handler is not considered done until its test suite passes.

`route.ts` exports a single `POST` function. It reads `MIRO_ACCESS_TOKEN` and `MIRO_BOARD_ID` from `process.env`, returning HTTP 503 `{ error: "Miro not configured" }` if either is absent. It parses the request via `request.formData()`, validates that `slug` is non-empty and that the screenshot file is present, is PNG or JPEG, and is at most 5 MB — returning HTTP 400 `{ error: "File too large or unsupported type" }` or HTTP 400 `{ error: "Slug is required" }` on failure.

On validation success the route handler performs the base64 conversion: it reads the screenshot `File`'s `ArrayBuffer`, converts it to a base64 string (e.g. via `Buffer.from(arrayBuffer).toString("base64")`), and passes that base64 string as the `data` field to `addImage`. The route handler then calls `createFrame`, `addImage`, and conditionally `addText`/`addStickyNote` from `./miroClient`. It constructs the deep-link URL as `https://miro.com/app/board/<MIRO_BOARD_ID>/?moveToWidget=<frameId>` and returns HTTP 200 `{ url }`. On any thrown error from miroClient it returns HTTP 502 `{ error: "Miro API error" }`.

If the Miro deep-link URL format differs from `https://miro.com/app/board/<boardId>/?moveToWidget=<frameId>` during implementation, update `.specs/miro-sync/spec.md` in the same commit as `api/route.ts`.

`route.test.ts` mocks `./miroClient` via `vi.mock` and uses `vi.stubEnv` for credentials. Tests cover: missing credentials (503), empty slug (400), file too large (400), unsupported file type (400), Miro API failure (502), happy path all fields (200 + correct miroClient call sequence including base64-converted image data), and optional fields omitted (200 + addText/addStickyNote not called).

Scope is limited to the two files listed below.

## Spec pointer

- .specs/miro-sync/spec.md#architecture (api/route.ts entry)
- .specs/miro-sync/spec.md#api-contracts
- .specs/miro-sync/spec.md#definition-of-done (DoD items 4, 7–13, 17–20)
- .specs/miro-sync/spec.md#scenarios (Missing credentials, Empty slug rejected, Screenshot file too large, Unsupported file type, Miro API failure, Happy path, Optional fields omitted)

## Files in scope

- `src/app/widgets/miro-sync/api/route.ts`
- `src/app/widgets/miro-sync/api/route.test.ts`

## Acceptance (from spec Contract)

- [ ] `route.ts` exports a `POST` named export (Next.js Route Handler convention).
- [ ] Returns HTTP 503 `{ error: "Miro not configured" }` when `MIRO_ACCESS_TOKEN` or `MIRO_BOARD_ID` is absent; no miroClient function is called.
- [ ] Returns HTTP 400 `{ error: "Slug is required" }` when the `slug` field is empty or missing; no miroClient function is called.
- [ ] Returns HTTP 400 `{ error: "File too large or unsupported type" }` when the screenshot exceeds 5 MB; no miroClient function is called.
- [ ] Returns HTTP 400 `{ error: "File too large or unsupported type" }` when the screenshot MIME type is not `image/png` or `image/jpeg`; no miroClient function is called.
- [ ] The route handler reads the screenshot `File`'s `ArrayBuffer` and converts it to a base64 string before passing it to `addImage`; the base64 conversion is performed in `route.ts`, not in `miroClient.ts`.
- [ ] Calls `createFrame` with the board ID, token, and `title` equal to the submitted slug value.
- [ ] Calls `addImage` with the base64-encoded screenshot `data` at position `(0, 0)`.
- [ ] Calls `addText` with the code snippet at position `(600, 0)` when code is non-empty; does NOT call `addText` when code is empty or omitted.
- [ ] Calls `addStickyNote` with the note at position `(600, 400)` when note is non-empty; does NOT call `addStickyNote` when note is empty or omitted.
- [ ] Returns HTTP 200 `{ url: "https://miro.com/app/board/<boardId>/?moveToWidget=<frameId>" }` on success, where `frameId` comes from `createFrame`'s returned `id`.
- [ ] Returns HTTP 502 `{ error: "Miro API error" }` when any miroClient call throws.
- [ ] `route.test.ts` uses `vi.mock('./miroClient')` and `vi.stubEnv` for all credential injection.
- [ ] `route.test.ts` covers all seven scenarios listed in the Directive above.
- [ ] The happy-path test in `route.test.ts` asserts that `addImage` is called with a string `data` field (base64), confirming the conversion happened in the route handler.
- [ ] If the deep-link URL format differs from `https://miro.com/app/board/<boardId>/?moveToWidget=<frameId>` at implementation time, `.specs/miro-sync/spec.md` is updated in the same commit as `api/route.ts`.
- [ ] `npm run lint` passes with no errors on both new files.
- [ ] `npm run test:run` passes with no skipped tests.
- [ ] No `process.env` access outside `route.ts` in the widget folder.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios: Missing credentials · Empty slug rejected · Screenshot file too large · Unsupported file type · Miro API failure · Happy path — all fields provided · Optional fields omitted (all in .specs/miro-sync/spec.md#scenarios)

## Dependencies

- Requires: PBI 01 (`miroClient.ts` must exist before `route.ts` can import it; route.test.ts mocks it via `vi.mock`)

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update miro-sync` rather than improvising.
