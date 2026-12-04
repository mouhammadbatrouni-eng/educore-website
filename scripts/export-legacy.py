#!/usr/bin/env python3
"""One-off export of the content lists in build.py (+ ../.edu-src legal text) to JSON for the Astro site.

Every translatable value is written as {"en": ...}; Arabic ("ar") is added to the same JSON files afterwards.
Run from the repo root:  python3 scripts/export-legacy.py
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "legacy"
src = (ROOT / "build.py").read_text()

ns = {"__file__": str(ROOT / "build.py")}
exec(src[: src.index("# ---------------------------------------------------------------- layout")], ns)
for start, end in [("VIDEOS = {", "PLAY ="), ("AREAS = [", "def area_href"), ("SVCS = [", "def services"),
                   ("COMM = [", "def early"), ("FEATS = [", "def features"), ("COUNTRIES = ", "pages[\"contact-us\"]"),
                   ("INTERESTS = [", "TICK =")]:
    exec(src[src.index(start): src.index(end)], ns)

L = lambda v: None if v is None else {"en": v}
page_key = lambda link: None if not link else link.split(".html")[0]

areas = []
for a in ns["AREAS"]:
    areas.append({
        "key": a["key"], "name": L(a["name"]), "color": a["color"], "icon": a["icon"], "img": a["img"], "lead": L(a["lead"]),
        "modules": [{
            "id": mid, "name": name, "desc": L(desc), "icon": icon, "details": L(details), "img": img,
            "link": page_key(link), "video": mid if mid in ns["VIDEOS"] else None,
        } for mid, name, desc, icon, details, img, link in a["mods"]],
    })

services = [{"title": L(t), "bullets": L(bullets), "subs": [{"title": L(a), "text": L(b)} for a, b in (subs or [])]}
            for t, _img, bullets, subs in ns["SVCS"]]
comm = [{"img": i, "label": L(t)} for i, t in ns["COMM"]]
features = [{"title": L(t), "items": [{"img": i, "title": L(a), "text": L(b)} for i, a, b in items]} for t, items in ns["FEATS"]]
forms = {"interests": [{"icon": i, "title": L(t), "desc": L(d)} for i, t, d in ns["INTERESTS"]],
         "countries": [L(c) for c in ns["COUNTRIES"]]}

def legal_blocks(key):
    data = json.loads((ROOT.parent / ".edu-src" / f"{key}.json").read_text())
    idx = next(i for i, (t, d) in enumerate(data) if d.upper().startswith("EDUCORE DATA PROTECTION"))
    items = data[1:idx] if key == "terms" else data[idx:]
    out = []
    for t, d in items:
        if t in ("h1", "title") or d.startswith("Last updated"): continue  # shown in the page hero instead
        if t == "h3": out.append({"t": "h3", "en": d})
        elif t in ("h4", "h5", "h6"): out.append({"t": "h5", "en": d})
        elif t == "li": out.append({"t": "li", "en": d})
        elif t in ("a", "span", "b", "strong", "em", "i") and out and out[-1]["t"] == "p": out[-1]["en"] += " " + d
        else: out.append({"t": "p", "en": d})
    return out
legal = {"terms": legal_blocks("terms"), "privacy": legal_blocks("privacy")}

for name, data in [("areas", areas), ("services", services), ("comm", comm), ("features", features), ("forms", forms), ("legal", legal)]:
    (OUT / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    print("wrote", f"src/data/legacy/{name}.json")
