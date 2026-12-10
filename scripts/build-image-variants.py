#!/usr/bin/env python3
"""Builds WebP + AVIF variants for the bundled photos in src/lib/static-image-variants.json and
WebP posters for public/video-thumbs. Never upscales: widths stop at the original width.
Run from the project root with the dev server on :8080, then commit the JSON and pointer files."""
import io, json, os, subprocess, sys, urllib.request
from PIL import Image

WIDTHS = [400, 640, 828, 1080, 1280, 1600, 1920, 2560, 3840]
JSON = "src/lib/static-image-variants.json"
OUT = "/tmp/variants"
PTR = "src/assets/responsive"
BASE = os.environ.get("ASSET_BASE", "http://localhost:8080")

def widths_for(orig):
    return [w for w in WIDTHS if w <= orig * 0.9] + [orig]

def main():
    data = json.load(open(JSON))
    manifest, plan = [], []
    for url, entry in data.items():
        name = url.rsplit("/", 1)[1].rsplit(".", 1)[0]
        img = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(BASE + url, headers={"User-Agent": "curl/8"})).read()))
        img = img.convert("RGBA" if img.mode in ("RGBA", "LA", "P") else "RGB")
        entry["w"], entry["h"] = img.size
        old = {v["w"]: v for v in entry["variants"]}
        variants = []
        for w in widths_for(img.size[0]):
            v = {"w": w, **{k: old[w][k] for k in ("url", "avif") if w in old and k in old[w]}}
            for key, ext, opts in (("url", "webp", {"quality": 80, "method": 6}), ("avif", "avif", {"quality": 58, "speed": 4})):
                if key in v:
                    continue
                f = f"{OUT}/{name}-{w}.{ext}"
                r = img if w == img.size[0] else img.resize((w, round(img.size[1] * w / img.size[0])), Image.LANCZOS)
                r.save(f, **opts)
                p = f"{PTR}/{name}-{w}.{ext}.asset.json"
                manifest.append({"file": f, "pointer": p})
                plan.append((v, key, p))
            variants.append(v)
        entry["variants"] = variants
    for jpg in sorted(os.listdir("public/video-thumbs")):
        if jpg.endswith(".jpg"):
            p = f"{PTR}/poster-{jpg[:-4]}.webp.asset.json"
            if not os.path.exists(p):
                f = f"{OUT}/poster-{jpg[:-4]}.webp"
                im = Image.open(f"public/video-thumbs/{jpg}").convert("RGB")
                im.resize((540, round(im.size[1] * 540 / im.size[0])), Image.LANCZOS).save(f, quality=74, method=6)
                manifest.append({"file": f, "pointer": p})
    if manifest:
        json.dump(manifest, open(f"{OUT}/manifest.json", "w"))
        subprocess.run(["lovable-assets", "create", "--batch", f"{OUT}/manifest.json"], check=True, stdout=sys.stderr)
    for v, key, p in plan:
        v[key] = json.load(open(p))["url"]
    json.dump(data, open(JSON, "w"), indent=1)
    open(JSON, "a").write("\n")

main()
