# Topic: Miro Sync — Form-driven widget artifact export to Miro

## Learner Decisions (resolving /challenge objections)

- **Objection 1 (Miro API primitives):** "code card" fiction dropped. Actual primitives used: `POST /v2/boards/{boardId}/frames` (frame), `POST /v2/boards/{boardId}/images` (screenshot), `POST /v2/boards/{boardId}/texts` (code snippet as plain text item), `POST /v2/boards/{boardId}/sticky_notes` (note). Deep-link URL shape (`https://miro.com/app/board/<boardId>/?moveToWidget=<frameId>`) to be verified against Miro docs during `/build`.
- **Objection 2 ("one-step" framing):** Removed. Widget is described as "form-driven artifact export" — no "one step" claim in intake or spec Contract.
- **Objection 3 ("v2" naming):** Widget folder will be `src/app/widgets/miro-sync/` (no version suffix). No prior widget exists; this is a fresh widget.
- **Objection 4 (upload size ceiling):** 5 MB max, PNG/JPEG only. Route Handler returns `{error: "File too large or unsupported type"}` if exceeded.
- **Objection 5 (missing credentials):** Route Handler validates env at request time; returns `{error: "Miro not configured"}` if absent. Widget renders normally without tokens. Tests use `vi.stubEnv`. `npm run build` and `npm run test:run` pass with no token set.
- **Objection 6 (copyable input):** Read-only `<input>` with adjacent `Copy` button that writes to `navigator.clipboard` and shows a 2-second "Copied!" confirmation. Isolated to a small `"use client"` leaf component.
- **Objection 7 (lib/ risk):** All Miro client code, multipart parsing, and env-reading logic live inside `src/app/widgets/miro-sync/`. Nothing lands in `src/lib/`.
- **Objection 8 (slug usage):** Slug becomes the Miro frame title. It is a required field (non-empty) and sent to the Miro frames API as `title`.

## Sources

- Signal (inline, 2026-07-01): "Build a Miro Sync widget at src/app/widgets/miro-sync/ that lets a learner push a widget snapshot to a Miro board in one step — with zero coupling to sibling widget folders. The widget UI is a form with: (1) a free-text slug/route input (the learner types e.g. 'flashcard'), (2) an optional paste-area for code snippets, (3) a file upload for a screenshot, (4) an optional note field, and a 'Send to Miro' button. On submit, a Next.js Route Handler (API route) receives the multipart form data and calls the Miro REST API to create a frame on a configured board containing: the uploaded screenshot as an image item, the pasted code as a code card (if provided), and the note as a sticky note (if provided). The Route Handler returns the Miro frame deep-link URL, displayed in a copyable input on success. Credentials (MIRO_ACCESS_TOKEN, MIRO_BOARD_ID) are env vars read server-side. The widget never reads, imports, or traverses any other widget's folder. Tests mock the Miro HTTP boundary."

## Patterns

### P1: Core value proposition — form-driven artifact export to Miro

The widget enables a learner to push a snapshot of any widget from the practice platform to a live Miro board. The learner provides the artifacts (screenshot file, optional code paste, optional note); the widget handles the Miro API calls and returns a shareable frame link. No sibling-widget coupling.

_Source:_ "lets a learner push a widget snapshot to a Miro board in one step" and "The widget never reads, imports, or traverses any other widget's folder."

### P2: Form inputs — slug, code paste-area, screenshot upload, optional note

The widget UI is a form with four fields:

1. Free-text slug/route input (e.g., "flashcard") — identifies which widget the learner is exporting
2. Optional paste-area for code snippets
3. File upload for a screenshot
4. Optional note field
5. A "Send to Miro" button to submit

_Source:_ "The widget UI is a form with: (1) a free-text slug/route input (the learner types e.g. 'flashcard'), (2) an optional paste-area for code snippets, (3) a file upload for a screenshot, (4) an optional note field, and a 'Send to Miro' button."

### P3: Route Handler orchestration and Miro API calls

On form submit, a Next.js Route Handler:

1. Receives multipart form data (slug, code snippet, screenshot file, note)
2. Calls the Miro REST API (`POST /v2/boards/{boardId}/frames`) to create a frame
3. Populates the frame with Miro API primitives:
   - Screenshot → `POST /v2/boards/{boardId}/images` (image item, base64 or URL)
   - Code snippet → `POST /v2/boards/{boardId}/texts` (plain text item; no "code card" type exists in Miro REST API v2)
   - Note → `POST /v2/boards/{boardId}/sticky_notes` (sticky note item)
4. Returns the constructed Miro frame deep-link URL to the client

Note: All Miro client code, multipart parsing helpers, and env-reading logic live inside `src/app/widgets/miro-sync/` — nothing lands in `src/lib/`.

_Source:_ Signal + Miro REST API v2 primitives (frames, images, texts, sticky_notes).

### P4: Success output — copyable Miro frame deep-link

On successful creation, the Route Handler returns a Miro frame deep-link URL, which is displayed in a copyable input field on the client.

_Source:_ "displayed in a copyable input on success."

### P5: Credentials — environment variables, server-side only

API credentials (`MIRO_ACCESS_TOKEN`, `MIRO_BOARD_ID`) are injected via environment variables and read server-side in the Route Handler. No credentials are exposed to the client.

_Source:_ "Credentials (MIRO_ACCESS_TOKEN, MIRO_BOARD_ID) are env vars read server-side."

### P6: Zero coupling to sibling widgets

The widget does **not** read, import, or traverse any other widget's folder at runtime or build-time. The slug is user-entered free text; no filesystem enumeration occurs.

_Source:_ "The widget never reads, imports, or traverses any other widget's folder."

### P7: Testing strategy — mock at Miro HTTP boundary

Tests mock the Miro REST API HTTP calls (the boundary between the Route Handler and the external Miro service), not the form submission or internal Route Handler logic.

_Source:_ "Tests mock the Miro HTTP boundary."

## Open Questions

1. **Frame deep-link URL format** — What is the exact structure of the Miro frame deep-link the Route Handler returns?
   - Is it `https://miro.com/app/board/<MIRO_BOARD_ID>/?moveToWidget=<frameId>`?
   - Or a different format?
   - Does the Route Handler construct it, or does the Miro API return it directly?

2. **Slug semantics** — Is the slug used for any purpose other than user reference/documentation?
   - Does it label the Miro frame (e.g., as the frame title)?
   - Is it stored anywhere (e.g., in frame metadata or a tag on the Miro board)?
   - Or is it purely informational (the learner types it as context but it does not affect the export)?

3. **Code snippet rendering on Miro** — What does "code card" mean in Miro's API?
   - Is this a Miro code/embed card, a sticky note with code formatting, or a text shape?
   - Should the code be syntax-highlighted on the Miro board?
   - Does it have a language tag (e.g., "TypeScript")?

4. **Screenshot item placement** — How are the screenshot, code card, and optional note positioned/grouped in the Miro frame?
   - Are they automatically laid out, or does the widget define a specific grid/spacing?
   - Are they grouped into a container or placed as loose items?

5. **Error scenarios** — What happens on failure (e.g., invalid Miro credentials, API rate limit, network error)?
   - Does the Route Handler return an error JSON response (e.g., `{error: "message"}`)?
   - How is the error displayed to the user (inline message, toast, modal)?

6. **Form validation** — What validation occurs before the Route Handler is invoked?
   - Is the screenshot upload required, or is it optional?
   - Are there file size limits on the screenshot or code snippet?
   - Is the slug validated (e.g., non-empty, max length)?

7. **Client component state** — How does the form clear/reset after success?
   - Is the form cleared immediately after a successful submit, or does the learner dismiss the success message first?
   - Is there a "start over" or "export another" button?

## Candidate Problems

- **P1 + P2 + P3 + P4 + P5 + P6:** Core Miro export pipeline — form submission → Route Handler → Miro API → deep-link display, with zero sibling-widget coupling.
- **P3:** Route Handler implementation — multipart form data parsing, Miro API integration, frame creation with screenshot/code/note items.
- **P2:** Form UI and validation — slug input, code paste-area, file upload, note field, submission button, reset/success workflow.
- **P4:** Success feedback — copyable deep-link input, UX for URL copy action.
- **P5:** Credential injection — environment variable reading, credential handling in dev/build/test/deploy contexts.
- **P7:** Test coverage — mocking Miro HTTP calls, testing Route Handler logic (happy path + error scenarios), form submission flow.
- **OQ1 + OQ2:** Miro URL format and slug semantics — clarify the exact deep-link URL shape and whether slug is used in Miro metadata.
- **OQ3 + OQ4:** Miro content structure — define "code card" and layout/grouping strategy for screenshot/code/note items on the board.
