# Repo instructions for AI agents

## Read these first

1. **`DESIGN.md`** at repo root — the design system contract. Every UI edit
   must adhere. Non-negotiable.
2. **`README.md`** — project overview and how to run locally.

## Stack

- Backend: FastAPI + SQLite (WAL mode), Python 3.10+. Tests via pytest.
- Frontend: vanilla HTML + vanilla CSS + vanilla JS. Three.js for the drive
  simulator (via importmap, no build). No React, no Tailwind, no bundler.
- Font: Manrope for everything (landing + app). Loaded from Google Fonts.
- Palette: eco — pine ink (`#173828`), leaf-sage CTAs (`#57b48c`), white background. Matches the logo.

## Non-negotiable rules

1. **Don't introduce a framework.** No React, Vue, Tailwind, shadcn/ui, or
   bundler. This is a deliberate constraint. See `DESIGN.md` §1.
2. **Don't add another typeface.** Manrope only. See `DESIGN.md` §2.
3. **Don't hardcode colors.** Use tokens from `frontend/styles/app.css`. See `DESIGN.md` §3.
4. **Don't add colored top-border stripes on cards.** See `DESIGN.md` §5.
5. **Don't break bilingual support.** Every new user-visible string needs
   `data-en`/`data-es` or `T()`. See `DESIGN.md` §7.
6. **Don't skip pre-commit hooks or run destructive git ops** without asking.
7. **Never commit `backend/apex.db`** — it holds password hashes and PII. The
   `.gitignore` catches it; verify with `git status` before any commit.

## Working conventions

- **Backend edits** must not break `pytest` (currently 426/426). Run
  `PYTHONIOENCODING=utf-8 python -m pytest backend/tests/ -q` before claiming done.
- **Frontend edits** must keep the server responding — hit
  `http://127.0.0.1:8000/api/health` after any change to backend routing.
- **Practice-sim edits** (`frontend/scripts/cv/*`) must keep the grading tests
  green: `node --test frontend/scripts/cv/tests/*.test.js` (currently 108/108)
  and `node --test frontend/scripts/drive/tests/*.test.js` (currently 30/30).
  The grading logic is pure functions over plain objects specifically so it can
  be tested without a camera — keep it that way.
- **Teen lesson visuals** (`frontend/scripts/teen/*`, keyed by paragraph index): after
  adding, removing or reordering a paragraph in `curriculum.js`, update the chapter's
  entry in `visuals_*.js` and run `node scripts/validate_visuals.js` and
  `node --test frontend/scripts/teen/tests/*.test.js` (currently 5/5).
- **Production behavior** is the default: `APEX_ENV` defaults to `production`
  (fails closed); local dev and tests set `APEX_ENV=development`. See
  `backend/main.py` for what changes (CORS, cache-control, debug routes,
  PBKDF2 iterations, docs endpoint visibility, `admin_unlock` refusal,
  `SimulatedProvider` 503).
- **Deploy** is Docker on Render with Litestream → R2 backups: see `docs/deploy.md`.
  `deploy/start.sh` refuses to run production without a backup bucket.
- **Ask before commit + push.** User must explicitly say "commit" and "push".

## Domain context

- Goodlane is a Texas teen driver-education platform, currently targeting
  the Parent-Taught Driver Education (PTDE) delivery model at $29 one-time.
- The compliance engine is built to satisfy 16 TAC §84.501 (Texas AMI rules).
  Config lives in `backend/compliance/config.py`. Don't relax those numbers
  without a citation.
- Content is bilingual EN + ES. 73 chapters, 1,590 floor-minutes (26.5 h), at most 2 h credited per day;
  TDLR's classroom minimum is 24 h (1,440 min) and Module One must be
  ≥ 360 min. Graded tests are server-only (`backend/compliance/assessments.py`
  + `assessment_bank/`); chapter quizzes are formative knowledge checks.
- Shared contract for the parent/teen/enrolment/certificate model:
  `docs/superpowers/specs/2026-12-16-tdlr-p0-build-contract.md`.

## Files that carry meaningful state

- `DESIGN.md` — design system contract (this repo's aesthetic law)
- `frontend/styles/app.css` — CSS token definitions
- `frontend/index.html` — reference landing page (best pattern examples)
- `backend/main.py` — auth, entitlements, core routes, env config
- `backend/compliance/audit.py` — hash-chained audit log; never write direct
  to `audit_events`, always go through `log_event()`
- `backend/compliance/curriculum_minutes.json` — §84.501 time floors per chapter
- `frontend/scripts/curriculum.js` (+ `curriculum_es.js`) — full 73-chapter content
