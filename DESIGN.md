# Goodlane — Design System Contract

This document is the source of truth for how Goodlane looks and feels. Every
AI-generated edit to `frontend/` MUST read this file first and adhere to it.
Human edits should do the same.

Stack: vanilla HTML + vanilla CSS + vanilla JS. **No Tailwind. No component
libraries. No build step.** Fight the urge to add a framework — the plain-CSS
approach is a deliberate constraint that keeps the payload tiny (~1 MB total
across the static site) and makes every rule scannable in `frontend/styles/app.css`.

---

## 1. Visual Identity

**Personality.** Trustworthy educational institution meets modern SaaS. Warm
without being soft. Serious without being corporate-stiff. Should feel like
something a Texas parent hands to their teenager and neither is embarrassed
by it.

**Anti-examples — what Goodlane must NOT look like:**
- Aceable, DriversEd.com, iDriveSafely — those are dated, over-branded, upsell-heavy
- Duolingo — too playful, too gamified-cartoon
- Notion / Linear defaults — too flat-cold-startup, no warmth
- "AI slop" hallmarks: pastel gradients, floating cards with rainbow drop shadows,
  cartoon 3D emoji icons, hero backgrounds
  with animated blobs, colored top-border stripes on cards
- Serif-heavy legal/law-firm sites

**Reference brands (aesthetic direction, not copying):**
- Stripe.com marketing pages — quiet confidence, tight typography, restrained color
- Vercel.com — cleanliness, but with more warmth than they use
- Calm eco / outdoor brands — soft green ground, pine type, photography over illustration

---

## 2. Typography

### One typeface (loaded from Google Fonts)

- **Everything**: `Manrope` (weights `400 500 600 700 800`) — landing page and
  every in-course page. Headings differ from body by weight and tracking only.
- **No second or third typeface.** No serif, no monospace — eyebrow tags use
  Manrope uppercase with wide tracking.

### CSS token names (defined in `frontend/styles/app.css`)

```css
--font-body:    'Manrope', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
--font-display: 'Manrope', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
```

Every page loads `family=Manrope:wght@400;500;600;700;800`. Never write a
font name in a page's CSS — use `var(--font-body)` / `var(--font-display)`.

### Scale

| Element | Weight | Tracking | Line-height |
|---|---|---|---|
| Hero h1 (landing, uppercase) | 600 | `-0.035em` | `0.98` |
| Page h1 (app) | 800 | `-0.035em` | `1.05` |
| Section h2 | 800 | `-0.025em` | `1.10` |
| Card h3 | 700–800 | `-0.02em` | `1.15` |
| Body copy | 400 | `-0.003em` | `1.6` |
| Buttons | 700 | `0` | `1.2` |
| Eyebrows / labels | 700 uppercase | `0.12–0.16em` | `1.3` |
| Numbers (prices, stats) | 800 | `-0.02em` | `1.0` |

### Logo

The wordmark is the image `frontend/img/logo.png` (pine "goodlane" + leaf).
Never re-type it as text or rebuild it in SVG:

```html
<img class="brand-logo" src="img/logo.png?v=1" width="706" height="196" alt="Goodlane" />
```

---

## 3. Color Tokens

All colors are CSS variables in `frontend/styles/app.css`. **Never hardcode a
hex value in HTML or inline styles.** If you need a color that doesn't exist,
add a variable — don't paste a hex. (Exceptions: scene art inside the drive
sim, hazard drill and road-sign graphics, where real-world colors are content.)

The palette is **eco: pine ink, leaf-sage actions, white background** —
matched to the logo. The landing page and the app share it.

### Surfaces

| Token | Value | Use |
|---|---|---|
| `--bg-1` | `#ffffff` | Course page background (white). The landing keeps its green-white `--lp-ground` (`#f6f9f3`). |
| `--bg-2` | `#ffffff` | Cards, panels, modals |
| `--bg-3` | `#f0f5ed` | Recessed (inputs, inset rows) |
| `--bg-0` | `#e9f2e7` | Section divider |

### Ink (text)

| Token | Value | Use |
|---|---|---|
| `--ink-50`  | `#173828` | Headlines |
| `--ink-100` | `#28483a` | Body |
| `--ink-300` | `#2f5241` | Secondary heading |
| `--ink-500` | `#52695d` | Muted body, captions, labels |
| `--ink-700` | `#56695e` | Tertiary |
| `--ink-900` | `#b9cbbd` | Placeholder, disabled |

### Borders

| Token | Value | Use |
|---|---|---|
| `--hairline`        | `#d8e5d9` | Default 1px border |
| `--hairline-strong` | `#bcd2c1` | Secondary button border, hover border |

### Brand — leaf green

| Token | Value | Use |
|---|---|---|
| `--signal`       | `#2e7d5b` | Links, active states, filled chips with white text (`--on-signal`) |
| `--signal-soft`  | `#57b48c` | **Primary CTA fill** (with `--signal-ink` text) |
| `--signal-soft-hover` | `#4aa57e` | CTA hover |
| `--signal-deep`  | `#1e4634` | Pine — deep ink on tints, eyebrows |
| `--signal-bg`    | `#e3f1e6` | Tint background |
| `--signal-ink`   | `#0f2c1e` | Text on `--signal-soft` |
| `--on-signal`    | `#ffffff` | Text on `--signal` (dark-mode safe) |

The `--lp-*` tokens (pine 700/800/900, on-dark, glow) are for dark pine
panels (landing hero/banner, dashboard "Up next" card). Use them, not hex.

### Accent and status

| Token | Value | Use |
|---|---|---|
| `--cyan` (legacy name) | `#c98512` | Warm sun accent — streaks, celebration. Sparingly. |
| `--danger` | `#b42318` | Errors, failed rubric items |
| `--warn`   | `#965a0b` | Warnings |
| `--info`   | `#2b6c80` | Informational callouts |

### Rules

- **Never use raw hex in HTML or inline styles.** Use the tokens.
- **Never introduce a new accent color** (no blue, purple, pink) without editing this document first.
- **Category colours** (`--cat-green`, `--cat-blue`, `--cat-indigo`, `--cat-teal`, `--cat-orange`,
  `--cat-purple`, `--cat-red`, `--cat-olive`, `--cat-gold`, `--cat-pink`, `--cat-sky`, `--cat-brown`)
  are the one sanctioned exception: Khan-style course colours, one per module / practice tool.
  Apply them through the `.c-<name>` hook classes (sets `--c`) — tinted icon tiles, chapter
  squares, unit labels. Never for body text blocks or buttons. Each is >= 4.5:1 on white.
- Gradients: brand-only — `var(--signal)` → `var(--signal-soft)`, or the pine trio for dark panels.

### Dark mode

Opt-in only, via `<html data-theme="dark">`. The OS dark-mode setting is ignored —
the course is always white.
Deep pine ground (`#0f1f18`), light leaf accents (`--signal: #6cc49c`).
Use `--on-signal` (not `#fff`) for text on `--signal` so it flips correctly.

---

## 4. Spatial Rhythm

**Base unit: 4px.** All padding, margins, gaps, and border radii should be multiples of 4.

### Border radius scale

| Value | Use |
|---|---|
| `999px` | **All buttons**, nav links, chips, badges, tags |
| `12px`  | Inputs (`--radius-field`) |
| `14–16px` | Quiz options, small tiles, icon tiles |
| `18–20px` | Cards (`--radius-card`), banners |
| `22–24px` | Modals, hero/feature panels |

**Never use `border-radius: 50%` on anything except:**
- Avatars (32-48px circles)
- Icon-only round buttons (max 40px)
- Decorative dots < 12px

### Shadow policy

Goodlane uses shadows **sparingly and only for real elevation**. Three defined shadows:

```css
--shadow-sm:      0 1px 2px rgba(30,70,52,0.05);          /* card lift */
--shadow:         0 8px 24px -10px rgba(30,70,52,0.20);   /* hover, floating menu */
--shadow-lg:      0 24px 60px -24px rgba(30,70,52,0.24);  /* modals, hero panels */
--shadow-primary: 0 8px 24px -10px rgba(30,70,52,0.30);   /* primary buttons */
```

**Never use inline `box-shadow` values.** Reference a token.

**Never stack multiple shadows** to fake glow. If you need a glow, add a new token or use `border: 1px solid var(--signal);`.

### Spacing

Common vertical rhythm:
- Section-to-section: 60–86px
- Card-to-card within a section: 18–22px
- Element-to-element within a card: 8–14px
- Micro-spacing (label to input): 6px

Common horizontal padding:
- Container max-width: 1140px
- Container horizontal padding: 22px
- Card internal padding: 22–28px

---

## 5. Component Tropes to AVOID

These are the "AI slop" hallmarks. If an AI-generated edit produces any of
these, reject the diff:

| Trope | Why banned |
|---|---|
| Colored top-border stripes on cards (`border-top: 4px solid green`) | Vibe-coded signature. Removed sitewide. |
| Floating white cards with heavy rainbow shadow | Use `--shadow-sm` or a `--hairline` border, not both. |
| Pastel gradient backgrounds | Reserved for hero radial glow ONLY, using brand rgba. |
| Purple, pink, blue or neon accents | Palette is pine + leaf + ink. Full stop. |
| Emoji as UI primitives (❌ ✅ 🚀 as functional icons) | Use inline SVG from the existing icon set. Emojis are for content (drive-sim coach card), not UI. |
| Status dots for every list item | Only used when status is a real property (online/offline, complete/pending). |
| All-caps subtitles with 0.30em tracking | Max tracking is `0.20em`. Anything wider looks like a fintech landing page. |
| Any typeface besides Manrope | See §2. |
| Cream / beige / tinted course backgrounds | Course pages are white `--bg-1`; only the landing uses `--lp-ground`. |

---

## 6. Component Patterns to ENDORSE

Preferred patterns for common UI needs:

### Buttons

```html
<button class="btn btn-primary">Get started · $29 →</button>
<button class="btn btn-secondary">Back to path</button>
<button class="btn btn-primary btn-lg">Complete enrollment →</button>
```

Rules:
- Pill radius `999px`, weight 700
- Primary: `background: var(--signal-soft)`, `color: var(--signal-ink)`, `--shadow-primary`; hover `--signal-soft-hover`
- Hero-size CTA: `.btn-go` with the pine arrow disc (`<span class="arrow">`), same as the landing page
- Secondary: white background, `--hairline-strong` border, ink-50 text
- Icon inside button: 14-16px, gap 8px
- Never use pure `background: transparent` for primary CTAs

### Cards

```html
<div class="card">
  <div class="card-head">...</div>
  <h3>...</h3>
  <p>...</p>
</div>
```

Rules:
- `background: var(--bg-2)` (white)
- `border: 1px solid var(--hairline)`
- `border-radius: var(--radius-card)` (20px)
- `box-shadow: var(--shadow-sm)` — that's it, no more
- NO colored top stripe
- Internal padding 22-24px

### Eyebrows / tags

```html
<span class="mono">Texas-approved · Parent-taught</span>
```

Small Manrope uppercase text, weight 700, tracking 0.12-0.16em, color `--signal-deep` or `--ink-500`.

### Section head

```html
<div class="section-head">
  <div class="section-eyebrow">How it works</div>
  <h2>Sign up, learn at your pace, print your certificate.</h2>
  <p>The same three steps every Texas parent-taught student goes through — without the dropouts.</p>
</div>
```

### Bento / feature grids

3-column grid, `gap: 18-22px`, cards match section rules. On mobile (< 860px)
collapse to 2 columns; on < 560px collapse to 1.

### Modals

Solid white card, `border: 1px solid var(--hairline)`, `border-radius: 22px`,
`box-shadow: var(--shadow-lg)`. Backdrop: pine scrim `rgba(14,40,26,0.55–0.78)`.

### Course cards (Khan style — dashboard, practice, settings)

Flat: `background: var(--bg-2)`, `border: 1px solid var(--hairline-strong)`,
`border-radius: 12px`, **no shadow**. Hover changes the border colour, never lifts the card.
Progress is shown as one square per chapter (`.sq`, filled with the module colour when done).

### Icons

- **Meaningful icons** (modules, tools, stats, status, sidebars) use the colour set in
  `frontend/img/icons/` — Microsoft Fluent Emoji (Flat), MIT. Add new ones from
  https://github.com/microsoft/fluentui-emoji, then add the name to `scripts/icons.js`.
- **UI glyphs** (arrows, chevrons, ticks inside buttons) use Phosphor (fill), MIT, bundled in
  `scripts/icons.js`.
- Markup: `<span data-icon="fire"></span>` (auto-filled, also in HTML injected later) or
  `GLIcon('fire')` in JS. Put icons in a `.ico-tile` (tinted square, `.sm` / `.lg` sizes).
- **Never** hand-draw an SVG icon or use an emoji character as an icon. Keep the icon in its
  own element, outside any `data-en` / `data-i18n` text node.

### App top bar

Student pages open with the same sticky glass bar as the landing nav:
`<header class="app-nav">` → logo + pill links (`aria-current="page"` marks
the active one). Defined in `app.css`.

---

## 7. Accessibility

**WCAG 2.1 AA is the minimum, not the goal.** Every new component must:

- Use semantic HTML (`<button>` not `<div onclick>`, `<nav>`, `<main>`, `<section>`, proper heading order)
- Have visible focus states (default browser focus is fine if the component doesn't override it; if you override, use `box-shadow: 0 0 0 3px var(--signal-glow)` + `border-color: var(--signal)`)
- Meet contrast ratios: **4.5:1 for body text, 3.0:1 for large text (18px+) and interactive borders**
- Have keyboard-only equivalents for any mouse/webcam interaction (see §8 for drive-sim rubric)
- Include `aria-label` on icon-only buttons
- Support the `prefers-reduced-motion` media query for animations >200ms

### Contrast checks against current palette (verified pass)

| Foreground | Background | Ratio | WCAG |
|---|---|---|---|
| `--ink-50` (`#173828`) | `--bg-1` (`#ffffff`) | 12.1 | AAA |
| `--ink-100` (`#28483a`) | `--bg-1` | 9.5 | AAA |
| `--ink-500` (`#52695d`) | `--bg-1` | 5.6 | AA |
| `--signal` (`#2e7d5b`) | `--bg-1` | 4.7 | AA |
| `--on-signal` (`#ffffff`) | `--signal` | 5.0 | AA |
| `--signal-ink` (`#0f2c1e`) | `--signal-soft` (`#57b48c`) | 5.9 | AA |
| `--signal-deep` (`#1e4634`) | `--signal-bg` (`#e3f1e6`) | 9.1 | AAA |
| `--danger` (`#b42318`) | `--bg-1` | 6.2 | AA |
| `--warn` (`#965a0b`) | `--bg-1` | 5.3 | AA |
| `--lp-on-dark` (`#f1f8ef`) | `--lp-pine` (`#1e4634`) | 9.8 | AAA |

`--cyan` (`#c98512`) on white is 3.1 — large text / icons only, never body copy.

### Language

The site is fully bilingual (English + Spanish). Every new user-visible string
MUST use one of:
- `data-i18n="key.name"` (chrome elements)
- `data-en="..." data-es="..."` (settings-page pattern)
- `T('en text', 'es text')` (inline JS)

No English-only strings on a page that already supports Spanish.

---

## 8. Domain-Specific Rules (Driver's Ed)

- The **drive simulator rubric** (`drive.html`) is production-critical. All new
  scenarios MUST provide the same 4-6 rubric items: `signaled_*`, `full_stop_at_bar`,
  `held_stop_3sec`, `within_limit`, `no_collision`, `full_completion`. Never mock
  a "pass" state on a timer — students must actually perform the actions.
- The **§84.501 time floor** is authoritative. `chapter_seconds` in the backend
  is the source of truth for engagement time; the client-side `pendingSeconds`
  buffer in `frontend/scripts/compliance/timer.js` re-credits on failed ticks.
  Do not remove this logic.
- The **audit log is hash-chained** (`backend/compliance/audit.py`). Never write
  to `audit_events` directly — always go through `log_event()` which computes
  `row_hash` from `prev_hash`. Direct writes break tamper-evidence.
- The **practice sim** (`frontend/practice.html`) grades from the webcam. Three
  rules are non-negotiable there: (1) inference stays on-device — never add an
  endpoint, field, or log line that could carry a frame, image, or landmark;
  (2) a check we could not observe is `'na'`, which is scored as neither a pass
  nor a fail — never quietly upgrade it to a pass; (3) it earns XP but **no**
  §84.501 time credit, so nothing there may write to `chapter_seconds` or
  `chapter_minutes`. `backend/tests/test_practice.py` asserts all three.
- The **blind-spot threshold is per-student**, derived from the range measured
  during calibration, and reduced-mobility mode substitutes a mirror check. Do
  not replace this with a fixed degree value — it is the accessibility
  mechanism, not a tuning constant.

---

## 9. AI Prompting Guardrails

When any AI agent (Claude, Cursor, Copilot, v0) edits this repo:

**MUST DO:**
1. Read this file (`DESIGN.md`) before generating any UI code.
2. Reference existing tokens (`var(--signal)`, `var(--font-display)`) — never introduce raw hex values or new fonts.
3. For new pages, copy the structure of `frontend/index.html` or `frontend/settings.html` — don't invent new page templates.
4. Preserve bilingual `data-en`/`data-es` attributes on any string you edit.
5. Run `pytest` after any backend change; ship only if 51/51 pass.
6. Run `python scripts/design_lint.py` after any UI change. Zero new **errors** allowed (structural regressions). New **warnings** should be justified.
7. Update this document if you introduce a new token, pattern, or component so the next agent inherits the decision.
8. Test in both light and dark mode (DevTools → Rendering → Emulate CSS media feature `prefers-color-scheme`).

**MUST NOT DO:**
1. Add a new font family (Space Grotesk, IBM Plex, JetBrains Mono, Roboto, DM Sans, etc.).
2. Add Tailwind, shadcn/ui, or any component library.
3. Introduce dark mode without also introducing a color-token override table (see §3).
4. Add colored top-border stripes on cards. Ever.
5. Use inline `style="color: #..."` or `style="font-family: ..."`. Always use classes or CSS variables.
6. Wrap paragraphs in `<div>` — use semantic HTML.
7. Add `!important` unless overriding a third-party stylesheet.
8. Convert this repo to a build-based frontend (React, Vue, etc.). It's vanilla by design.

**When in doubt:** open `frontend/index.html` and match its patterns. The
landing page is the reference implementation of every rule above.

---

## 10. Change Log

| Date | Change | Author |
|---|---|---|
| 2026-05-31 | Renamed APEX → Goodlane; palette shifted emerald → blue+amber | rebrand |
| 2026-05-31 | Fraunces + Inter typography pair adopted; single-Inter era ended | typography pass |
| 2026-06-29 | Hash-chained audit log; SQLite WAL; COPPA age gate at signup | hardening pass |
| 2026-08-09 | Production hardening: APEX_ENV, admin_unlock guard, leaderboard XSS fix | prod-ready pass |
| 2026-08-10 | This document written | design contract |
| 2026-08-15 | OKLCH tokens; dark mode via prefers-color-scheme; `scripts/design_lint.py` drift linter | perceptual color + dark mode + CI |
| 2026-09-02 | Practice sim: camera panel, live objectives panel, maneuver timeline component | practice-sim build |
| 2026-12-15 | Eco system: pine/leaf palette, Manrope only, pill buttons, 20px cards, logo image, app top bar — app matched to the landing page | eco restyle |
| 2026-12-16 | Course always white (OS dark mode ignored); full-width Khan-style dashboard; Fluent Emoji colour icons + Phosphor UI glyphs via `scripts/icons.js`; category colour tokens | dashboard + icons |

---

## Reference Files

- `frontend/styles/app.css` — canonical CSS tokens (OKLCH) + global rules + dark mode overrides
- `frontend/index.html` — reference landing page (best example of every rule)
- `frontend/settings.html` — reference authenticated app page
- `backend/main.py` — auth + entitlements + core routes
- `backend/compliance/` — TDLR §84.501 subsystems
- `backend/tests/` — 51 passing tests; run before any commit
- `scripts/design_lint.py` — drift linter. Run before committing UI changes.
