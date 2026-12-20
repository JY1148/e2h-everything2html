#!/usr/bin/env python3
"""Claude Code hooks for e2h: the checks run themselves, so no session can skip them.

  stop     Stop hook. If site files have uncommitted changes, run the static check
           (tools/check.py). On failure, exit 2: Claude Code sends Claude back to fix it.
  prepush  PreToolUse hook on Bash. Refuse force pushes. Before any other `git push`,
           run the full browser check (tools/check.py --browser); on failure, exit 2 blocks the push.

Exit code 2 is the one that matters: exit 1 is a non-blocking error, and Claude Code
would mark the work done anyway. Written in Python, not bash, because a bash syntax
error also exits 2 and would silently block every stop or push.
See https://code.claude.com/docs/en/hooks
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = ("articles/", "lib/", "templates/", "index.html", "articles.js", "concepts.js", "tools/check.py")


def read_input():
    try:
        return json.load(sys.stdin)
    except Exception:
        return {}


def site_changed():
    try:
        out = subprocess.run(["git", "status", "--porcelain"], cwd=ROOT, capture_output=True, text=True, timeout=30).stdout
    except Exception:
        return False
    paths = [line[3:].split(" -> ")[-1].strip('"') for line in out.splitlines() if line.strip()]
    return any(p.startswith(SITE) for p in paths)


def run_check(browser):
    cmd = [sys.executable, "tools/check.py"] + (["--browser"] if browser else [])
    try:
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=1500)
    except subprocess.TimeoutExpired:
        return False, "tools/check.py timed out."
    out = (r.stdout + r.stderr).strip()
    ok = r.returncode == 0 and "ALL CHECKS PASSED" in out
    fails = [l for l in out.splitlines() if l.strip() and not l.startswith("ok")]
    return ok, "\n".join(fails[-40:])


def block(msg):
    print(msg, file=sys.stderr)
    sys.exit(2)


def stop():
    read_input()
    if not site_changed():
        sys.exit(0)
    ok, report = run_check(browser=False)
    if ok:
        sys.exit(0)
    block("e2h: tools/check.py fails on your uncommitted changes. Fix these before you stop:\n" + report)


def prepush():
    data = read_input()
    cmd = ((data.get("tool_input") or {}).get("command") or "")
    if not re.search(r"\bgit\b[^|;&]*\bpush\b", cmd):
        sys.exit(0)
    if re.search(r"(^|\s)(--force|--force-with-lease|-f)(\s|=|$)|\s\+\S+", cmd.split("push", 1)[1]):
        block("e2h: force pushes are not allowed in this repo. Push normally, or ask the user to do it themselves.")
    ok, report = run_check(browser=True)
    if ok:
        sys.exit(0)
    block("e2h: tools/check.py --browser fails, so this push is blocked. Fix these, then push again:\n" + report)


if __name__ == "__main__":
    {"stop": stop, "prepush": prepush}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: sys.exit(0))()
