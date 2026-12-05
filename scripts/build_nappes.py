#!/usr/bin/env python3
"""Construit data/nappes.json : niveaux de trois nappes contrastées, en moyenne mensuelle.

Source : Hub'Eau, API « Piézométrie » (données ADES, BRGM et partenaires), https://hubeau.eaufrance.fr
Les chroniques brutes sont dans data/sources/eau/piezo_<code>.json (téléchargées par scripts/fetch.sh).
On garde la profondeur de l'eau sous le sol, en moyenne mensuelle, et l'écart à la moyenne de la station.
"""
import json, collections, statistics

ST = [
  ("00487X0015/S1", "craie", "Hancourt (Somme)", "Craie du Bassin parisien : un grand réservoir poreux, lent"),
  ("03128X0011/F", "socle", "Ploërdut (Morbihan)", "Socle breton : granite fissuré, une petite nappe superficielle"),
  ("03783X0046/71", "alluvions", "Hettenschlag (Haut-Rhin)", "Nappe d'Alsace : sables et graviers du Rhin"),
]
out = {"source": "Hub'Eau, API Piézométrie (BRGM, données ADES), https://hubeau.eaufrance.fr/page/api-piezometrie", "stations": []}
for code, cle, nom, texte in ST:
    d = json.load(open("data/sources/eau/piezo_" + code.replace("/", "_") + ".json"))["data"]
    m = collections.defaultdict(list)
    for r in d:
        if r.get("profondeur_nappe") is not None and r["date_mesure"] >= "1980":
            m[r["date_mesure"][:7]].append(r["profondeur_nappe"])
    mois = sorted(m)
    prof = {k: statistics.mean(m[k]) for k in mois}
    moy = statistics.mean(prof.values())
    out["stations"].append({"code": code, "cle": cle, "nom": nom, "texte": texte, "profondeur_moyenne": round(moy, 2),
        "serie": [[k, round(prof[k], 2), round(moy - prof[k], 2)] for k in mois]})   # écart > 0 : nappe plus haute que d'habitude
    print(nom, len(mois), "mois", mois[0], mois[-1], "profondeur moyenne", round(moy, 1), "amplitude", round(max(prof.values()) - min(prof.values()), 1))
json.dump(out, open("data/nappes.json", "w"), ensure_ascii=False, separators=(",", ":"))
