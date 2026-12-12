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
  cartoon 3D emoji icons, `rounded-full` pills everywhere, hero backgrounds
  with animated blobs, colored top-border stripes on cards
- Serif-heavy legal/law-firm sites — Fraunces is used for warmth, not gravitas

**Reference brands (aesthetic direction, not copying):**
- Stripe.com marketing pages — quiet confidence, tight typography, restrained color
- Vercel.com — cleanliness, but with more warmth than they use
- Any editorial site that uses Fraunces well (Basecamp Books, Fraunces.com itself)

---

## 2. Typography

### Font pair (loaded from Google Fonts, single request)

- **Display / headings**: `Fraunces` (variable, `opsz 9..144`, weights `500 600 700 800`)
- **Body / UI**: `Inter` (variable, weights `400 500 600 700 800`)
- **No third typeface.** No monospace font — the `.mono` utility class uses
  Inter uppercase with wide tracking to achieve the same eyebrow-tag effect.

### CSS token names (defined in `frontend/styles/app.css`)

```css
--font-display: 'Fraunces', ui-serif, Georgia, 'Times New Roman', serif;
--font-body:    'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
```

### When each font is used

| Element | Font | Weight | Tracking | Line-height |
|---|---|---|---|---|
| Hero h1 (landing) | Fraunces | 700 | `-0.038em` | `1.02` |
| Section h2 | Fraunces | 700 | `-0.03em`  | `1.10` |
| Card h3 / feature h3 | Fraunces | 700 | `-0.02em`  | `1.15` |
| Body copy (p, li) | Inter | 400 | `-0.005em` | `1.55` |
| Buttons | Inter | 700 | `-0.005em` | `1.20` |
| Nav links | Inter | 500 | `0` | `1.30` |
| Wordmark ("GoodLane" in nav / sidebar) | Inter | 800 | `-0.025em` | `1.00` |
| Form labels | Inter | 600 uppercase | `0.14em` | `1.30` |
| Small eyebrows / tags (`.mono`) | Inter | 700 uppercase | `0.12em` | `1.30` |
| Numbers (rewards, prices, stats) | Inter | 800 | `-0.005em` | `1.00` |

### Rules

- **Fraunces italic** (`<em>`) is a signature move — use it once per hero, sparingly on section h2s. Don't use it in buttons, tags, or body copy.
- **`font-optical-sizing: auto`** MUST be set on any Fraunces element. Set `font-variation-settings: 'opsz' <N>` where N ≈ px size for optimal rendering.
- **Never use `text-transform: uppercase` on Fraunces.** Serif uppercase reads awkwardly. Uppercase is Inter-only, always with wide tracking.
- **Never mix a third typeface.** Adding Space Grotesk / IBM Plex / JetBrains Mono is the fastest way to make Goodlane look "AI-designed."

---

## 3. Color Tokens

All colors are defined as CSS variables in `frontend/styles/app.css`. **Never
hardcode a hex value in HTML or inline styles.** If you need a color that
doesn't exist in the token system, add a new variable — don't paste a hex.

**Color space: OKLCH primary, hex reference.** All tokens in `app.css` are
declared with OKLCH values (perceptually uniform — matched lightness across
hues gives matched perceived weight). Hex on the right is the equivalent
for tooling / eyeballing. When adding a new token, declare in OKLCH first.

### Surfaces (backgrounds)

| Token | OKLCH (primary) | Hex ref | Use |
|---|---|---|---|
| `--bg-1` | `oklch(100% 0 0)` | `#ffffff` | Default page background |
| `--bg-2` | `oklch(100% 0 0)` | `#ffffff` | Elevated surface (cards, panels) |
| `--bg-3` | `oklch(97.6% 0.003 264)` | `#f6f7f8` | Recessed surface (inputs, table headers) |
| `--bg-0` | `oklch(96.6% 0.003 264)` | `#f3f4f6` | Section divider |

### Ink (text)

| Token | Value | Use |
|---|---|---|
| `--ink-50`  | `#0f1419` | Strongest — page h1, wordmark |
| `--ink-100` | `#1a202c` | Primary body |
| `--ink-300` | `#374151` | Secondary heading, subheads |
| `--ink-500` | `#6b7280` | Muted body, captions, labels |
| `--ink-700` | `#9ca3af` | Tertiary, timestamps |
| `--ink-900` | `#d1d5db` | Placeholder, disabled text |

### Borders

| Token | Value | Use |
|---|---|---|
| `--hairline`        | `#e5e7eb` | Default 1px border on cards, inputs, dividers |
| `--hairline-strong` | `#d1d5db` | Secondary button border, table row separators |

### Brand — Goodlane blue (matches the winding-road wordmark)

| Token | Value | Use |
|---|---|---|
| `--signal`       | `#1d4ed8` | Primary action, buttons, focus rings |
| `--signal-soft`  | `#3b82f6` | Lighter (hover, subtle accents) |
| `--signal-deep`  | `#1e3a8a` | Darker (pressed, deep ink on tinted backgrounds) |
| `--signal-bg`    | `#dbeafe` | Tint background (badges, "Good" text) |
| `--signal-glow`  | `rgba(29,78,216,0.20)` | Button shadow |

### Accent — Goodlane amber (matches the wordmark)

| Token | Value | Use |
|---|---|---|
| `--cyan` (alias for amber, legacy name kept) | `#f59e0b` | Secondary accent, "Lane" text, celebration |
| `--cyan-glow` | `rgba(245,158,11,0.20)` | Amber shadow |

### Status

| Token | Value | Use |
|---|---|---|
| `--danger` | `#b91c1c` | Errors, delete actions, failed rubric items |
| `--warn`   | `#b76e16` | Warnings, "you missed" states |
| `--info`   | `#1e40af` | Informational callouts |

### Rules

- **Never use raw hex in HTML or inline styles.** Use the tokens. `scripts/design_lint.py` warns on every offender.
- **Never introduce a new accent color** (no purple, no green, no pink) without editing this document first.
- **Never use rainbow gradients or pastel washes.** Goodlane's palette is blue + amber + ink. That's it.
- The **amber accent** is used sparingly — for the "Lane" half of the wordmark, for celebration moments, for warnings-that-aren't-errors. Not for buttons, not for links.
- **Never use "AI slop" gradients** like `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`. If you need a gradient, use `linear-gradient(180deg, var(--signal) 0%, var(--signal-soft) 100%)` — brand-only.
- **Declare new tokens in OKLCH first, hex as reference comment.** OKLCH's perceptually-uniform lightness axis is what makes the dark-mode mirroring below work with matched contrast across hues.

### Dark mode

Dark mode auto-activates on `@media (prefers-color-scheme: dark)`. Users can
override via `<html data-theme="dark">` or `<html data-theme="light">`. Tokens
mirror the light palette with lightness inverted and brand colors lightened
+ desaturated to prevent visual vibration against the deep neutral background.

| Semantic role | Light | Dark | Strategy |
|---|---|---|---|
| `--bg-1` (page) | `oklch(100% 0 0)` (pure white) | `oklch(15% 0.012 260)` (deep neutral) | High contrast with primary text |
| `--ink-50` (primary text) | `oklch(16.2% 0.014 250)` | `oklch(97% 0.005 260)` (near-white) | Absolute 4.5:1 minimum |
| `--hairline` (borders) | `oklch(91.5% 0.006 264)` | `oklch(30% 0.020 260)` | Subtle delineation; borders replace shadows in dark mode |
| `--signal` (brand) | `oklch(48.8% 0.243 264)` (deep blue) | `oklch(70% 0.170 262)` (lighter, softer blue) | Prevent visual vibration on dark surfaces |
| `--shadow-*` | `rgba(15,17,22, 0.04–0.30)` | `rgba(0,0,0, 0.30–0.60)` | Deeper alpha; smaller spread. Elevation cues shift to borders. |

New components MUST work in both modes. Test with DevTools → Rendering →
Emulate prefers-color-scheme: dark before shipping.

---

## 4. Spatial Rhythm

**Base unit: 4px.** All padding, margins, gaps, and border radii should be multiples of 4.

### Border radius scale

| Token / value | Use |
|---|---|
| `6px`  | Small pills, tags, input focus borders |
| `8px`  | Buttons, small cards |
| `10px` | Standard cards, modals |
| `12px` | Large cards, hero visuals |
| `14px` | Panel-level containers |
| `999px` | Only true pills (badges, dot indicators) — never on buttons |

**Never use `border-radius: 50%` on anything except:**
- Avatars (32-48px circles)
- Icon-only round buttons (max 40px)
- Decorative dots < 12px

### Shadow policy

Goodlane uses shadows **sparingly and only for real elevation**. Three defined shadows:

```css
--shadow-sm:      0 1px 2px rgba(15,17,22,0.04);   /* subtle card lift */
--shadow:         0 4px 14px rgba(15,17,22,0.05);  /* modal, floating menu */
--shadow-lg:      0 18px 44px -16px rgba(15,17,22,0.12); /* hero visuals only */
--shadow-primary: 0 12px 26px -10px rgba(29,78,216,0.30); /* primary buttons only */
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
| `rounded-full` pill-shaped buttons | Reads as consumer-app cheap. Buttons use 8-10px radius. |
| Floating white cards with heavy rainbow shadow | Use `--shadow-sm` or a `--hairline` border, not both. |
| Pastel gradient backgrounds | Reserved for hero radial glow ONLY, using brand rgba. |
| Purple, pink, or neon accents | Palette is blue + amber. Full stop. |
| Emoji as UI primitives (❌ ✅ 🚀 as functional icons) | Use inline SVG from the existing icon set. Emojis are for content (drive-sim coach card), not UI. |
| Status dots for every list item | Only used when status is a real property (online/offline, complete/pending). |
| All-caps subtitles with 0.30em tracking | Max tracking is `0.20em`. Anything wider looks like a fintech landing page. |
| Multiple typefaces beyond Fraunces + Inter | See §2. |
| Cream / warm off-white backgrounds | Removed sitewide in the un-vibecode pass. Pure white only. |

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
- Radius `9-10px`
- Primary: `background: var(--signal)`, white text, `--shadow-primary`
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
- `border-radius: 14px`
- `box-shadow: var(--shadow-sm)` — that's it, no more
- NO colored top stripe
- Internal padding 22-24px

### Eyebrows / tags

```html
<span class="mono">Texas-approved · Parent-taught</span>
```

Small Inter uppercase text, tracking 0.12-0.16em, color `--signal-deep` or `--ink-500`.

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

Solid white card, `border: 1px solid var(--hairline)`, `border-radius: 14px`,
`box-shadow: var(--shadow-lg)`. Backdrop: `rgba(13,17,23,0.55)` with `backdrop-filter: blur(6-8px)`.

---

## 7. Accessibility

**WCAG 2.1 AA is the minimum, not the goal.** Every new component must:

- Use semantic HTML (`<button>` not `<div onclick>`, `<nav>`, `<main>`, `<section>`, proper heading order)
- Have visible focus states (default browser focus is fine if the component doesn't override it; if you override, use `box-shadow: 0 0 0 3px rgba(29,78,216,0.15)` + `border-color: var(--signal)`)
- Meet contrast ratios: **4.5:1 for body text, 3.0:1 for large text (18px+) and interactive borders**
- Have keyboard-only equivalents for any mouse/webcam interaction (see §8 for drive-sim rubric)
- Include `aria-label` on icon-only buttons
- Support the `prefers-reduced-motion` media query for animations >200ms

### Contrast checks against current palette (verified pass)

| Foreground | Background | Ratio | WCAG |
|---|---|---|---|
| `--ink-50` (`#0f1419`) | `--bg-1` (`#ffffff`) | 17.6 | AAA |
| `--ink-100` (`#1a202c`) | `--bg-1` | 14.7 | AAA |
| `--ink-500` (`#6b7280`) | `--bg-1` | 4.83 | AA |
| `--signal` (`#1d4ed8`) | `--bg-1` | 7.3 | AAA |
| `--signal-deep` (`#1e3a8a`) | `--signal-bg` (`#dbeafe`) | 8.4 | AAA |
| `--danger` (`#b91c1c`) | `--bg-1` | 6.4 | AAA |

`--ink-700` (`#9ca3af`) on white is 2.85 — **FAIL for body text**. Use only for
non-critical captions ≥ 16px, or metadata that's not required for comprehension.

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

---

## Reference Files

- `frontend/styles/app.css` — canonical CSS tokens (OKLCH) + global rules + dark mode overrides
- `frontend/index.html` — reference landing page (best example of every rule)
- `frontend/settings.html` — reference authenticated app page
- `backend/main.py` — auth + entitlements + core routes
- `backend/compliance/` — TDLR §84.501 subsystems
- `backend/tests/` — 51 passing tests; run before any commit
- `scripts/design_lint.py` — drift linter. Run before committing UI changes.
