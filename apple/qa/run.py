"""Use Playwright WebKit against the actual local HTML in the app bundle."""

import os, sys, subprocess, concurrent.futures
from pathlib import Path

root = Path(__file__).resolve().parents[2]
qa = root / "desktop/frontend/qa"
os.chdir(root)


def run(item):
    name, width = item
    base = (qa / "test.py").read_text()
    lines = base.splitlines()
    for i, line in enumerate(lines):
        if line.startswith("b=p.chromium"):
            lines[i] = "b=p.webkit.launch()"
        elif line.startswith("if int(sys.argv[1])<=700:"):
            lines[i] = (
                "if int(sys.argv[1])<800:page.add_init_script(\"Object.defineProperty(navigator,'userAgent',{value:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'})\")"
            )
    env = dict(os.environ, DESK_URL=(root / "apple/build/site/index.html").as_uri())
    test = root / "apple/qa/bridge" if name == "bridge" else qa / name
    logs = root / "apple/build/logs"
    logs.mkdir(exist_ok=True, parents=True)
    with (logs / f"{name}-{width}").open("w") as log:
        try:
            res = subprocess.run(
                [sys.executable, "-u", "-c", "\n".join(lines), str(width)],
                input=(
                    test.read_text().replace(
                        "ob.goto(app_url)",
                        "ob.add_init_script('window.structuredClone=undefined');ob.goto(app_url)",
                    )
                    if name == "safety101"
                    else test.read_text()
                ),
                text=True,
                stdout=log,
                stderr=log,
                env=env,
                timeout=240,
            ).returncode
        except subprocess.TimeoutExpired:
            res = 124
    print("PASS" if not res else "FAIL", name, width, flush=True)
    return res


cases = [
    ("bridge", 393),
    ("template110", 390),
    ("template110", 1366),
    ("safety101", 390),
    ("source120", 390),
    ("source120", 1280),
    ("assistant130", 1280),
    ("depth110", 390),
    ("sprint130", 390),
    ("sync140", 390),
    ("backup140", 1280),
    ("train60", 390),
    ("ocrqa", 390),
    ("ink100", 390),
]
if len(sys.argv) > 1:
    cases = [c for c in cases if c[0] in sys.argv[1:]]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as workers:
    sys.exit(any(list(workers.map(run, cases))))
