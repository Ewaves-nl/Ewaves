#!/usr/bin/env python3
"""Zet alle uitgeknipte e-crosser-foto's in één keer terug naar de originelen.

Leest src/lib/cutout-map.json (origineel -> nieuw) en maakt SQL die in products.image_url en
products.colors elke nieuwe WebP-verwijzing terugzet naar het origineel. De originele bestanden
zijn nooit overschreven of verwijderd, dus terugzetten is alleen een database-aanpassing.

  python3 scripts/cutout-restore.py            # schrijft scripts/cutout-restore.sql (voer uit via Lovable Cloud SQL)
  python3 scripts/cutout-restore.py --apply    # voert het direct uit via psql (vereist schrijfrechten)
  python3 scripts/cutout-restore.py --slug talaria-komodo   # alleen één model
"""
import json, pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
items = json.loads((root / "src/lib/cutout-map.json").read_text())["items"]
if "--slug" in sys.argv:
    slug = sys.argv[sys.argv.index("--slug") + 1]
    items = [i for i in items if i["slug"] == slug]

q = lambda s: "'" + s.replace("'", "''") + "'"
lines = ["begin;"]
for i in items:
    new, old = q(i["webp"]), q(i["original"])
    lines.append(
        f"update products set image_url = replace(image_url, {new}, {old}), "
        f"colors = replace(colors::text, {new}, {old})::jsonb "
        f"where product_type in ('e-crosser','occasion') and (image_url = {new} or colors::text like '%' || {new} || '%');"
    )
lines.append("commit;")
sql = "\n".join(lines) + "\n"
out = root / "scripts/cutout-restore.sql"
out.write_text(sql)
print(f"{len(items)} foto's -> {out}")
if "--apply" in sys.argv:
    subprocess.run(["psql", "-v", "ON_ERROR_STOP=1", "-f", str(out)], check=True)
