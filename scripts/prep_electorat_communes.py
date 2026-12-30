#!/usr/bin/env python3
"""Prépare data/sources/electorat/communes_blocs.csv : pour chaque commune, la part de diplômés du supérieur,
le revenu fiscal moyen par foyer et les voix des quatre blocs aux élections de 2017, 2022 et 2024.

Étape ponctuelle (les élections passées ne changent plus) : les fichiers bruts sont lourds (160 Mo pour les
résultats) et ne sont pas gardés dans le dépôt. Usage :
  python3 scripts/prep_electorat_communes.py <dossier_de_téléchargement>
Le dossier doit contenir (téléchargés tels quels) :
  - candidats_results.parquet : ministère de l'Intérieur, « Données des élections agrégées » (data.gouv.fr,
    https://data-pipeline-open.s3.sbg.io.cloud.ovh.net/elections/candidats_results.parquet) ;
  - base-cc-diplomes-formation-2022.CSV : Insee, recensement 2022, « Diplômes-Formation, base des principaux
    indicateurs » (https://www.insee.fr/fr/statistiques/8581488) ;
  - ircom_communes_complet_revenus_2023.xlsx : DGFiP, impôt sur le revenu par collectivité, revenus 2023
    (data.gouv.fr, jeu « L'impôt sur le revenu par collectivité territoriale (IRCOM) »).
"""
import csv, os, sys
import pyarrow.parquet as pq
import openpyxl

SRC = sys.argv[1]
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(R, "data", "sources", "electorat", "communes_blocs.csv")

def commune(code):
    """Ramène les arrondissements de Paris, Lyon et Marseille à leur commune."""
    if code.startswith("751") and len(code) == 5 and "75101" <= code <= "75120": return "75056"
    if "69381" <= code <= "69389": return "69123"
    if "13201" <= code <= "13216": return "13055"
    return code

# Les blocs : G gauche, C centre (bloc présidentiel), D droite, R droite radicale ; les autres candidats sont laissés de côté.
BLOCS_PRES = {
    "2017_pres_t1": {"MÉLENCHON": "G", "HAMON": "G", "POUTOU": "G", "ARTHAUD": "G", "MACRON": "C", "FILLON": "D",
                     "LE PEN": "R", "DUPONT-AIGNAN": "R"},
    "2022_pres_t1": {"MÉLENCHON": "G", "JADOT": "G", "ROUSSEL": "G", "HIDALGO": "G", "POUTOU": "G", "ARTHAUD": "G",
                     "MACRON": "C", "PÉCRESSE": "D", "LE PEN": "R", "ZEMMOUR": "R", "DUPONT-AIGNAN": "R"},
}
NUANCES_2024 = {"UG": "G", "FI": "G", "SOC": "G", "COM": "G", "VEC": "G", "ECO": "G", "DVG": "G", "EXG": "G", "RDG": "G",
                "ENS": "C", "HOR": "C", "UDI": "C", "DVC": "C",
                "LR": "D", "DVD": "D", "DSV": "D",
                "RN": "R", "UXD": "R", "REC": "R", "EXD": "R"}
ELECTIONS = ["2017_pres_t1", "2022_pres_t1", "2024_legi_t1"]

t = pq.read_table(os.path.join(SRC, "candidats_results.parquet"), columns=["id_election", "code_commune", "voix", "nuance", "nom"],
                  filters=[("id_election", "in", ELECTIONS)]).to_pandas()
t["code"] = t["code_commune"].map(commune)
def bloc(row):
    if row.id_election == "2024_legi_t1": return NUANCES_2024.get(row.nuance)
    return BLOCS_PRES[row.id_election].get(row.nom)
t["bloc"] = [bloc(r) for r in t.itertuples()]
expr = t.groupby(["id_election", "code"]).voix.sum()
bl = t.dropna(subset=["bloc"]).groupby(["id_election", "code", "bloc"]).voix.sum()

# diplômes (recensement 2022) : part des 15 ans et plus non scolarisés diplômés du supérieur (bac +2 et plus)
dip = {}
with open(os.path.join(SRC, "base-cc-diplomes-formation-2022.CSV"), encoding="utf-8") as fh:
    for r in csv.DictReader(fh, delimiter=";"):
        c = commune(r["CODGEO"])
        try:
            tot = float(r["P22_NSCOL15P"] or 0); sup = sum(float(r[k] or 0) for k in ("P22_NSCOL15P_SUP2", "P22_NSCOL15P_SUP34", "P22_NSCOL15P_SUP5"))
        except ValueError:
            continue
        a = dip.setdefault(c, [0.0, 0.0]); a[0] += tot; a[1] += sup

# revenus (IRCOM 2023) : revenu fiscal de référence moyen par foyer fiscal (ligne « Total » de chaque commune)
rev = {}
wb = openpyxl.load_workbook(os.path.join(SRC, "ircom_communes_complet_revenus_2023.xlsx"), read_only=True)
for r in wb[wb.sheetnames[0]].iter_rows(values_only=True):
    if not r or r[3] != "Total" or not isinstance(r[4], (int, float)) or not isinstance(r[5], (int, float)): continue
    dep, com = str(r[0]), str(r[1])
    code = (dep[:2] + com) if not dep.startswith("97") else (dep[:3] + com[-2:])  # « 010 »+« 001 » -> 01001 ; DOM : « 971 »+« 101 » -> 97101
    if dep.startswith("2A") or dep.startswith("2B"): code = dep[:2] + com
    code = commune(code)
    a = rev.setdefault(code, [0.0, 0.0]); a[0] += r[4]; a[1] += r[5] * 1000

os.makedirs(os.path.dirname(OUT), exist_ok=True)
codes = sorted(set(dip) & set(rev))
n = 0
with open(OUT, "w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh)
    head = ["code", "pop15", "diplo_sup_pct", "foyers", "revenu_moyen_foyer"]
    for e in ELECTIONS: head += [f"{e}_expr", f"{e}_G", f"{e}_C", f"{e}_D", f"{e}_R"]
    w.writerow(head)
    for c in codes:
        tot, sup = dip[c]; fo, rfr = rev[c]
        if tot <= 0 or fo <= 0: continue
        row = [c, round(tot), round(100 * sup / tot, 1), round(fo), round(rfr / fo)]
        ok = False
        for e in ELECTIONS:
            ex = int(expr.get((e, c), 0)); row.append(ex); ok = ok or ex > 0
            row += [int(bl.get((e, c, b), 0)) for b in "GCDR"]
        if ok: w.writerow(row); n += 1
print("communes_blocs.csv :", n, "communes ; diplômes", len(dip), "revenus", len(rev))
