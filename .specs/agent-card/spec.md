# Feature: Secret Agent Reference Card

## Blueprint

### Context

The learner asked to implement a secret agent reference card matching a Figma design (file `7l48dqa1mjMjWFmguekoRz`, node `23202:159439`, codename "Specter"). The widget is a static, single-agent display card with a hero portrait placeholder, agent identity header, status badge, a stats table, and a dossier prose section. All data is hardcoded inline — no props API, no database, no fetch. The widget lives at `src/app/widgets/agent-card/` and is accessible at `/widgets/agent-card`. This is a display-only, server-rendered component; no interactivity is required in P1 scope.

The design introduces a deliberate visual departure from the platform's dark chrome: the widget overrides the `#030712` page background with a light `#f3f3f3` background, and the cards use `#ffffff` surfaces. The widget page opts out of the shared background via an outer wrapper that applies `-m-[48px] bg-[#f3f3f3] min-h-screen p-[48px]` as described in `AGENTS.md` → Architecture → `layout.tsx` override pattern.

The status badge supports a small hardcoded taxonomy of three values: `Deep Cover`, `Active`, and `Burned`. Each value carries a distinct dot color. P1 scope uses one badge value per card (the sample uses `Deep Cover`). Badge dot is decorative (no semantic ARIA role).

### Decisions

1. **Static, hardcoded data.** Card data is declared as a const object inline in `page.tsx` (or passed as a literal to the card component). No data-fetching, no props abstraction, no database. Future dynamic data binding is deferred to a follow-up spec.

2. **Bundled SVG/gradient hero placeholder.** The hero portrait is a server-rendered `<div>` or `<svg>` placeholder element inside the widget folder. No `<Image>` remote-pattern allowlist is needed, no third-party image dependency is introduced.

3. **Fixed card width; not responsive.** The outer column is `393px` wide, centered within the page. No breakpoint overrides. The widget is not expected to adapt to narrow or wide viewports beyond centering the column.

4. **Badge status taxonomy.** Three values supported: `Deep Cover` (orange dot `#F97316`), `Active` (green dot `#22C55E`), `Burned` (red dot `#EF4444`). The dot is a decorative SVG ellipse `8×8px`. Badge background `#eeeeee` is the same for all three values.

5. **Page background override via wrapper.** `page.tsx` renders an outer `<div className="-m-[48px] bg-[#f3f3f3] min-h-screen p-[48px]">` to replace the dark shell background. The `layout.tsx` chrome (max-width, font variables) is inherited unchanged.

6. **Server component throughout.** The entire widget is rendered on the server. No `"use client"` directive is needed; there is no interactive state. The Inter font is available via `--font-inter` (loaded by `src/app/layout.tsx`).

7. **Dossier renders fully.** Body text is not truncated, not scrollable, not expandable. Whatever text is supplied renders at full height.

### Architecture

- **New files (created by this spec):**
  - `src/app/widgets/agent-card/page.tsx` — server component route for `/widgets/agent-card`. Overrides the shell background via the `-m-[48px]` wrapper pattern. Renders `<AgentCard />` with hardcoded agent data.
  - `src/app/widgets/agent-card/AgentCard.tsx` — server component. Accepts an `AgentData` prop (typed inline or via a local type in the same file). Renders the full card layout: hero placeholder, header with codename + badge, stats table, dossier section.
  - `src/app/widgets/agent-card/AgentCard.test.tsx` — Vitest + Testing Library coverage of rendered structure, stat rows, badge variant rendering, and dossier text.

- **No modifications to existing files.** This widget is fully self-contained. `layout.tsx`, `page.tsx` (home), `src/lib/`, and all other widgets are untouched.

- **Visual Contract — Figma node `23202:159439` (literals from intake, no Figma variables):**

  _Dimensions_
  - Outer column: `w-[393px]`, centered (`mx-auto`)
  - Header card: `w-full` (fills the outer column)
  - Stat card and Dossier card: `w-[359px]`, centered within the outer column (`mx-auto`)
  - Vertical gap between cards: `gap-[12px]` (flex column)
  - Hero image area: aspect ratio `395/256`, full-width within the header card (`w-full`)
  - Stat card and Dossier card: `rounded-[8px]`, `drop-shadow-[0px_2px_2px_rgba(0,0,0,0.05)]`

  _Colors_
  - Page background: `#f3f3f3`
  - Card background: `#ffffff`
  - Row divider: `#e4e4e4` (rendered as `border-b border-[#e4e4e4]`)
  - Label text: `#8b8b8b`
  - Value / title text: `#000000`
  - Badge background: `#eeeeee`
  - Badge dot colors by status: `Deep Cover` → `#F97316`; `Active` → `#22C55E`; `Burned` → `#EF4444`

  _Typography (all Inter via `--font-inter` from `src/app/layout.tsx`)_
  - Codename title ("Specter"): Inter Bold `20px`, line-height `1.2`
  - Stat row label: Inter Medium `13px`, line-height `1.2`
  - Stat row value: Inter Bold `13px`, line-height `1.2`
  - Badge label: Inter Bold `13px`, line-height `1.2`, color `#000000`
  - Dossier heading ("Dossier"): Inter Bold `15px`, line-height `1.2`
  - Dossier body: Inter Regular `12px`, line-height `1.4`

  _Spacing_
  - Header card padding: `p-[16px]`, flex row, `justify-between`, `items-start`
  - Stat card padding: `p-[16px]`
  - Stat row: `py-[10px]`, flex row, `justify-between`
  - Dossier card padding: `p-[16px]`, flex column, `gap-[12px]` between heading and body
  - Badge: `px-[8px] py-[4px]`, `gap-[8px]`, `rounded-[40px]` (pill), flex row, `items-center`

  _Sample content (hardcoded in P1)_
  - Codename: `Specter`
  - Badge label: `Deep Cover`
  - Stats: `Real Name → Classified`, `Agency → Mossad`, `Specialty → Assassination & Sabotage`, `Location → Classified`, `Clearance level → 10 / 10`, `Missions completed → 78`
  - Dossier body: `Identity fully classified. Believed to be behind at least a dozen high-profile neutralizations. No confirmed photograph exists. Rumored to have retired twice.`

  _Hero placeholder_
  - A `<div>` or `<svg>` element spanning the full header card width at the `395/256` aspect ratio. Background: a subtle gradient (e.g. `bg-gradient-to-br from-[#c8c8c8] to-[#a0a0a0]`) sufficient to visually anchor the portrait region. No external image source.

## Contract

### Definition of Done

- [ ] `src/app/widgets/agent-card/page.tsx` exists and is a valid Next.js App Router server component (no `"use client"`).
- [ ] `src/app/widgets/agent-card/AgentCard.tsx` exists and is a server component (no `"use client"`).
- [ ] `src/app/widgets/agent-card/AgentCard.test.tsx` exists and all tests pass under `npm run test:run`.
- [ ] The page overrides the shell background: `page.tsx` root element `className` matches `-m-\[48px\]` and `bg-\[#f3f3f3\]`.
- [ ] The outer column `className` matches `w-\[393px\]`.
- [ ] The hero placeholder renders with aspect ratio `395/256` (observable as `aspect-\[395/256\]` in `className` or equivalent inline style).
- [ ] The codename "Specter" is rendered in an element whose `className` matches `text-\[20px\]` and `font-bold`.
- [ ] The badge renders with `className` matching `rounded-\[40px\]` and `bg-\[#eeeeee\]`.
- [ ] The badge dot for `Deep Cover` renders an element (SVG or `<span>`) with a color class or style resolving to `#F97316`.
- [ ] All six stat rows are present in the DOM with correct label and value text.
- [ ] The dossier section contains an element with text matching `"Dossier"` and the full dossier body text.
- [ ] Stat cards and Dossier card `className` matches `rounded-\[8px\]`.
- [ ] No cross-widget imports. No modifications to `src/lib/`, `src/app/layout.tsx`, or any other widget folder.
- [ ] `npm run lint` passes with zero errors.
- [ ] `npm run build` succeeds (TypeScript compilation included).
- [ ] No `"use client"` directive appears anywhere in `src/app/widgets/agent-card/`.

### Regression Guardrails

- Deleting `src/app/widgets/agent-card/` must fully remove the widget with no dangling references in any other file.
- The hero placeholder must never reference a remote image URL; no `next.config.ts` `remotePatterns` entry is allowed for this widget.
- The `--font-inter` CSS variable (owned by `src/app/layout.tsx`) must not be redeclared or shadowed inside the widget folder.
- Badge dot is `aria-hidden="true"` (decorative). No ARIA role is assigned to the dot element.

### Scenarios

```gherkin
Scenario: Default card renders all sections
  Given the agent-card page is server-rendered at /widgets/agent-card
  When the HTML is parsed by Testing Library
  Then a heading element with text "Specter" is present
  And an element with text "Deep Cover" is present
  And elements with text "Real Name" and "Classified" are both present
  And elements with text "Agency" and "Mossad" are both present
  And elements with text "Specialty" and "Assassination & Sabotage" are both present
  And elements with text "Location" and "Classified" are both present
  And elements with text "Clearance level" and "10 / 10" are both present
  And elements with text "Missions completed" and "78" are both present
  And an element with text "Dossier" is present
  And an element containing "Identity fully classified" is present

Scenario: Page background override is applied
  Given the agent-card page is server-rendered
  When the outermost wrapper element is queried
  Then its className matches /-m-\[48px\]/
  And its className matches /bg-\[#f3f3f3\]/

Scenario: Badge renders as a pill
  Given the agent-card page is server-rendered
  When the badge element is queried
  Then its className matches /rounded-\[40px\]/
  And its className matches /bg-\[#eeeeee\]/

Scenario: Badge dot is decorative
  Given the agent-card page is server-rendered
  When the badge dot element is queried
  Then it has aria-hidden="true"
  And it has no ARIA role attribute

Scenario: Outer column respects fixed width
  Given the agent-card page is server-rendered
  When the column container element is queried
  Then its className matches /w-\[393px\]/

Scenario: Stat card and Dossier card have correct width and radius
  Given the agent-card page is server-rendered
  When the stat card element is queried
  Then its className matches /w-\[359px\]/
  And its className matches /rounded-\[8px\]/
  When the dossier card element is queried
  Then its className matches /w-\[359px\]/
  And its className matches /rounded-\[8px\]/

Scenario: No "use client" directive in the widget
  Given the agent-card widget source files are read
  When each .tsx file under src/app/widgets/agent-card/ is checked
  Then none of them contain the string "use client"

Scenario: Hero placeholder renders at correct aspect ratio
  Given the agent-card page is server-rendered
  When the hero placeholder element is queried
  Then its className matches /aspect-\[395\/256\]/ or it carries an inline style with the equivalent aspect-ratio value
```
