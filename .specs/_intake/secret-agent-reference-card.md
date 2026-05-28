# Topic: Secret Agent Reference Card

## Learner Decisions (resolving /challenge objections)

_Date: 2026-05-28. Captured during /discover orchestration in response to Critic objections #1–#7._

- **Visual fidelity (resolves #1, #7):** "Re-extract exact tokens from Figma". Figma MCP returned design context for node `23202:159439` ("Specter"). Tokens are captured under **Design Tokens (from Figma node 23202:159439)** below. The status badge dot is treated as decorative (per #7) — fixed orange color, no semantic taxonomy.
- **Hero portrait image source (resolves #2):** "Bundled SVG/gradient placeholder". Asset lives inside the widget folder; no `next.config.ts` remote-pattern allowlist needed; no third-party image dependency.
- **Scope bundle (resolves #3, #4, #5):** "Static card + status variants". P1 is the sole problem in scope. Card data is hardcoded inline. Dossier renders fully (no truncation/scroll). Card width is the design width (~393px container, ~359px inner cards); not responsive in this widget. Badge supports a small status taxonomy (e.g. Deep Cover, Active, Burned) with different colors — to be enumerated in the spec. P2–P5 deferred to future intakes.
- **Folder name (resolves #6):** "agent-card". Widget lives at `src/app/widgets/agent-card/`, matching branch `widget/agent-card`.

## Design Tokens (from Figma node 23202:159439)

Extracted via `mcp__figma-desktop__get_design_context`. The Figma file has no published variables (`get_variable_defs` returned `{}`), so values below are inline literals from the design.

### Dimensions
- Outer column width: `393px`
- Header card width: full of outer column (`w-full`)
- Stat card and Dossier card width: `359px`
- Card vertical gap (between header, stat card, Dossier card): `12px`
- Hero image aspect ratio: `395/256`, full-width within header card
- Stat card and Dossier card: `rounded-[8px]`, `drop-shadow-[0px_2px_2px_rgba(0,0,0,0.05)]`

### Colors
- Page background: `#f3f3f3`
- Card background: `#ffffff`
- Row divider: `#e4e4e4` (`border-b`)
- Label text: `#8b8b8b`
- Value/title text: `#000000` (black)
- Badge background: `#eeeeee`
- Badge status dot: orange (decorative SVG ellipse, 8×8 px)

### Typography (Inter)
- Title "Specter": Inter **Bold** `20px`, line-height `1.2`
- Stat row label: Inter **Medium** `13px`, line-height `1.2`
- Stat row value: Inter **Bold** `13px`, line-height `1.2`
- Badge label: Inter **Bold** `13px`, line-height `1.2`, black
- Dossier heading: Inter **Bold** `15px`, line-height `1.2`
- Dossier body: Inter **Regular** `12px`, line-height `1.4`

### Spacing
- Header card padding: `16px` (all sides), flex row, space-between
- Stat card padding: `16px` (all sides)
- Stat row vertical padding: `10px` (top + bottom), space-between
- Dossier card padding: `16px` (all sides), `gap-[12px]` between heading and body
- Badge: `px-[8px] py-[4px]`, `gap-[8px]`, `rounded-[40px]` (pill)

### Content (sample copy from the design)
- Codename: `Specter`
- Badge label: `Deep Cover`
- Stat rows (label → value):
  - `Real Name` → `Classified`
  - `Agency` → `Mossad`
  - `Specialty` → `Assassination & Sabotage`
  - `Location` → `Classified`
  - `Clearance level` → `10 / 10`
  - `Missions completed` → `78`
- Dossier body: `Identity fully classified. Believed to be behind at least a dozen high-profile neutralizations. No confirmed photograph exists. Rumored to have retired twice.`

## Sources

1. **Figma design** — https://www.figma.com/design/7l48dqa1mjMjWFmguekoRz/Valio-Aimo-Portaali?node-id=23202-159437&m=dev (nodeId: 23202:159437)
2. **Signal statement** — "I want to implement a secret agent reference card. Implement this design from Figma."

## Patterns

### Card layout and composition
- Top-level container is a vertical card layout with rounded corners and light background.
- Hero image (portrait photo) anchored at the top, full-width within the card, with rounded corners.
- Card content area below the image contains metadata and text sections.

### Header section with agent identity
- Codename displayed as large title (e.g. "Specter").
- Status badge in the top-right (e.g. "Deep Cover" with orange/yellow background).
- Badge has icon indicator (orange dot) suggesting an active status category.

### Metadata table (Agent Stats)
- Key-value pairs arranged in two columns: label on left (subdued gray text), value on right (bold/dark).
- Six fields displayed: Real Name, Agency, Specialty, Location, Clearance Level, Missions Completed.
- Horizontal dividers between rows, light gray background for the entire table section.
- All values in the sample are right-aligned.

### Dossier section
- Heading "Dossier" in bold.
- Prose body text (multi-line, gray text) providing biographical/background narrative.
- Examples: classification status, operational history, retirement rumors.

### Visual styling observed
- Color palette: dark text on light background, orange accent for badge, light gray for labels and dividers.
- Typography: sans-serif, bold for headings and values, regular for labels and body text.
- Spacing: generous padding around card, gaps between sections.

## Open Questions

1. **Data source & interactivity** — Is this card static (hardcoded agent data) or dynamic (data passed as props, from a database, or fetched)? (hypothesis: learner intent is to implement the design as shown; data binding could follow in a later iteration)

2. **Card dimensions & responsiveness** — What is the card's fixed width, or does it respond to viewport width? The screenshot suggests a mobile/narrow viewport (approx 320-400px wide); is that the target, or should the card be responsive across breakpoints?

3. **Dossier text length** — Is the Dossier section a fixed-height expandable container, or does it scroll if text overflows? The screenshot shows a modest text block; edge-case behavior (very long text) is unclear.

4. **Badge semantics** — Is the "Deep Cover" badge a fixed label or a data-driven status field? Are there other possible badge values, and do they change the badge appearance (color, icon)?

5. **Agent data schema** — What fields exist beyond those shown? Are additional agents to be displayed, or is this a single-agent reference card?

6. **Widget scope** — Is this a single agent card, a card within a list/grid of agents, or a modal/page dedicated to agent profiles?

## Candidate Problems

- **P1: Implement a single-agent reference card component** matching the Figma design (hero image, codename, badge, stat table, dossier section).
- **P2: Determine data binding model** — how the card receives agent data (props, API, mock, hardcoded).
- **P3: Define responsive behavior** — card layout and sizing across viewport widths.
- **P4: Clarify badge & status field semantics** — what values are valid, how they affect appearance.
- **P5: Handle Dossier text overflow** — scrollable, expandable, or fixed-height truncation.
