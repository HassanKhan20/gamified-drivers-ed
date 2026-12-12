"""Goodlane design-drift linter.

Scans frontend/ for the "AI slop" patterns explicitly banned in DESIGN.md.
Prints file:line for each offender and exits non-zero if any drift found.

Usage:
    python scripts/design_lint.py             # scan the whole frontend
    python scripts/design_lint.py --strict    # also fail on warnings

Run from repo root. Integrate as a git pre-commit hook, or in CI.

Design tokens (allowed values) come from frontend/styles/app.css. This file
is the ENFORCER of DESIGN.md §5 (component tropes to AVOID) and §9 (AI
prompting guardrails). If a rule here fires a false positive, the fix is
usually to add the value as a token in app.css, not to weaken the linter.
"""
from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
FRONTEND = REPO_ROOT / "frontend"

# Files that are the DEFINITION of tokens — they're allowed to contain raw hex,
# font-family declarations, etc. Every OTHER file must reference them via var().
ALLOWED_TOKEN_SOURCES = {
    FRONTEND / "styles" / "app.css",
}

# Extensions the linter walks
SCAN_EXTS = (".html", ".css")

# --- Approved fonts (per DESIGN.md §2) ---
APPROVED_FONTS = {"fraunces", "inter"}
# System fallbacks are fine
APPROVED_FALLBACKS = {
    "system-ui", "sans-serif", "serif", "ui-serif", "ui-sans-serif",
    "monospace", "ui-monospace",
    "-apple-system", "blinkmacsystemfont",
    "georgia", "times new roman", "arial",
}

# --- Regexes ---
STYLE_BLOCK_RX = re.compile(r"<style\b[^>]*>(.*?)</style>", re.DOTALL | re.IGNORECASE)
FONT_FAMILY_RX = re.compile(r"font-family\s*:\s*([^;]+?)(?:;|})", re.IGNORECASE)
# Raw hex: #abc or #abcdef. Excludes 8-char hex (rgba() should be used instead).
HEX_RX = re.compile(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b")
# border-top: Npx solid <brand-color>  — the "AI slop" colored-top-stripe trope.
# Only flags when the border color is the brand accent (--signal, --cyan, --racing,
# or the equivalent brand hex values). Neutral greys used for road illustrations,
# table headers, etc. are NOT flagged.
COLORED_TOP_RX = re.compile(
    r"border-top\s*:\s*[2-9]\d*px\s+solid\s+"
    r"(?:"
    r"var\(\s*--(?:signal|cyan|racing|ember|amber|brand|accent|primary|danger)"
    r"|#1d4ed8|#3b82f6|#1e3a8a|#f59e0b|#fbbf24|#dbeafe|#b91c1c"  # brand hex equivalents
    r"|#0e7c5d|#14a37e|#b45309"  # legacy emerald/amber (should have been swept)
    r")",
    re.IGNORECASE,
)
# !important flag (bans arbitrary !important, allows a small carve-out below)
IMPORTANT_RX = re.compile(r"!\s*important", re.IGNORECASE)
# Google Fonts link scanning
GFONT_LINK_RX = re.compile(
    r'<link[^>]*href=["\']https://fonts\.googleapis\.com/css2\?family=([^"\']+)["\']',
    re.IGNORECASE,
)
# Approved !important use-cases (limited carve-outs — currently only the
# lp-floor-pending state on the loop-player Finish button)
IMPORTANT_ALLOWLIST_LINES = {
    "#lpNext.floor-pending",  # forced grey-out even when :hover would repaint
}
COMMENT_LINE_RX = re.compile(r"^\s*(//|/\*|\*|#)")

# Third-party font families the linter refuses. Extend as needed.
BANNED_FONT_FAMILIES = {
    "space grotesk", "jetbrains mono", "ibm plex mono", "ibm plex sans",
    "roboto", "dm sans", "poppins", "montserrat", "outfit", "geist",
    "instrument serif", "playfair display", "syne", "newsreader",
    "public sans", "plus jakarta sans",
}


class Finding:
    __slots__ = ("path", "line", "rule", "detail", "severity")

    def __init__(self, path, line, rule, detail, severity="error"):
        self.path = path
        self.line = line
        self.rule = rule
        self.detail = detail
        self.severity = severity

    def format(self):
        rel = self.path.relative_to(REPO_ROOT).as_posix()
        color = "\033[31m" if self.severity == "error" else "\033[33m"
        reset = "\033[0m"
        return f"  {color}{self.severity.upper()}{reset}  {rel}:{self.line}  [{self.rule}]  {self.detail}"


def _iter_files():
    for root, dirs, files in os.walk(FRONTEND):
        dirs[:] = [d for d in dirs if d not in ("node_modules", "__pycache__")]
        for f in files:
            if f.endswith(SCAN_EXTS):
                yield Path(root) / f


def _scan_lines(path):
    """Yield (lineno, line, is_style_context) for every line in the file.
    For HTML, we only enforce CSS rules inside <style> blocks (and inline
    style="..." attrs, which we scan separately)."""
    try:
        text = path.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return
    if path.suffix == ".css":
        for i, line in enumerate(text.splitlines(), 1):
            yield i, line, True
    else:  # .html
        # Compute which line ranges are inside <style> blocks
        style_line_set = set()
        for m in STYLE_BLOCK_RX.finditer(text):
            start_line = text[: m.start()].count("\n") + 1
            block_lines = m.group(1).count("\n") + 1
            for k in range(start_line, start_line + block_lines + 1):
                style_line_set.add(k)
        for i, line in enumerate(text.splitlines(), 1):
            yield i, line, (i in style_line_set)


def _check_fonts(text_line):
    """Return list of banned font names found in a font-family declaration."""
    hits = []
    for m in FONT_FAMILY_RX.finditer(text_line):
        stack_raw = m.group(1)
        for token in stack_raw.split(","):
            name = token.strip().strip("\"'").lower()
            if not name:
                continue
            if name in APPROVED_FONTS or name in APPROVED_FALLBACKS:
                continue
            # Anything containing a banned name is a fail
            for banned in BANNED_FONT_FAMILIES:
                if banned in name:
                    hits.append(name)
                    break
            else:
                # Unknown font — warn but don't fail hard (dev might have
                # a new legitimate font pending token approval)
                if name and not name.startswith("var("):
                    hits.append("? " + name)
    return hits


def _check_hex(text_line, is_style_context, path):
    """Raw hex outside app.css is a violation."""
    if path in ALLOWED_TOKEN_SOURCES:
        return []
    if not is_style_context:
        return []
    # Skip hex inside a CSS comment (rough heuristic: line begins with /* or ends with */)
    stripped = text_line.strip()
    if stripped.startswith("/*") or stripped.startswith("*"):
        return []
    hits = HEX_RX.findall(text_line)
    return hits


def lint():
    findings = []

    # Global Google-Fonts link scan (per-file, once)
    for path in _iter_files():
        if path.suffix != ".html":
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for m in GFONT_LINK_RX.finditer(text):
            query = m.group(1)
            # Enumerate all family names in the link. Fraunces & Inter allowed; others banned.
            fams = re.findall(r"family=([A-Za-z+]+)", "family=" + query.replace("&family=", "&family="))
            # The regex above under-collects; simpler: split on & then look for family=
            fams = []
            for chunk in query.split("&family="):
                name = chunk.split(":")[0].replace("+", " ").lower()
                if name:
                    fams.append(name)
            for name in fams:
                if name not in APPROVED_FONTS:
                    line_no = text[: m.start()].count("\n") + 1
                    findings.append(Finding(
                        path, line_no, "google-font",
                        f"Google Fonts request loads '{name}' — only Fraunces + Inter allowed (DESIGN.md §2)",
                    ))

    # Per-line pattern scans
    for path in _iter_files():
        for lineno, line, is_style in _scan_lines(path):
            # Skip comment lines
            if COMMENT_LINE_RX.match(line):
                continue

            if is_style:
                # Font family
                for hit in _check_fonts(line):
                    if hit.startswith("? "):
                        findings.append(Finding(
                            path, lineno, "unknown-font",
                            f"Unknown font-family '{hit[2:]}' — must be Fraunces or Inter (DESIGN.md §2)",
                            severity="warning",
                        ))
                    else:
                        findings.append(Finding(
                            path, lineno, "banned-font",
                            f"Banned font-family '{hit}' — must be Fraunces or Inter (DESIGN.md §2)",
                        ))

                # Raw hex outside app.css — WARNING (technical debt from pre-token era;
                # visible drift like cream palette #faf6ec still flagged, but doesn't
                # fail CI while the migration finishes)
                for hex_val in _check_hex(line, is_style, path):
                    findings.append(Finding(
                        path, lineno, "raw-hex",
                        f"Raw hex '{hex_val}' — use var(--token) from app.css (DESIGN.md §3)",
                        severity="warning",
                    ))

                # Colored top-border stripe
                if COLORED_TOP_RX.search(line):
                    findings.append(Finding(
                        path, lineno, "colored-top-stripe",
                        f"Colored top-border stripe on card — banned trope (DESIGN.md §5)",
                    ))

                # !important
                if IMPORTANT_RX.search(line):
                    # Small allowlist for known-legitimate uses
                    if not any(k in line for k in IMPORTANT_ALLOWLIST_LINES):
                        findings.append(Finding(
                            path, lineno, "important",
                            "!important — override CSS specificity instead (DESIGN.md §9)",
                            severity="warning",
                        ))

            # Inline style="..." checks (HTML lines outside <style> blocks)
            if path.suffix == ".html" and 'style="' in line:
                for m in re.finditer(r'style="([^"]*)"', line):
                    inline = m.group(1)
                    for hex_val in HEX_RX.findall(inline):
                        findings.append(Finding(
                            path, lineno, "inline-hex",
                            f"Inline style has raw hex '{hex_val}' — use a class + var(--token)",
                            severity="warning",
                        ))

    return findings


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--strict", action="store_true",
                        help="Also fail on warnings (raw hex, inline hex, !important)")
    parser.add_argument("--show-warnings", action="store_true",
                        help="Print every warning, not just the first 20")
    args = parser.parse_args()

    findings = lint()
    errors = [f for f in findings if f.severity == "error"]
    warnings = [f for f in findings if f.severity == "warning"]

    if not findings:
        print(f"\033[32m✓\033[0m design-lint: clean ({sum(1 for _ in _iter_files())} files scanned)")
        return 0

    print(f"design-lint: {len(errors)} error(s), {len(warnings)} warning(s)\n")
    # Print errors first (they block), then warnings (backlog)
    for f in findings:
        if f.severity == "error":
            print(f.format())
    if errors:
        print()
    # Sample warnings — printing all of them would drown the terminal
    if warnings:
        print(f"  (showing first 20 warnings of {len(warnings)}; run with --show-warnings for all)")
        printed = 0
        for f in findings:
            if f.severity == "warning":
                print(f.format())
                printed += 1
                if printed >= 20 and not args.show_warnings:
                    break

    # Summary by rule
    from collections import Counter
    by_rule = Counter((f.severity, f.rule) for f in findings)
    print("\nbreakdown by rule:")
    for (sev, rule), n in sorted(by_rule.items(), key=lambda x: (-x[1],)):
        tag = "\033[31m[E]\033[0m" if sev == "error" else "\033[33m[W]\033[0m"
        print(f"  {tag} {rule:22} {n}")

    if errors or (args.strict and warnings):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
