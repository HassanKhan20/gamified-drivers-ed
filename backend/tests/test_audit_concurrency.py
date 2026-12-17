"""The audit hash chain must not fork under concurrent writers."""
from __future__ import annotations

import sqlite3
import threading

from backend.compliance.audit import init_audit_schema, log_event, verify_chain

THREADS = 8
PER_THREAD = 30


def _conn(path, isolation_level=None):
    c = sqlite3.connect(str(path), timeout=30, isolation_level=isolation_level, check_same_thread=False)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA journal_mode = WAL")
    c.execute("PRAGMA busy_timeout = 30000")
    c.execute("PRAGMA foreign_keys = ON")
    return c


def _setup(path):
    c = _conn(path)
    c.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT)")
    init_audit_schema(c)
    c.executemany("INSERT INTO users (id, email) VALUES (?, ?)", [(i, f"u{i}") for i in range(1, THREADS + 1)])
    c.close()


def _hammer(path, isolation_level):
    errors: list[BaseException] = []
    start = threading.Barrier(THREADS)

    def worker(uid: int):
        c = _conn(path, isolation_level)
        try:
            start.wait()
            for i in range(PER_THREAD):
                log_event(c, uid, "load_test", None, {"i": i})
                if isolation_level is not None and c.in_transaction:
                    c.commit()
        except BaseException as e:   # pragma: no cover - surfaced below
            errors.append(e)
        finally:
            c.close()

    ts = [threading.Thread(target=worker, args=(u,)) for u in range(1, THREADS + 1)]
    for t in ts:
        t.start()
    for t in ts:
        t.join()
    return errors


def _check(path):
    c = _conn(path)
    n = c.execute("SELECT COUNT(*) FROM audit_events").fetchone()[0]
    forks = c.execute("SELECT COUNT(*) FROM (SELECT prev_hash FROM audit_events GROUP BY prev_hash "
                      "HAVING COUNT(*) > 1)").fetchone()[0]
    res = verify_chain(c)
    c.close()
    return n, forks, res


def test_chain_does_not_fork_with_threads_autocommit(tmp_path):
    path = tmp_path / "audit.db"
    _setup(path)
    assert _hammer(path, None) == []
    n, forks, res = _check(path)
    assert n == THREADS * PER_THREAD
    assert forks == 0
    assert res["ok"] and res["checked"] == n


def test_chain_does_not_fork_with_legacy_transaction_mode(tmp_path):
    path = tmp_path / "audit2.db"
    _setup(path)
    assert _hammer(path, "") == []
    n, forks, res = _check(path)
    assert n == THREADS * PER_THREAD and forks == 0 and res["ok"]


def test_log_event_inside_callers_transaction(tmp_path):
    path = tmp_path / "audit3.db"
    _setup(path)
    c = _conn(path)
    c.execute("BEGIN IMMEDIATE")
    log_event(c, 1, "a")
    log_event(c, 1, "b")
    assert c.in_transaction          # did not commit the caller's work
    c.execute("ROLLBACK")
    assert c.execute("SELECT COUNT(*) FROM audit_events").fetchone()[0] == 0
    log_event(c, 1, "c")             # autocommit path commits itself
    assert not c.in_transaction
    assert verify_chain(c)["ok"]
    c.close()
