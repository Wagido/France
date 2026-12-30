#!/usr/bin/env python3
"""Construit data/electorat_communes.json : quel bloc arrive en tête dans les communes, selon leur part de diplômés
et leur revenu, aux élections de 2017, 2022 et 2024 (à partir de data/sources/electorat/communes_blocs.csv,
préparé par scripts/prep_electorat_communes.py).

Méthode (celle de la visualisation de The Economist, reprise par Antonin Bergeaud) : on place chaque commune dans un plan
« part de diplômés du supérieur » × « revenu fiscal moyen par foyer » ; pour chaque point d'une grille, on regarde les
100 communes les plus proches et l'on colorie le point avec le bloc arrivé en tête dans le plus grand nombre d'entre elles.
Les zones où il y a trop peu de communes restent blanches. Chaque commune compte pour une, quelle que soit sa taille.
Usage : python3 scripts/build_electorat_communes.py
"""
import csv, json, math, os
import numpy as np

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ELECTIONS = [("2017_pres_t1", "Présidentielle 2017"), ("2022_pres_t1", "Présidentielle 2022"), ("2024_legi_t1", "Législatives 2024")]
BLOCS = "GCDR"
K = 100

rows = list(csv.DictReader(open(os.path.join(R, "data", "sources", "electorat", "communes_blocs.csv"), encoding="utf-8")))
x = np.array([float(r["diplo_sup_pct"]) for r in rows])
y = np.array([float(r["revenu_moyen_foyer"]) for r in rows])
ok = (y > 5000) & (x > 0)
X0, X1, NX = 5.0, 65.0, 120          # part de diplômés du supérieur, en %
Y0, Y1, NY = 15000.0, 65000.0, 90    # revenu fiscal moyen par foyer, en euros (échelle logarithmique)
ly = np.log(np.clip(y, 1, None))
sx, sy = x[ok].std(), ly[ok].std()
P = np.stack([x / sx, ly / sy], axis=1)

gx = X0 + (np.arange(NX) + .5) * (X1 - X0) / NX
gy = np.exp(math.log(Y0) + (np.arange(NY) + .5) * (math.log(Y1) - math.log(Y0)) / NY)
GX, GY = np.meshgrid(gx, gy)          # ligne = revenu (du bas vers le haut), colonne = diplômes
C = np.stack([GX.ravel() / sx, np.log(GY.ravel()) / sy], axis=1)

out = {"x0": X0, "x1": X1, "nx": NX, "y0": Y0, "y1": Y1, "ny": NY, "k": K, "blocs": list(BLOCS), "elections": []}
for e, label in ELECTIONS:
    v = np.array([[float(r[f"{e}_{b}"]) for b in BLOCS] for r in rows])
    ex = np.array([float(r[f"{e}_expr"]) for r in rows])
    m = ok & (v.sum(1) > 0)
    win = v.argmax(1)
    Pm, wm = P[m], win[m]
    cells, strength = [], []
    for i in range(0, len(C), 400):
        c = C[i:i + 400]
        d2 = ((c[:, None, :] - Pm[None, :, :]) ** 2).sum(2)
        idx = np.argpartition(d2, K, axis=1)[:, :K]
        dk = np.sqrt(np.take_along_axis(d2, idx, 1).max(1))
        counts = np.stack([(wm[idx] == b).sum(1) for b in range(4)], axis=1)
        best = counts.argmax(1)
        for j in range(len(c)):
            if dk[j] > 0.45: cells.append("."); strength.append(0)      # trop peu de communes autour : case vide
            else: cells.append(BLOCS[best[j]]); strength.append(int(round(100 * counts[j, best[j]] / K)))
    # bilan : communes gagnées par bloc, et part de la population votante qu'elles représentent
    n = {BLOCS[b]: int(((win == b) & m).sum()) for b in range(4)}
    pop = {BLOCS[b]: round(100 * ex[(win == b) & m].sum() / ex[m].sum(), 1) for b in range(4)}
    med = {BLOCS[b]: {"diplo": round(float(np.median(x[(win == b) & m])), 1), "revenu": int(np.median(y[(win == b) & m]))} for b in range(4) if ((win == b) & m).sum() > 20}
    out["elections"].append({"id": e, "label": label, "grille": "".join(cells), "force": strength, "communes": n,
                             "part_votants": pop, "medianes": med, "n": int(m.sum())})
json.dump(out, open(os.path.join(R, "data", "electorat_communes.json"), "w"), ensure_ascii=False, separators=(",", ":"))
for el in out["elections"]: print(el["label"], el["communes"], el["part_votants"], el["medianes"])
