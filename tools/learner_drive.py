"""Drive one open headless Chrome tab, for tester agents (docs/reviews/*-agent-prompt-*.md). The page stays open between calls.
CDP port: env LEARNER_CDP (default 9333). Screenshots go to ./shots of the folder you run it from.
  uv run --no-project --with playwright python tools/learner_drive.py CMD [ARGS] [-- CMD [ARGS] ...]
  open URL | look | shot NAME | click "visible text" | css "selector" | type "text" | key Enter | back | wait SECONDS
  day N       the app's clock is N days after the real day (day 1 = tomorrow). Reload the page after it. `clock` prints the app's date.
  close       close the app (blank page). reopen URL = open it again, as a learner who comes back. Progress stays on the phone.
`look` prints the visible text and a numbered list of things to tap. `tap N` taps item N of the last list."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright  # pyrefly: ignore  (not a project package: run with --with playwright)

SHOTS = Path("shots").resolve()
TAPPABLE = "button:visible, a:visible, input:visible, textarea:visible, select:visible, summary:visible, [role=button]:visible"


# The app reads its date from `new Date()`. This script moves it by the number of days in localStorage "__dayShift".
SHIFT = """(() => { if (window.__dayShiftOn) return; window.__dayShiftOn = 1; const R = Date;
  const off = () => { try { return (+localStorage.getItem("__dayShift") || 0) * 864e5; } catch { return 0; } };
  class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off()); } static now() { return R.now() + off(); } }
  window.Date = D; })()"""


def look(page) -> None:
    print(f"--- page {page.url}")
    print(page.inner_text("body")[:3000])
    print("--- tap list")
    for i, el in enumerate(page.locator(TAPPABLE).all()):
        label = (el.inner_text() or el.get_attribute("aria-label") or el.get_attribute("placeholder") or el.get_attribute("type") or "").strip()
        print(f"[{i}] {' '.join(label.split())[:70]}{'' if el.is_enabled() else ' (disabled)'}")


def run(page, cmd: str, args: list[str]) -> None:
    if cmd == "open":
        page.goto(args[0])
    elif cmd == "shot":
        SHOTS.mkdir(exist_ok=True)
        page.screenshot(path=str(SHOTS / f"{args[0]}.png"))
        print(SHOTS / f"{args[0]}.png")
    elif cmd == "click":
        page.get_by_text(args[0], exact=False).locator("visible=true").first.click(timeout=4000)
    elif cmd == "tap":
        page.locator(TAPPABLE).nth(int(args[0])).click(timeout=4000)
    elif cmd == "css":
        page.locator(args[0]).first.click(timeout=4000)
    elif cmd == "type":
        page.locator("input:visible, textarea:visible").first.fill(args[0])
    elif cmd == "key":
        page.keyboard.press(args[0])
    elif cmd == "back":
        page.go_back()
    elif cmd == "wait":
        page.wait_for_timeout(float(args[0]) * 1000)
    elif cmd == "look":
        look(page)
    elif cmd == "day":
        page.evaluate("n => localStorage.setItem('__dayShift', n)", args[0])
        print("the app's date is now", page.evaluate("new Date().toDateString()"), "(reload the page)")
    elif cmd == "clock":
        print(page.evaluate("new Date().toString()"))
    elif cmd == "close":
        page.goto("about:blank")
    elif cmd == "reopen":
        page.goto(args[0])
        page.wait_for_timeout(2000)
    else:
        raise SystemExit(f"unknown command {cmd}")
    page.wait_for_timeout(700)


groups: list[list[str]] = [[]]
for a in sys.argv[1:]:
    if a == "--":
        groups.append([])
    else:
        groups[-1].append(a)
with sync_playwright() as p:
    browser = p.chromium.connect_over_cdp(f"http://127.0.0.1:{os.environ.get('LEARNER_CDP', '9333')}")
    page = browser.contexts[0].pages[0]
    page.add_init_script(SHIFT)   # every page that this call opens
    if page.url.startswith("http"):
        page.evaluate(SHIFT)
    for g in groups:
        if g:
            run(page, g[0], g[1:])
