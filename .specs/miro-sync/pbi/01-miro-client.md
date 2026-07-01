# PBI 01: Miro API client module

## Directive

Create `src/app/widgets/miro-sync/miroClient.ts` and its colocated test file `src/app/widgets/miro-sync/miroClient.test.ts`. These two files land as one atomic unit — the client module is not considered done until its test suite passes.

`miroClient.ts` is the sole boundary between widget code and the Miro REST API v2. It exports four named async functions — `createFrame`, `addImage`, `addText`, `addStickyNote` — each accepting a board ID, an access token, and the relevant payload, and each returning the parsed Miro API JSON response. All `fetch` calls to `https://api.miro.com` are isolated here so the Route Handler tests can mock at this module boundary using `vi.mock`. No business logic (validation, credential reading) lives in this file.

`addImage` accepts `(boardId: string, token: string, payload: { data: string; title: string; position: { x: number; y: number } })` where `data` is a base64-encoded string produced by the caller (the Route Handler). `miroClient.ts` does not perform any base64 conversion — that responsibility belongs to `api/route.ts`.

`miroClient.test.ts` stubs `fetch` globally (via `vi.stubGlobal` or equivalent) and asserts the correct URL, HTTP method, `Authorization: Bearer <token>` header, and body shape for each of the four functions.

## Spec pointer

- .specs/miro-sync/spec.md#architecture (miroClient.ts entry)
- .specs/miro-sync/spec.md#definition-of-done (DoD item 5)

## Files in scope

- `src/app/widgets/miro-sync/miroClient.ts`
- `src/app/widgets/miro-sync/miroClient.test.ts`

## Acceptance (from spec Contract)

- [ ] `src/app/widgets/miro-sync/miroClient.ts` exists and exports `createFrame`, `addImage`, `addText`, `addStickyNote` as named exports.
- [ ] `createFrame` calls `POST https://api.miro.com/v2/boards/{boardId}/frames` with `Authorization: Bearer {token}` and returns the parsed response body.
- [ ] `addImage` calls `POST https://api.miro.com/v2/boards/{boardId}/images` with `Authorization: Bearer {token}` and returns the parsed response body. Its payload parameter shape is `{ data: string; title: string; position: { x: number; y: number } }` where `data` is a base64 string.
- [ ] `addText` calls `POST https://api.miro.com/v2/boards/{boardId}/texts` with `Authorization: Bearer {token}` and returns the parsed response body.
- [ ] `addStickyNote` calls `POST https://api.miro.com/v2/boards/{boardId}/sticky_notes` with `Authorization: Bearer {token}` and returns the parsed response body.
- [ ] No `process.env` access anywhere in `miroClient.ts`.
- [ ] No `"use client"` directive.
- [ ] No import from `src/lib/` or any other widget folder.
- [ ] `miroClient.test.ts` stubs `fetch` globally before each test and restores it after.
- [ ] `miroClient.test.ts` asserts that `createFrame` calls fetch with the URL `https://api.miro.com/v2/boards/{boardId}/frames`, method `POST`, and `Authorization: Bearer <token>` header.
- [ ] `miroClient.test.ts` asserts that `addImage` calls fetch with the URL `https://api.miro.com/v2/boards/{boardId}/images`, method `POST`, `Authorization: Bearer <token>` header, and a body containing the `data` (base64 string), `title`, and `position` fields.
- [ ] `miroClient.test.ts` asserts that `addText` calls fetch with the URL `https://api.miro.com/v2/boards/{boardId}/texts`, method `POST`, and `Authorization: Bearer <token>` header.
- [ ] `miroClient.test.ts` asserts that `addStickyNote` calls fetch with the URL `https://api.miro.com/v2/boards/{boardId}/sticky_notes`, method `POST`, and `Authorization: Bearer <token>` header.
- [ ] `npm run lint` passes with no errors on both new files.
- [ ] `npm run test:run` passes with no skipped tests.

## Verification

- Quality gates: `npm run lint && npx tsc --noEmit && npm run test:run`
- Scenarios: URL, method, and auth header assertions for each of the four exported functions, exercised directly in `miroClient.test.ts`.

## Dependencies

- Requires: none

## Refinement rule

If reality diverges from the spec while implementing, stop and request a `/spec update miro-sync` rather than improvising.
