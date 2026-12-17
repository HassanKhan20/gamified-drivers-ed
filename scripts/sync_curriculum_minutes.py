"""Parse frontend/scripts/curriculum.js, extract per-chapter minute floors,
and write backend/compliance/curriculum_minutes.json.

Evaluates the file with Node (see main()).

Run this whenever curriculum.js minute values change. Commit the regenerated
JSON alongside the curriculum change.
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CURRICULUM_JS = ROOT / "frontend" / "scripts" / "curriculum.js"
OUT_JSON = ROOT / "backend" / "compliance" / "curriculum_minutes.json"

_NODE_DUMP = (
    "global.window={};require(process.argv[1]);"
    "const o={};for(const m of window.APEX_CURRICULUM.modules)for(const c of m.chapters)"
    "{if(c.id in o)throw new Error('Duplicate chapter id: '+c.id);o[c.id]=c.minutes;}"
    "process.stdout.write(JSON.stringify(o));"
)


def main() -> None:
    # curriculum.js is JSON-shaped data assigned to window.APEX_CURRICULUM.
    # Evaluate it with Node (already required for the JS test suites) instead
    # of regex-parsing it, which broke when the file's quoting style changed.
    if not CURRICULUM_JS.exists():
        print(f"Curriculum file not found: {CURRICULUM_JS}", file=sys.stderr)
        sys.exit(2)
    out = subprocess.run(["node", "-e", _NODE_DUMP, str(CURRICULUM_JS)],
                         capture_output=True, text=True, encoding="utf-8")
    if out.returncode != 0:
        raise SystemExit(out.stderr.strip() or "node failed")
    result: dict[str, int] = {k: int(v) for k, v in json.loads(out.stdout).items()}
    if not result:
        raise SystemExit("No chapters found")
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    # Keys stay in curriculum (course-map) order: backend/compliance/timer.py
    # chapter_order() unlocks chapters in this order. Never sort them.
    OUT_JSON.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"Wrote {len(result)} chapters ({sum(result.values())} min) to {OUT_JSON}")


if __name__ == "__main__":
    main()
