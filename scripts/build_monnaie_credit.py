#!/usr/bin/env python3
"""Construit data/monnaie_credit.json pour l'article Monnaie (parties 2.1, 2.5 et 2.6).
Sources : BCE (Statistical Data Warehouse)
- crédits des banques françaises par destination (encours, fin de mois) : BSI, ménages pour l'habitat (A22),
  la consommation (A21), autres (A23), sociétés non financières (2240), administrations publiques (2100) ;
- bilan des banques (total de l'actif T00, fonds propres « capital et réserves » L60), France et zone euro ;
- monnaie de banque centrale de la zone euro : billets en circulation (ILM L010000), réserves des banques
  (comptes courants L020100 + facilité de dépôt L020200), moyennes annuelles des données hebdomadaires ;
- masses monétaires M1, M2, M3 de la zone euro (déjà téléchargées : monnaie/ecb_agregats.csv).
Usage (depuis la racine) : python3 scripts/build_monnaie_credit.py
"""
import csv, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); S = os.path.join(R, "data", "sources", "monnaie")

def lire(nom):
    out = {}
    for r in csv.DictReader(open(os.path.join(S, nom))):
        if r.get("OBS_VALUE"): out.setdefault(r["KEY"], {})[r["TIME_PERIOD"]] = float(r["OBS_VALUE"])
    return out

def fin_annee(serie):   # valeur de décembre (ou dernier mois connu de l'année en cours)
    par = {}
    for t, v in sorted(serie.items()): par[int(t[:4])] = v
    return par

M = lire("credits_menages_fr.csv"); A = lire("credits_autres_fr.csv")
k = lambda code, sect: f"BSI.M.FR.N.A.{code}.A.1.U2.{sect}.Z01.E"
H, C, O = fin_annee(M[k("A22", "2250")]), fin_annee(M[k("A21", "2250")]), fin_annee(M[k("A23", "2250")])
E, G = fin_annee(A[k("A20", "2240")]), fin_annee(A[k("A20", "2100")])
credits = [{"annee": y, "habitat": round(H[y] / 1000), "conso": round(C[y] / 1000), "autres_menages": round(O[y] / 1000),
            "entreprises": round(E[y] / 1000), "etat": round(G[y] / 1000)} for y in sorted(H) if y in E and y in G and y in C and y in O]
dernier_mois = max(M[k("A22", "2250")])

def bilan(nom, pays):
    b = lire(nom); T = fin_annee(b[f"BSI.M.{pays}.N.A.T00.A.1.Z5.0000.Z01.E"]); K = fin_annee(b[f"BSI.M.{pays}.N.A.L60.X.1.Z5.0000.Z01.E"])
    return [{"annee": y, "actif": round(T[y] / 1000), "fonds_propres": round(K[y] / 1000)} for y in sorted(T) if y in K]
banques = {"FR": bilan("banques_fr.csv", "FR"), "ZE": bilan("banques_ze.csv", "U2")}

def moy_annuelle(serie):
    s = {}
    for t, v in serie.items(): s.setdefault(int(t[:4]), []).append(v)
    return {y: sum(v) / len(v) for y, v in s.items()}
Rv = lire("reserves_ze.csv"); Bl = lire("billets_ze.csv")
cc = moy_annuelle(Rv["ILM.W.U2.C.L020100.U2.EUR"]); fd = moy_annuelle(Rv["ILM.W.U2.C.L020200.U2.EUR"]); bi = moy_annuelle(Bl["ILM.W.U2.C.L010000.Z5.EUR"])
AG = lire("ecb_agregats.csv")
def ag(code): return moy_annuelle({t: v for t, v in AG[f"BSI.M.U2.Y.V.{code}.X.1.U2.2300.Z01.E"].items()})
m1, m2, m3 = ag("M10"), ag("M20"), ag("M30")
base = [{"annee": y, "billets": round(bi[y] / 1000), "reserves": round((cc[y] + fd.get(y, 0)) / 1000), "m1": round(m1[y] / 1000), "m2": round(m2[y] / 1000), "m3": round(m3[y] / 1000)}
        for y in sorted(bi) if y >= 1999 and y in cc and y in m3]
# crédits nouveaux de l'année (somme des montants mensuels accordés), depuis 2010 (série complète pour les entreprises)
N = lire("credits_nouveaux_menages_fr.csv"); NE = lire("credits_nouveaux_entreprises_fr.csv")
def somme_an(series):
    s = {}
    for ser in series:
        for t, v in ser.items(): s.setdefault(int(t[:4]), {})[t] = s.get(int(t[:4]), {}).get(t, 0) + v
    return {y: (sum(m.values()), len(m)) for y, m in s.items()}
nh = somme_an([N["MIR.M.FR.B.A2C.A.B.A.2250.EUR.N"]]); nc = somme_an([N["MIR.M.FR.B.A2B.A.B.A.2250.EUR.N"]]); no = somme_an([N["MIR.M.FR.B.A2D.A.B.A.2250.EUR.N"]])
ne = somme_an([NE[f"MIR.M.FR.B.A2A.A.B.{i}.2240.EUR.N"] for i in range(4)])
nouveaux = [{"annee": y, "mois": ne[y][1], "habitat": round(nh[y][0] / 1000), "conso": round(nc[y][0] / 1000), "autres_menages": round(no.get(y, (0, 0))[0] / 1000), "entreprises": round(ne[y][0] / 1000)}
            for y in sorted(ne) if y >= 2010 and y in nh and y in nc]
# crédits aux entreprises selon leur durée initiale (encours, fin d'année) : moins d'un an (F), 1 à 5 ans (I), plus de 5 ans (J)
DU = lire("credits_entreprises_duree_fr.csv"); kd = lambda m: fin_annee(DU[f"BSI.M.FR.N.A.A20.{m}.1.U2.2240.Z01.E"])
d1, d5, d9 = kd("F"), kd("I"), kd("J")
duree_ent = [{"annee": y, "moins_1an": round(d1[y] / 1000), "de_1_a_5ans": round(d5[y] / 1000), "plus_5ans": round(d9[y] / 1000)} for y in sorted(d1) if y in d5 and y in d9]
json.dump({"nouveaux": nouveaux, "duree_entreprises": duree_ent, "credits": credits, "credits_mois": dernier_mois, "banques": banques, "base": base}, open(os.path.join(R, "data", "monnaie_credit.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("nouveaux", nouveaux[-2:]); print("monnaie_credit.json :", credits[-1], dernier_mois, "| banques FR", banques["FR"][-1], "ZE", banques["ZE"][-1], "| base", base[-1], base[0])
