"""Generate the adult course's server manifests from the unit files.

Reads frontend/scripts/adult/units_*.js (English files; *_es.js skipped) with
Node, like scripts/sync_curriculum_minutes.py, and writes into
backend/compliance/ (or --out DIR / GOODLANE_ADULT_DATA_DIR):

  adult_minutes.json         {chapter_id: floor minutes}, in course order
                             (units by `num`, chapters as listed). backend/adult.py
                             unlocks chapters in this order and the timer
                             credits time against these floors.
  adult_answer_keys.json     {chapter_id: {"A1.1:0": {correct, options}}} for the
                             server-graded knowledge checks.
  adult_required_media.json  {chapter_id: [{id, duration_sec, title}]} for media[]
                             entries with required: true (e.g. the CSEA video).

Run after ANY unit-file change:  python scripts/sync_adult_minutes.py
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UNITS_DIR = ROOT / "frontend" / "scripts" / "adult"
DEFAULT_OUT = ROOT / "backend" / "compliance"

_NODE_DUMP = r"""
global.window = {};
for (const f of process.argv.slice(1)) require(f);
const units = (window.APEX_ADULT_UNITS || []).slice().sort((a, b) => a.num - b.num);
const minutes = {}, keys = {}, media = {};
for (const u of units) {
  if (!/^A[0-9]+$/.test(u.id)) throw new Error('Bad unit id: ' + u.id);
  for (const ch of (u.chapters || [])) {
    if (!/^A[0-9]+\.[0-9]+$/.test(ch.id) || ch.id.split('.')[0] !== u.id) throw new Error('Bad chapter id: ' + ch.id);
    if (ch.id in minutes) throw new Error('Duplicate chapter id: ' + ch.id);
    if (!Number.isInteger(ch.minutes) || ch.minutes < 0) throw new Error('Bad minutes in ' + ch.id);
    minutes[ch.id] = ch.minutes;
    const k = {};
    (ch.quiz || []).forEach((q, i) => {
      const n = (q.options || []).length;
      if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= n) throw new Error('Bad correct index at ' + ch.id + ':' + i);
      k[ch.id + ':' + i] = { correct: q.correct, options: n };
    });
    keys[ch.id] = k;
    const req = (ch.media || []).filter(m => m.required).map(m => {
      const id = String(m.embedUrl || '').match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,20})/);
      if (!id || !Number.isInteger(m.durationSec)) throw new Error('Bad required media in ' + ch.id);
      return { id: id[1], duration_sec: m.durationSec, title: m.title || '' };
    });
    if (req.length) media[ch.id] = req;
  }
}
process.stdout.write(JSON.stringify({ minutes, keys, media }));
"""


def build(unit_files: list[Path]) -> dict:
    out = subprocess.run(["node", "-e", _NODE_DUMP, *map(str, unit_files)],
                         capture_output=True, text=True, encoding="utf-8")
    if out.returncode != 0:
        raise SystemExit(out.stderr.strip() or "node failed")
    return json.loads(out.stdout)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--units-dir", default=str(UNITS_DIR))
    ap.add_argument("--out", default=os.environ.get("GOODLANE_ADULT_DATA_DIR") or str(DEFAULT_OUT))
    a = ap.parse_args()
    files = sorted(p for p in Path(a.units_dir).glob("units_*.js") if not p.name.endswith("_es.js"))
    if not files:
        print(f"No unit files in {a.units_dir}", file=sys.stderr)
        sys.exit(2)
    data = build(files)
    if not data["minutes"]:
        raise SystemExit("No chapters found")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    # Keys stay in course order (never sort): backend/adult.py chapter_order().
    (out / "adult_minutes.json").write_text(json.dumps(data["minutes"], indent=2) + "\n", encoding="utf-8")
    (out / "adult_answer_keys.json").write_text(json.dumps(data["keys"], indent=1) + "\n", encoding="utf-8")
    (out / "adult_required_media.json").write_text(json.dumps(data["media"], indent=1) + "\n", encoding="utf-8")
    total = sum(data["minutes"].values())
    print(f"Wrote {len(data['minutes'])} adult chapters ({total} min), "
          f"{sum(len(k) for k in data['keys'].values())} knowledge-check keys, "
          f"{len(data['media'])} chapters with required video to {out}")
    if total < 330:
        print(f"WARNING: {total} floor minutes < 330 required instructional minutes (16 TAC §84.503(b))",
              file=sys.stderr)


if __name__ == "__main__":
    main()
