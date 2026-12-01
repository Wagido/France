#!/usr/bin/env python3
"""Construit data/nucleaire_fr.json pour l'onglet Nucléaire (partie « Le nucléaire en France aujourd'hui »).
- production brute d'électricité par source en France, 1990-… : Eurostat nrg_bal_peh (nucléaire N900H, renouvelables RA000,
  charbon, gaz, fioul ; « autres » par différence) ;
- décès par TWh produit selon la source d'énergie (accidents et pollution de l'air) : Our World in Data, d'après
  Markandya et Wilkinson (2007) et Sovacool et al. (2016).
Usage (depuis la racine) : python3 scripts/build_nucleaire_fr.py
"""
import csv, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SRC = os.path.join(R, "data", "sources", "nucleaire")
d = json.load(open(os.path.join(SRC, "production_fr.json"))); dims, size = d["id"], d["size"]
idx = {k: d["dimension"][k]["category"]["index"] for k in dims}
def g(siec, y):
    pos = 0
    for k, n in zip(dims, size):
        v = {"freq": "A", "nrg_bal": "GEP", "siec": siec, "unit": "GWH", "geo": "FR", "time": y}[k]
        if v not in idx[k]: return None
        pos = pos * n + idx[k][v]
    v = d["value"].get(str(pos)); return v / 1000 if v is not None else None
prod = []
for y in sorted(idx["time"]):
    tot, nu, enr = g("TOTAL", y), g("N900H", y), g("RA000", y)
    fos = sum(x or 0 for x in (g("C0000X0350-0370", y), g("G3000", y), g("O4000XBIO", y)))
    if tot and nu is not None:
        prod.append({"annee": int(y), "nucleaire": round(nu, 1), "renouvelables": round(enr or 0, 1), "fossiles": round(fos, 1),
                     "autres": round(max(0, tot - nu - (enr or 0) - fos), 1), "total": round(tot, 1), "part_nu": round(100 * nu / tot, 1)})
NOMS = {"Brown coal": "Lignite", "Coal": "Charbon", "Oil": "Pétrole", "Biomass": "Biomasse", "Gas": "Gaz", "Hydropower": "Hydraulique",
        "Wind": "Éolien", "Nuclear": "Nucléaire", "Solar": "Solaire"}
deces = [{"source": NOMS.get(r["Entity"], r["Entity"]), "v": float(r["Deaths per terawatt-hour of energy production"])} for r in csv.DictReader(open(os.path.join(SRC, "owid_deces_twh.csv")))]
deces.sort(key=lambda r: -r["v"])
json.dump({"production": prod, "deces": deces}, open(os.path.join(R, "data", "nucleaire_fr.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("nucleaire_fr.json :", prod[-1], "| décès", deces)
