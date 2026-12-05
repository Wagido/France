#!/usr/bin/env python3
"""Construit data/climat_atlas.json : température moyenne annuelle et cumul annuel de pluie sur la France,
pour les couches « climat » de l'atlas (atlas.js) et l'article Eau.

Source : NASA POWER, API Climatology (réanalyse MERRA-2), moyennes 2001-2025, grille de 0,5° × 0,625°.
https://power.larc.nasa.gov/docs/services/api/temporal/climatology/
Usage : python3 scripts/build_climat_atlas.py
"""
import json, time, urllib.request

BOITES = [(41, 51, -5.5, 4.5), (41, 51, 4.5, 10)]              # l'API limite chaque requête à 10° de côté
URL = ("https://power.larc.nasa.gov/api/temporal/climatology/regional?parameters={p}&community=AG"
       "&latitude-min={a}&latitude-max={b}&longitude-min={c}&longitude-max={d}&format=JSON")

def lire(p):
    out = {}
    for a, b, c, d in BOITES:
        for essai in range(4):
            try:
                with urllib.request.urlopen(URL.format(p=p, a=a, b=b, c=c, d=d), timeout=300) as r:
                    js = json.load(r)
                break
            except Exception as e:
                print("nouvel essai", p, e); time.sleep(10)
        else:
            raise SystemExit("NASA POWER ne répond pas pour " + p)
        periode = js["header"]["start"][:4] + "-" + js["header"]["end"][:4]
        for f in js["features"]:
            x, y, z = f["geometry"]["coordinates"]; v = f["properties"]["parameter"][p]
            if v["ANN"] == -999: continue
            out[(round(x, 3), round(y, 3))] = (z, v)
    return out, periode

T, periode = lire("T2M")
R, _ = lire("PRECTOTCORR")
mailles = [[k[0], k[1], round(z), round(v["ANN"], 1), round(R[k][1]["ANN"] * 365.25) if k in R else None,
            round(R[k][1]["JUN"] * 30 + R[k][1]["JUL"] * 31 + R[k][1]["AUG"] * 31) if k in R else None]
           for k, (z, v) in sorted(T.items())]
res = {"source": "NASA POWER, API Climatology (MERRA-2), moyennes " + periode, "periode": periode, "dx": 0.625, "dy": 0.5,
       "champs": ["lon", "lat", "altitude_m", "temp_annuelle_C", "pluie_annuelle_mm", "pluie_ete_mm"], "mailles": mailles}
json.dump(res, open("data/climat_atlas.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(mailles), "mailles,", periode)
