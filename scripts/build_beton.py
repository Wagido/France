#!/usr/bin/env python3
"""Construit data/beton.json : émissions de CO2 de procédé du ciment (décarbonatation du calcaire),
monde, Chine et France, et leur part dans les émissions totales de CO2 fossile.
Source : Our World in Data, d'après le Global Carbon Project (séries annual-co2-cement et
annual-co2-emissions-per-country). Usage : python3 scripts/build_beton.py
"""
import csv, json
SRC = "data/sources/beton/{}.csv"          # téléchargés par scripts/fetch.sh
def serie(nom):
    out = {}
    for row in csv.DictReader(open(SRC.format(nom), encoding="utf-8")):
        v = list(row.values())[-1]
        if v: out.setdefault(row["Entity"], {})[int(row["Year"])] = float(v)
    return out
cim, tot = serie("annual-co2-cement"), serie("annual-co2-emissions-per-country")
res = {"source": "Our World in Data, d'après le Global Carbon Project (émissions de procédé du ciment)", "series": []}
for y in range(1950, max(cim["World"]) + 1):
    r = {"annee": y}
    for k, e in (("monde", "World"), ("chine", "China"), ("france", "France")):
        if y in cim.get(e, {}): r[k] = round(cim[e][y] / 1e6, 1)                      # millions de tonnes de CO2
    if y in tot["World"]: r["part_monde"] = round(100 * cim["World"][y] / tot["World"][y], 2)
    res["series"].append(r)
json.dump(res, open("data/beton.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
d = res["series"][-1]; print(d)
