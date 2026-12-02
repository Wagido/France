#!/usr/bin/env python3
"""Construit data/vin_climat.json : climat de la saison de croissance de la vigne (avril à octobre) sur la France,
pour la couche « température » de la carte des vignobles (article « Le vin », vin.js).

Source : NASA POWER, API Climatology (réanalyse MERRA-2 pour la température et la pluie, CERES pour le
rayonnement), moyennes mensuelles 2001-2025, grille de 0,5° de latitude sur 0,625° de longitude.
https://power.larc.nasa.gov/docs/services/api/temporal/climatology/

Pour chaque maille : température moyenne d'avril à octobre (indice de Jones), cumul de pluie d'avril à
octobre, rayonnement solaire moyen d'avril à octobre (MJ/m²/jour), altitude moyenne de la maille.
Usage : python3 scripts/build_vin_climat.py
"""
import json, time, urllib.request

MOIS = ["APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT"]
JOURS = [30, 31, 30, 31, 31, 30, 31]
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
            if any(v[m] == -999 for m in MOIS): continue
            out[(round(x, 3), round(y, 3))] = (z, v)
    return out, periode

T, periode = lire("T2M")
R, _ = lire("PRECTOTCORR")
S, _ = lire("ALLSKY_SFC_SW_DWN")
proche = lambda g, k: g[min(g, key=lambda q: (q[0] - k[0]) ** 2 + (q[1] - k[1]) ** 2)]
mailles = []
for k, (z, v) in sorted(T.items()):
    gst = sum(v[m] for m in MOIS) / 7
    pluie = sum(R[k][1][m] * n for m, n in zip(MOIS, JOURS)) if k in R else None
    ray = sum(proche(S, k)[1][m] for m in MOIS) / 7
    mailles.append([k[0], k[1], round(z), round(gst, 2), round(pluie) if pluie is not None else None, round(ray, 1)])
res = {"source": "NASA POWER, API Climatology (MERRA-2, CERES), moyennes " + periode, "periode": periode,
       "dx": 0.625, "dy": 0.5, "champs": ["lon", "lat", "altitude_m", "temp_avr_oct_C", "pluie_avr_oct_mm", "rayonnement_MJ_m2_j"], "mailles": mailles}
json.dump(res, open("data/vin_climat.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(mailles), "mailles,", periode)
