#!/usr/bin/env python3
"""Construit data/tableau_eco.json pour l'onglet « Tableau de bord de l'économie ».
- les grands flux d'argent entre secteurs en France (dernière année des comptes nationaux, en Md€) : Eurostat
  nasa_10_nf_tr (revenus et dépenses par secteur : salaires D1, impôts D5, cotisations D61, prestations D62,
  revenus de la propriété D4, investissement P51G), gov_10a_main (impôts sur la production D2, achats P2,
  subventions D3, intérêts D41), nama_10_gdp (consommation des ménages, exportations, importations) ;
  crédits nouveaux des banques (BCE, data/monnaie_credit.json) ;
- les marchés, en moyenne mensuelle : actions de la zone euro (indice Euro Stoxx, BCE), or en euros (FMI, cours en
  dollars converti au taux de change BCE), taux de l'État à 10 ans (data/dette.json), taux de dépôt de la BCE.
Usage (depuis la racine) : python3 scripts/build_tableau_eco.py
"""
import csv, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(HERE, ".."); SRC = os.path.join(R, "data", "sources")
sys.path.insert(0, HERE)
from build_environnement import lire  # noqa: E402

def cube(path, fixed):
    d = json.load(open(path)); dims, size = d["id"], d["size"]; idx = {k: d["dimension"][k]["category"]["index"] for k in dims}
    def g(**kw):
        kw = {**fixed, **kw}; pos = 0
        for k, n in zip(dims, size):
            if kw.get(k) not in idx[k]: return None
            pos = pos * n + idx[k][kw[k]]
        v = d["value"].get(str(pos)); return v / 1000 if v is not None else None
    return g, sorted(idx["time"])
rev, ans1 = cube(os.path.join(SRC, "nasa_revenus.json"), {"freq": "A", "unit": "CP_MEUR", "geo": "FR"})
nf, ans2 = cube(os.path.join(SRC, "nasa_10_nf_tr.json"), {"freq": "A", "unit": "CP_MEUR", "geo": "FR"})
gv, ans3 = cube(os.path.join(SRC, "gov_10a_main.json"), {"freq": "A", "unit": "MIO_EUR", "geo": "FR", "sector": "S13"})
nm, ans4 = cube(os.path.join(SRC, "nama_10_gdp.json"), {"freq": "A", "unit": "CP_MEUR", "geo": "FR"})
an = None
for y in reversed(ans1):
    if all(x is not None for x in (rev(direct="PAID", na_item="D1", sector="S11", time=y), nf(direct="PAID", na_item="P51G", sector="S14_S15", time=y), gv(na_item="D2REC", time=y), nm(na_item="P6", time=y))):
        an = y; break
y = an
ent = lambda item, direct: sum((rev(direct=direct, na_item=item, sector=s, time=y) or 0) for s in ("S11", "S12"))
F = {
    ("Entreprises", "Ménages", "Salaires (cotisations comprises)"): ent("D1", "PAID"),
    ("Administrations", "Ménages", "Salaires des agents publics"): rev(direct="PAID", na_item="D1", sector="S13", time=y),
    ("Administrations", "Ménages", "Retraites, allocations, prestations"): rev(direct="RECV", na_item="D62", sector="S14_S15", time=y),
    ("Entreprises", "Ménages", "Intérêts, dividendes, loyers de terrains"): rev(direct="RECV", na_item="D4", sector="S14_S15", time=y),
    ("Ménages", "Administrations", "Impôts sur le revenu et le patrimoine"): rev(direct="PAID", na_item="D5", sector="S14_S15", time=y),
    ("Ménages", "Administrations", "Cotisations sociales"): rev(direct="PAID", na_item="D61", sector="S14_S15", time=y),
    ("Ménages", "Entreprises", "Consommation"): nm(na_item="P31_S14_S15", time=y),
    ("Ménages", "Entreprises", "Achat et rénovation de logements"): nf(direct="PAID", na_item="P51G", sector="S14_S15", time=y),
    ("Entreprises", "Administrations", "Impôts sur la production et la consommation (TVA…)"): gv(na_item="D2REC", time=y),
    ("Entreprises", "Administrations", "Impôt sur les sociétés"): ent("D5", "PAID"),
    ("Administrations", "Entreprises", "Achats et investissements publics"): (gv(na_item="P2", time=y) or 0) + (gv(na_item="P51G", time=y) or 0),
    ("Administrations", "Entreprises", "Subventions"): gv(na_item="D3PAY", time=y),
    ("Administrations", "Prêteurs", "Intérêts de la dette publique"): gv(na_item="D41PAY", time=y),
    ("Étranger", "Entreprises", "Exportations"): nm(na_item="P6", time=y),
    ("Entreprises", "Étranger", "Importations"): nm(na_item="P7", time=y),
}
MC = json.load(open(os.path.join(R, "data", "monnaie_credit.json")))
nv = [r for r in MC["nouveaux"] if r["mois"] == 12 and r["annee"] <= int(y)]
nv = nv[-1] if nv else MC["nouveaux"][-1]
F[("Banques (crédits nouveaux)", "Ménages", "Crédits immobiliers et à la consommation")] = nv["habitat"] + nv["conso"] + nv["autres_menages"]
F[("Banques (crédits nouveaux)", "Entreprises", "Crédits aux entreprises")] = nv["entreprises"]
flux = [{"de": a, "vers": b, "quoi": q, "v": round(v)} for (a, b, q), v in F.items() if v]

def lire_csv(nom):
    return {r["TIME_PERIOD"]: float(r["OBS_VALUE"]) for r in csv.DictReader(open(os.path.join(SRC, "marches", nom))) if r.get("OBS_VALUE")}
stoxx = lire_csv("eurostoxx.csv"); usd = lire_csv("eurusd.csv")
g = json.load(open(os.path.join(SRC, "marches", "or_usd.json")))["data"]; st = g["structures"][0]; tv = [v["value"] for v in st["dimensions"]["observation"][0]["values"]]
orusd = {tv[int(i)].replace("-M", "-"): float(o[0]) for i, o in list(g["dataSets"][0]["series"].values())[0]["observations"].items() if o[0]}
DT = json.load(open(os.path.join(R, "data", "dette.json"))); oat = {r["m"]: r["FR"] for r in DT["taux"]}; bund = {r["m"]: r["DE"] for r in DT["taux"]}
MO = json.load(open(os.path.join(R, "data", "monnaie.json"))); dep = MO["taux_bce"]["depot"]
def depot(m):
    v = None
    for d, x in dep:
        if d[:7] <= m: v = x
    return v
mois = sorted(set(stoxx) & set(usd))
marches = [{"m": m, "actions": round(stoxx[m], 1), "or": round(orusd[m] / usd[m], 1) if m in orusd else None, "oat": oat.get(m), "bund": bund.get(m), "bce": depot(m)} for m in mois]
json.dump({"annee_flux": int(y), "credits_annee": nv["annee"], "flux": flux, "marches": marches}, open(os.path.join(R, "data", "tableau_eco.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("tableau_eco.json : flux", y, len(flux), "| marches", marches[0], marches[-1])
for f in flux: print(f)
