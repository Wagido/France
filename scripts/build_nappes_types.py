#!/usr/bin/env python3
"""Construit data/nappes_types.json : les piézomètres actifs de France métropolitaine, classés par type de nappe.

Source : Hub'Eau (BRGM, OFB), API « niveaux des nappes », liste des stations mesurées depuis le 1er janvier 2023,
avec la masse d'eau souterraine de chaque station (état des lieux DCE).
Le type d'aquifère (alluvions, craie, calcaires, sables et grès, socle, volcans, autres) et le caractère libre ou captif
sont déduits du nom officiel de la masse d'eau, qui décrit la roche réservoir : c'est un classement du site, pas une donnée du BRGM.

Usage : python3 scripts/build_nappes_types.py     (lit data/sources/eau/stations_piezo_*.json, téléchargés par scripts/fetch.sh)
"""
import json, re, collections

TYPES = [  # clé, nom, couleur, texte
  ("alluvions", "Alluvions", "#0891b2", "Sables et graviers déposés par les rivières : nappe peu profonde, très perméable, en lien direct avec le cours d'eau."),
  ("craie", "Craie", "#65a30d", "Roche poreuse et fissurée : un immense réservoir à vidange lente (des années)."),
  ("calcaires", "Calcaires (souvent karstiques)", "#2563eb", "L'eau circule dans les fissures et les conduits dissous : débits forts, réponse rapide, eau vulnérable."),
  ("sables", "Sables, grès et graviers anciens", "#c026d3", "Roches sédimentaires poreuses, souvent en couches empilées, parfois profondes et captives."),
  ("socle", "Socle et montagnes plissées", "#dc2626", "Granite, schistes, gneiss : de l'eau seulement dans la couche altérée et les fractures. Petites nappes, vite vidées."),
  ("volcans", "Volcans", "#111827", "Laves et scories fissurées : nappes de bonne qualité, très recherchées pour l'eau minérale."),
  ("autres", "Formations variées", "#9ca3af", "Marnes, argiles et terrains mélangés : peu d'eau, ou des nappes locales."),
]
REGLES = [  # le premier mot de roche qui apparaît dans le nom l'emporte (« Craie et Tertiaire… » -> craie)
  ("alluvions", r"alluvi|nappe d.alsace|cailloutis|fluvio|terrasse|couloirs de l.est lyonnais|glaciaire"),
  ("craie", r"craie"),
  ("calcaires", r"calcai|lutétien|dolomi|karst|causse|dogger|bathonien|muschelkalk|urgonien|tithonien|champigny|lias"),
  ("sables", r"sable|grès|grés|gres|gravier|molasse|falun|albien|éocène|eocène|tertiaire|plioc|mioc|landénien|conglom|arkose"),
  ("socle", r"socle|bassin versant|bassins versants|plissé|plissée|plissés|métamorph|^ile |^île |isthme|flysch"),
]
def type_de(n):
    s = n.lower()
    if re.search(r"volcan", s): return "volcans"
    if re.search(r"formations variées|formations sédimentaires variées|domaine marneux", s): return "autres"
    if "champigny" in s: return "calcaires"          # calcaires de Champigny, malgré « Tertiaire » en tête
    pos = [(m.start(), k) for k, r in REGLES for m in [re.search(r, s)] if m]
    return min(pos)[1] if pos else "autres"

def propre(n):
    n = n.replace("’", "'").replace("\ufffd", "").strip()
    n = re.sub(r"(\w)\?(\w)", r"\1'\2", n)
    return re.sub(r",\s*\?\)", ")", n).replace("  ", " ")

import glob
G = sorted(glob.glob("data/sources/eau/stations_piezo_*.json"))
A = [f for g in G for f in json.load(open(g))["data"]] if G else json.load(open("data/sources/eau/stations_piezo.json"))
mes, out, compte = [], [], collections.Counter()
for f in A:
    if not f["noms_masse_eau_edl"] or str(f["code_departement"]).startswith("97") or f["x"] is None: continue
    n = propre(f["noms_masse_eau_edl"][0])
    if n not in mes: mes.append(n)
    t = type_de(n); compte[t] += 1
    captif = 1 if re.search(r"captif|sous couverture|profond", n.lower()) and not re.search(r"libre", n.lower()) else 0
    out.append([round(f["x"], 4), round(f["y"], 4), [k for k, *_ in TYPES].index(t), captif, mes.index(n), f["nom_commune"] or ""])
res = {
  "source": "Hub'Eau (BRGM, OFB), API niveaux des nappes : stations piézométriques mesurées depuis 2023 et leur masse d'eau souterraine. Type de nappe déduit du nom de la masse d'eau : classement du site.",
  "types": [{"cle": k, "nom": n, "couleur": c, "texte": t, "n": compte[k]} for k, n, c, t in TYPES],
  "masses": mes,
  "stations": out,   # [lon, lat, indice du type, captive (1) ou libre (0), indice de la masse d'eau, commune]
}
json.dump(res, open("data/nappes_types.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "stations,", len(mes), "masses d'eau :", dict(compte))
