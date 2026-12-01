#!/usr/bin/env python3
"""Construit data/dette.json pour l'onglet « Dette sur 30 ans ».

- qui détient les titres de dette des administrations publiques françaises (résidents par secteur, non-résidents),
  stocks et flux, 1995-… : Eurostat nasa_10_f_cp (comptes financiers, données de contrepartie, F3, passif de S13) ;
- par pays de l'investisseur : FMI, Portfolio Investment Positions (ex-CPIS), titres de dette émis par des résidents
  français (tous émetteurs : la ventilation par émetteur public n'est publiée que par quelques pays), fin d'année ;
- taux d'emprunt à 10 ans, France, Allemagne, Italie, Espagne, moyenne mensuelle : Eurostat irt_lt_mcby_m ;
- charge d'intérêts des administrations (D41) et grandes fonctions de dépense (COFOG), en Md€ : Eurostat gov_10a_main, gov_10a_exp.
Usage (depuis la racine) : python3 scripts/build_dette.py
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(HERE, ".."); SRC = os.path.join(R, "data", "sources")
sys.path.insert(0, HERE)
from build_environnement import lire  # noqa: E402


def cube(path):
    d = json.load(open(path)); dims, size = d["id"], d["size"]
    idx = {k: d["dimension"][k]["category"]["index"] for k in dims}
    def get(**kw):
        pos = 0
        for k, n in zip(dims, size):
            if kw[k] not in idx[k]: return None
            pos = pos * n + idx[k][kw[k]]
        return d["value"].get(str(pos))
    return get, idx


# 1. détention par secteur
g, ix = cube(os.path.join(SRC, "dette", "detention_secteurs.json"))
SEC = {"S12": "fin", "S13": "apu", "S11": "ent", "S14_S15": "men", "S2": "etr"}
detention = []
for y in sorted(ix["time"]):
    row = {"annee": int(y)}
    for flux, suf in (("STK", ""), ("TRN", "_f")):
        for s, k in SEC.items():
            v = g(freq="A", stk_flow=flux, sector2=s, sector="S13", na_item="F3", finpos="LIAB", unit="MIO_EUR", geo="FR", time=y)
            row[k + suf] = round(v / 1000, 1) if v is not None else None
    if row["etr"] is not None and row["fin"] is not None:
        tot = sum(row[k] or 0 for k in SEC.values()); row["tot"] = round(tot, 1); row["part_etr"] = round(100 * row["etr"] / tot, 1)
        detention.append(row)

# 2. par pays (FMI PIP)
d = json.load(open(os.path.join(SRC, "dette", "detention_pays.json")))["data"]
st = d["structures"][0]; dims = st["dimensions"]["series"]; tv = [v["value"] for v in st["dimensions"]["observation"][0]["values"]]
P = {}
for k, s in d["dataSets"][0]["series"].items():
    c = dims[0]["values"][int(k.split(":")[0])]["id"]
    P[c] = {int(tv[int(i)]): float(o[0]) for i, o in s["observations"].items() if o[0] not in (None, "")}
an = max(y for v in P.values() for y in v)
NOMS = {"DEU": "Allemagne", "LUX": "Luxembourg", "TX093": "Banques centrales et organisations internationales", "IRL": "Irlande", "ITA": "Italie", "USA": "États-Unis",
        "GBR": "Royaume-Uni", "JPN": "Japon", "NLD": "Pays-Bas", "CYM": "Îles Caïmans", "ESP": "Espagne", "BEL": "Belgique", "CHE": "Suisse", "SGP": "Singapour",
        "AUT": "Autriche", "CHN": "Chine", "PRT": "Portugal", "AUS": "Australie", "BMU": "Bermudes", "KOR": "Corée du Sud", "CAN": "Canada", "SWE": "Suède",
        "FIN": "Finlande", "DNK": "Danemark", "NOR": "Norvège", "HKG": "Hong Kong"}
ZE = {"DEU", "ITA", "NLD", "ESP", "BEL", "AUT", "PRT", "FIN", "GRC", "SVN", "MLT", "LTU", "LVA", "EST", "SVK", "CYP", "HRV", "BGR"}
DOMI = {"LUX", "IRL", "CYM", "BMU", "JEY", "GGY", "IMN", "VGB", "BHS"}
tot = sum(v.get(an, 0) for v in P.values())
pays = []
for c, v in sorted(P.items(), key=lambda x: -x[1].get(an, 0)):
    val = v.get(an, 0)
    if val <= 0: continue
    grp = "bc" if c == "TX093" else "domi" if c in DOMI else "ze" if c in ZE else "hors"
    pays.append({"code": c, "nom": NOMS.get(c, c), "part": round(100 * val / tot, 2), "md_usd": round(val / 1e9, 1), "groupe": grp})
grp = {}
for p in pays: grp[p["groupe"]] = round(grp.get(p["groupe"], 0) + p["part"], 1)

# 3. taux à 10 ans
g, ix = cube(os.path.join(SRC, "dette", "taux_10ans.json"))
taux = []
for m in sorted(ix["time"]):
    r = {"m": m, **{c: g(freq="M", int_rt="MCBY", geo=c, time=m) for c in ("FR", "DE", "IT", "ES")}}
    if r["FR"] is not None: taux.append(r)

# 4. charge d'intérêts et fonctions de dépense
D41 = lire("gov_10a_main.json", {"na_item": "D41PAY", "sector": "S13"}, SRC)["FR"]
_pib = json.load(open(os.path.join(SRC, "pib_courant_fr.json"))); _inv = {i: t for t, i in _pib["dimension"]["time"]["category"]["index"].items()}
PIB = {int(_inv[int(k)]): v for k, v in _pib["value"].items()}
GD = lire("gov_10dd_edpt1.json", {"unit": "MIO_EUR"}, SRC)["FR"]
charge = [{"annee": y, "md": round(D41[y] / 1000, 1), "pc": round(100 * D41[y] / PIB[y], 2), "dette_md": round(GD[y] / 1000) if y in GD else None,
           "taux_apparent": round(100 * D41[y] / GD[y - 1], 2) if y - 1 in GD else None} for y in sorted(D41) if y in PIB]
F = {"GF09": "Éducation", "GF02": "Défense", "GF03": "Police, justice, pompiers", "GF05": "Environnement", "GF08": "Culture, sport, cultes", "GF06": "Logement et équipements collectifs"}
fon = {}
for code, lab in F.items():
    s = lire("gov_10a_exp.json", {"cofog99": code, "sector": "S13"}, SRC)["FR"]; y = max(s); fon[lab] = {"annee": y, "md": round(s[y] / 1000, 1)}

out = {"detention": detention, "pays": {"annee": an, "liste": pays[:25], "groupes": grp, "total_md_usd": round(tot / 1e9)}, "taux": taux, "charge": charge, "fonctions": fon}
json.dump(out, open(os.path.join(R, "data", "dette.json"), "w"), ensure_ascii=False, separators=(",", ":"))
L = detention[-1]
print("dette.json :", L["annee"], "non-résidents", L["part_etr"], "% | flux 3 ans", [(r["annee"], r["etr_f"], round(sum((r[k + "_f"] or 0) for k in SEC.values()), 1)) for r in detention[-3:]],
      "| pays", an, grp, "| taux", taux[-1], "| charge", charge[-1], fon)
