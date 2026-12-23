# Deploying Goodlane (Render + Cloudflare R2)

One Docker web service on Render with a persistent disk for the SQLite
database, continuously backed up to Cloudflare R2 by Litestream. Files:
`Dockerfile`, `render.yaml`, `deploy/start.sh`, `deploy/litestream.yml`.

## 1. Backups bucket (Cloudflare R2), about 10 minutes

1. Cloudflare dashboard → R2 → Create bucket `goodlane-backups` (location: automatic).
2. R2 → Manage API tokens → Create token with **Object Read & Write** on that bucket only.
3. Note the four values: bucket name, the S3 endpoint
   (`https://<account-id>.r2.cloudflarestorage.com`), access key id, secret.

Without these the container **refuses to start in production**. Records must
survive 3 years (16 TAC §84), and a lost disk would lose them. For a throwaway
staging box only, set `GOODLANE_ALLOW_NO_BACKUP=1`.

## 2. Render service

1. Render → New → Blueprint → pick this repo. It reads `render.yaml`
   (Docker, Starter plan, 1 GB disk at `/data`, health check `/api/health`).
2. Fill every `sync: false` variable in the dashboard:

| Variable | What it is | Needed for launch |
|---|---|---|
| `LITESTREAM_BUCKET`, `LITESTREAM_ENDPOINT`, `LITESTREAM_ACCESS_KEY_ID`, `LITESTREAM_SECRET_ACCESS_KEY` | R2 backups (step 1) | yes |
| `GOODLANE_LEGAL_NAME`, `GOODLANE_DBA`, `GOODLANE_ADDRESS`, `GOODLANE_PHONE` | Footer + contract (§84.51). The phone is also required on the coming-soon page (§84.80(e)); without it the page shows only the email | yes, phone **before** the site is public |
| `GOODLANE_TDLR_LICENSE` | Replaces the coming-soon page with the full site and opens enrollment (§84.80(e)) | only after TDLR issues it |
| `GOODLANE_PREVIEW_KEY` | 16+ random characters. `https://goodlanedriving.com/?preview=<key>` shows you the full site for 30 days while the public sees the coming-soon page. Keep it private | recommended |
| `GOODLANE_PROVIDER_REP_NAME` | Provider representative on contracts | yes |
| `GOODLANE_OWNER_NAME` | Owner or owner's designee printed on certificates (falls back to the representative). Never shown on the public site | yes |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments. Webhook URL: `https://goodlanedriving.com/api/payments/stripe/webhook` | yes |
| `RESEND_API_KEY`, `GOODLANE_MAIL_FROM` | Verification + reset emails | yes |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in (button hidden without them) | optional |
| `SENTRY_DSN` | Error alerts (stack traces only, no PII) | recommended |
| `GOODLANE_ADULT_ENABLED=1`, `GOODLANE_ADULT_INSTRUCTOR_NAME`, `GOODLANE_ADULT_INSTRUCTOR_LICENSE` | Adult course | only after TDLR approves it |

`APEX_MFA_KEY` is generated once by Render. **Never change it**: it encrypts
admin 2FA secrets. The image already sets `APEX_DB_PATH=/data/apex.db`,
`APEX_TRUST_PROXY=1` and `APEX_HSTS=1`; `APEX_ENV` stays unset (= production).

3. Custom domain: add `goodlanedriving.com` in Render, then point DNS at it.
4. First admin: open a Render shell and run
   `python -m backend.promote_admin you@example.com --reason "founder"`, then sign in and set up 2FA.

## 2a. TDLR reviewer login

A read-only login for TDLR: every teen and adult chapter in English and Spanish, no time
minimums or locks, nothing recorded, no student data. It works while the public site says
"Coming Soon". In the Render shell:

```sh
python -m backend.reviewer_access create tdlr.review@goodlanedriving.com --production --reason "TDLR course review login"
```

It prints a password once. Give TDLR that email, the password and
`https://goodlanedriving.com/login.html`. Nothing is emailed to the address, so it doesn't need
an inbox, but it must not already have an account. Access ends after 180 days (`--days` changes
that, up to 365).

```sh
python -m backend.reviewer_access status
python -m backend.reviewer_access reset-password tdlr.review@goodlanedriving.com --production --reason "TDLR asked for a new password"
python -m backend.reviewer_access disable tdlr.review@goodlanedriving.com --production --reason "TDLR review finished"
```

## 3. Check it after each deploy

- `https://goodlanedriving.com/api/health` → `{"status":"ok"}`
- `/docs` and `/api/debug/*` → 404
- Before the licence: `/` shows "Driving School Coming Soon" with phone and email, and `/signup.html` redirects to it
- Sign up → the `apex_sess` cookie shows `Secure; HttpOnly`
- R2 bucket has `goodlane/apex.db/` with fresh WAL segments

## 4. Restore drill (do it once before launch, then every quarter)

```sh
litestream restore -config deploy/litestream.yml -o /tmp/restored.db
sqlite3 /tmp/restored.db "PRAGMA integrity_check; SELECT count(*) FROM users;"
```

To recover a lost disk, delete `/data/apex.db` (or attach a fresh disk) and
redeploy: `deploy/start.sh` restores from R2 before the app starts.
