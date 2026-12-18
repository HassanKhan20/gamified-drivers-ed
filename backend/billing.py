"""Plan catalog, payments, course access, and a PaymentProvider seam.

One purchasable plan (Parent-Taught Teen, $29); three others are "coming_soon".

Course access follows the enrolment contract (backend/family.py), not a
purchase flag:
  * the PARENT (account holder + instructor) signs the enrolment contract
    first (16 TAC §84.82(a): executed before the provider receives any money),
  * then pays here; a paid + signed enrolment becomes `active`,
  * `allowed_tracks()` gives the linked teen {"teen"} and the parent
    {"parent"} only while that enrolment is active.

Payment is simulated in development only (no card). A real provider (Stripe)
implements PaymentProvider; it would confirm by webhook and then call
`record_payment()` exactly as the simulated one does.
"""
from __future__ import annotations

import os
import secrets
import sqlite3
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api")

RETENTION_DAYS = 3 * 365 + 1  # 16 TAC §84.81 / §84.200(f): payment records are student records

# Single source of truth for plans. Editing here updates plans.html + checkout.
PLAN_CATALOG: dict[str, dict] = {
    "ptde": {
        "name": "Parent-Taught Teen Driver Ed",
        "price_cents": 2900,
        "status": "available",
        "tracks": ["teen", "parent"],
        "blurb": "The complete Texas teen course (more than the state's 24-hour minimum), parent-taught. Includes the teen curriculum, parent track, and driving log.",
    },
    "teen": {
        "name": "Teen Drivers Ed (Instructor-Taught)",
        "price_cents": 5900,
        "status": "coming_soon",
        "tracks": ["teen"],
        "blurb": "Instructor-taught teen course.",
    },
    "adult": {
        "name": "Adult Drivers Ed (18–24)",
        "price_cents": 3900,
        "status": "coming_soon",
        "tracks": ["adult"],
        "blurb": "The 6-hour online adult course (18 and older) with the ADEE-1317 certificate.",
        # status is computed: see plan_status() / adult_plan_available().
    },
    "defensive": {
        "name": "Defensive Driving / Ticket Dismissal",
        "price_cents": 2900,
        "status": "coming_soon",
        "tracks": ["defensive"],
        "blurb": "Defensive driving / ticket dismissal course.",
    },
}


def adult_plan_available() -> bool:
    """The adult plan is sold only once the provider is licensed (TAC §84.80(e))
    AND the course is switched on (GOODLANE_ADULT_ENABLED=1, after TDLR approves
    the Online endorsement / adult course). Otherwise the UI says "coming soon"."""
    from backend import provider_info
    return (os.environ.get("GOODLANE_ADULT_ENABLED", "").strip() == "1"
            and provider_info.enrollment_open())


def plan_status(sku: str) -> str:
    if sku == "adult":
        return "available" if adult_plan_available() else "coming_soon"
    return PLAN_CATALOG[sku]["status"]


def init_billing_schema(db: sqlite3.Connection) -> None:
    db.executescript(
        """
        -- Legacy (pre-contract) grants. No longer read for access; kept so old
        -- rows stay in the record. Access now comes from `enrollments`.
        CREATE TABLE IF NOT EXISTS entitlements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            sku TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'active',
            source TEXT,
            granted_at TEXT DEFAULT CURRENT_TIMESTAMP,
            expires_at TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_entitlements_user ON entitlements(user_id);

        -- Every payment (16 TAC §84.200(f): funds received from or on behalf
        -- of a student are recorded in a readily accessible format).
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            enrollment_id INTEGER NOT NULL,
            payer_user_id INTEGER NOT NULL,
            sku TEXT NOT NULL,
            amount_cents INTEGER NOT NULL,
            currency TEXT NOT NULL DEFAULT 'usd',
            provider TEXT NOT NULL,
            provider_ref TEXT,
            status TEXT NOT NULL,            -- paid | refunded | partially_refunded
            created_at TEXT NOT NULL,
            retain_until TEXT NOT NULL,
            FOREIGN KEY (enrollment_id) REFERENCES enrollments(id),
            FOREIGN KEY (payer_user_id) REFERENCES users(id)
        );
        CREATE INDEX IF NOT EXISTS idx_payments_enr ON payments(enrollment_id);
        """
    )


def grant_entitlement(db: sqlite3.Connection, user_id: int, sku: str, source: str = "simulated") -> None:
    """LEGACY. Writes an `entitlements` row, which no longer grants access.
    TODO(integration): backend/admin_unlock.py (RECORDS) still calls this; it
    should create a signed + paid enrolment instead."""
    existing = db.execute(
        "SELECT id FROM entitlements WHERE user_id = ? AND sku = ? AND status = 'active'",
        (user_id, sku),
    ).fetchone()
    if existing:
        return
    db.execute(
        "INSERT INTO entitlements (user_id, sku, status, source) VALUES (?, ?, 'active', ?)",
        (user_id, sku, source),
    )


def _active_role(db: sqlite3.Connection, user_id: int) -> Optional[str]:
    """'parent' / 'teen' if the user is on an active or completed enrolment
    (a completed course stays open for review and certificates), else None.
    The contract deadline is enforced separately (course_deadline_passed)."""
    try:
        row = db.execute(
            "SELECT CASE WHEN parent_user_id = ? THEN 'parent' ELSE 'teen' END AS r FROM enrollments "
            "WHERE status IN ('active', 'completed') AND (parent_user_id = ? OR teen_user_id = ?) "
            "AND sku != 'adult' "
            "ORDER BY (parent_user_id = ?) DESC, (status = 'active') DESC LIMIT 1",
            (user_id, user_id, user_id, user_id),
        ).fetchone()
    except sqlite3.OperationalError:   # enrollments table not created yet
        return None
    return row["r"] if row else None


def course_deadline_passed(db: sqlite3.Connection, user_id: int) -> Optional[str]:
    """The enrolment end date if this student's active enrolment is past its
    contract deadline (end_date, which already includes any granted
    extension; Texas calendar date), else None. 16 TAC §84.82(b)(12)."""
    try:
        row = db.execute(
            "SELECT end_date FROM enrollments WHERE status = 'active' AND teen_user_id = ? "
            "AND sku != 'adult' AND end_date IS NOT NULL ORDER BY id DESC LIMIT 1", (user_id,)).fetchone()
    except sqlite3.OperationalError:
        return None
    if not row:
        return None
    from backend.family import _now as _fam_now, tx_date
    return row["end_date"] if tx_date(_fam_now()).isoformat() > row["end_date"] else None


def _adult_active(db: sqlite3.Connection, user_id: int) -> bool:
    """The user's own adult enrolment (sku 'adult': the student is the account
    holder, stored in parent_user_id) is paid + active, or completed."""
    try:
        return db.execute("SELECT 1 FROM enrollments WHERE sku = 'adult' AND parent_user_id = ? "
                          "AND status IN ('active', 'completed') LIMIT 1", (user_id,)).fetchone() is not None
    except sqlite3.OperationalError:
        return False


def active_skus(db: sqlite3.Connection, user_id: int) -> list[str]:
    return (["ptde"] if _active_role(db, user_id) else []) + (["adult"] if _adult_active(db, user_id) else [])


def allowed_tracks(db: sqlite3.Connection, user_id: int) -> set[str]:
    """Contract-driven access (build contract §Interfaces): {"teen"} for a teen
    linked to an active enrolment, {"parent"} for that enrolment's parent,
    {"adult"} for a student with an active adult enrolment, nothing otherwise.
    Admins bypass in main._require_track."""
    role = _active_role(db, user_id)
    tracks = {role} if role else set()
    if _adult_active(db, user_id):
        tracks.add("adult")
    return tracks


def record_payment(db: sqlite3.Connection, *, enrollment_id: int, payer_user_id: int, sku: str,
                   amount_cents: int, provider: str, provider_ref: Optional[str],
                   activate: bool = True) -> int:
    """Store a confirmed payment and (unless activate=False) activate the
    signed enrolment. activate=False only records the money received."""
    from backend.compliance.audit import log_event
    from backend.family import set_enrollment_status
    now = datetime.utcnow().replace(microsecond=0)
    cur = db.execute(
        "INSERT INTO payments (enrollment_id, payer_user_id, sku, amount_cents, provider, provider_ref, "
        "status, created_at, retain_until) VALUES (?, ?, ?, ?, ?, ?, 'paid', ?, ?)",
        (enrollment_id, payer_user_id, sku, amount_cents, provider, provider_ref, now.isoformat(),
         (now + timedelta(days=RETENTION_DAYS)).isoformat()),
    )
    log_event(db, payer_user_id, "payment_recorded",
              None, {"enrollment_id": enrollment_id, "payment_id": cur.lastrowid, "amount_cents": amount_cents,
                     "provider": provider, "provider_ref": provider_ref})
    if activate:
        db.execute("UPDATE enrollments SET activated_at = ? WHERE id = ?", (now.isoformat(), enrollment_id))
        set_enrollment_status(db, enrollment_id, "active", f"payment {cur.lastrowid} received")
    return cur.lastrowid


# ---------- Payment provider seam ----------

class PaymentProvider:
    """Interface. checkout() either confirms immediately (simulated) or, for a
    real provider, returns a redirect URL and confirms later via webhook."""
    name = "abstract"

    def checkout(self, db: sqlite3.Connection, user_id: int, sku: str, enrollment_id: int) -> dict:
        raise NotImplementedError


class SimulatedProvider(PaymentProvider):
    """Development only: records a $0-card 'payment' without charging anything.
    Refuses unless APEX_ENV is explicitly 'development' (fail closed), so a
    mis-deploy can't silently give away paid courses."""
    name = "simulated"

    def checkout(self, db: sqlite3.Connection, user_id: int, sku: str, enrollment_id: int) -> dict:
        if os.environ.get("APEX_ENV", "").strip().lower() != "development":
            raise HTTPException(
                status_code=503,
                detail="Payment provider not configured. Please try again shortly.",
            )
        ref = "sim_" + secrets.token_hex(8)
        pid = record_payment(db, enrollment_id=enrollment_id, payer_user_id=user_id, sku=sku,
                             amount_cents=PLAN_CATALOG[sku]["price_cents"], provider=self.name, provider_ref=ref)
        return {"ok": True, "provider": self.name, "payment_id": pid, "provider_ref": ref}


class StripeProvider(PaymentProvider):
    """Real payments (backend/payments_stripe.py). checkout() returns a Stripe
    Checkout redirect URL and grants nothing; the signed webhook activates."""
    name = "stripe"

    def checkout(self, db: sqlite3.Connection, user_id: int, sku: str, enrollment_id: int) -> dict:
        from backend import payments_stripe
        return payments_stripe.create_checkout(db, user_id, sku, enrollment_id)


PROVIDER: PaymentProvider = SimulatedProvider()


def get_provider() -> PaymentProvider:
    """Stripe when STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET are set; otherwise
    the simulated provider (development only, 503 in production)."""
    from backend import payments_stripe
    return StripeProvider() if payments_stripe.configured() else PROVIDER


# ---------- Schemas + routes ----------

class CheckoutIn(BaseModel):
    sku: str = Field(min_length=1, max_length=40, pattern=r"^[a-z0-9_\-]+$")
    enrollment_id: Optional[int] = Field(default=None, ge=1)


def _public_catalog() -> list[dict]:
    return [
        {
            "sku": sku,
            "name": p["name"],
            "price_cents": p["price_cents"],
            "status": plan_status(sku),
            "tracks": p["tracks"],
            "blurb": p["blurb"],
        }
        for sku, p in PLAN_CATALOG.items()
    ]


def bind_routes(require_user, db_factory):

    @router.get("/plans")
    def get_plans():
        return {"plans": _public_catalog()}

    @router.post("/checkout")
    def checkout(payload: CheckoutIn, user=Depends(require_user)):
        from backend import provider_info
        plan = PLAN_CATALOG.get(payload.sku)
        if not plan:
            raise HTTPException(status_code=404, detail="Unknown plan")
        if plan_status(payload.sku) != "available":
            raise HTTPException(status_code=409, detail="This plan is not available yet.")
        # TAC §84.80(e): no enrolment or payment before the provider is licensed.
        if not provider_info.enrollment_open():
            raise HTTPException(status_code=409, detail={"error": "enrollment_not_open"})
        # PTDE: the parent pays. Adult: the adult student (any non-admin
        # account) pays for their own enrolment (backend/adult.py).
        if payload.sku != "adult" and user["role"] != "parent":
            raise HTTPException(status_code=403, detail={"error": "parent_account_required"})
        if not payload.enrollment_id:
            raise HTTPException(status_code=409, detail={"error": "signed_enrollment_required"})
        with db_factory() as c:
            enr = c.execute("SELECT * FROM enrollments WHERE id = ?", (payload.enrollment_id,)).fetchone()
            if not enr or enr["parent_user_id"] != user["id"]:
                raise HTTPException(status_code=404, detail="Enrollment not found")
            if (enr["sku"] == "adult") != (payload.sku == "adult"):
                raise HTTPException(status_code=409, detail={"error": "sku_mismatch"})
            if enr["status"] == "active":
                raise HTTPException(status_code=409, detail={"error": "already_paid"})
            # TAC §84.82(a): the contract is executed before any money changes hands.
            if enr["status"] != "signed":
                raise HTTPException(status_code=409, detail={"error": "signed_enrollment_required"})
            result = get_provider().checkout(c, user["id"], payload.sku, enr["id"])
            skus = active_skus(c, user["id"])
            tracks = sorted(allowed_tracks(c, user["id"]))
        return {"ok": True, "result": result, "enrollment_id": payload.enrollment_id,
                "entitlements": skus, "allowedTracks": tracks}
