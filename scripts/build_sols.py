#!/usr/bin/env python3
"""Construit data/sols_carte.json : carte simplifiée des sols dominants de France métropolitaine.

Source : INRAE (GIS Sol), « Les sols dominants de France métropolitaine – carte harmonisée »,
diffusée par la Géoplateforme de l'IGN (service WFS, couche INRAE_CARTE-SOLS:sols_dominants_france_metropolitaine).
https://data.geopf.fr/wfs/ows

Le jeu complet pèse plus de 2 Go en GeoJSON : il n'est pas conservé dans data/sources. Le script le
télécharge page par page, simplifie chaque page (tolérance 400 m, en Lambert 93), regroupe les
types de sols du Référentiel pédologique en familles lisibles, puis fusionne par famille.

Le résultat est une image (data/sols_carte.png, projection Web Mercator, environ 1 km par pixel, une couleur
par famille) et ses métadonnées (data/sols_carte.json) : un fichier vectoriel aurait pesé plus de 5 Mo.

Usage : python3 scripts/build_sols.py <dossier de travail>          (télécharge, puis construit l'image)
        python3 scripts/build_sols.py <dossier de travail> --image  (reconstruit l'image depuis <dossier>/sols_familles.geojson)
(pip install geopandas pyogrio shapely pillow)
"""
import json, os, sys, subprocess, collections
import geopandas as gpd
from shapely.geometry import mapping
from shapely.geometry.polygon import orient

TMP = sys.argv[1]
IMAGE_SEULE = "--image" in sys.argv
os.makedirs(TMP, exist_ok=True)
WFS = ("https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature"
       "&TYPENAMES=INRAE_CARTE-SOLS:sols_dominants_france_metropolitaine&COUNT={n}&STARTINDEX={i}"
       "&OUTPUTFORMAT=application/json&SORTBY=id_poly&SRSNAME=EPSG:2154")
PAGE, TOL = 5000, 400

# familles : [nom affiché, ce que c'est, couleur]
FAM = {
  "brun":     ["Sols bruns", "Le sol « moyen » des climats tempérés : une terre brune, ni lessivée ni engorgée. Acide sur granite et schistes (Bretagne, Massif central), neutre ailleurs.", "#a16207"],
  "limon":    ["Sols lessivés des limons", "Sur les limons apportés par le vent pendant les glaciations : profonds, sans cailloux, les meilleures terres à blé.", "#eab308"],
  "calcaire": ["Sols calcaires", "Sur calcaire, craie ou marne : riches en calcium, souvent minces et caillouteux, bien drainés. Vignes, céréales, causses.", "#7dd3fc"],
  "acide":    ["Sols acides du socle", "Sur granite, gneiss, schistes ou grès : pauvres en calcium, acides. Prairies, landes, forêts.", "#c2410c"],
  "sable":    ["Sables acides (podzols)", "Sur sables : l'eau traverse et lave le sol de ses éléments nutritifs. Les Landes, la Sologne.", "#c026d3"],
  "humide":   ["Sols engorgés d'eau ou argileux", "L'eau stagne une partie de l'année : sols gris tachés de rouille. Bocage, prairies humides.", "#64748b"],
  "alluvion": ["Sols d'alluvions", "Dans les vallées, sur les dépôts des rivières : profonds et fertiles, souvent inondables.", "#14b8a6"],
  "rouge":    ["Sols rouges méditerranéens", "Colorés par le fer sous un climat à été sec : terres rouges du Midi.", "#dc2626"],
  "volcan":   ["Sols volcaniques", "Sur les cendres et les laves du Massif central : sols noirs, très riches en matière organique.", "#1f2937"],
  "mince":    ["Sols minces de montagne", "Quelques centimètres de terre sur la roche : hautes montagnes, versants raides.", "#d6d3d1"],
  "tourbe":   ["Tourbières", "Accumulation de végétaux mal décomposés, gorgés d'eau.", "#365314"],
}
TYPE = {
  "BRUNISOL": "brun", "CALCOSOL": "calcaire", "CALCISOL": "calcaire", "RENDOSOL": "calcaire", "RENDISOL": "calcaire", "DOLOMITOSOL": "calcaire",
  "LUVISOL": "limon", "NEOLUVISOL": "limon",
  "ALOCRISOL": "acide", "RANKOSOL": "acide", "VERACRISOL": "acide", "ORGANOSOL": "mince", "LITHOSOL": "mince", "REGOSOL": "mince", "PEYROSOL": "mince",
  "PODZOSOL": "sable", "ARENOSOL": "sable",
  "REDOXISOL": "humide", "REDUCTISOL": "humide", "PLANOSOL": "humide", "PELOSOL": "humide", "VERTISOL": "humide", "SALISOL": "humide", "SODISOL": "humide",
  "FLUVIOSOL": "alluvion", "COLLUVIOSOL": "alluvion", "THALASSOSOL": "alluvion", "ANTHROPOSOL": "alluvion",
  "SODISALISOL": "humide", "FERSIALSOL": "rouge", "ANDOSOL": "volcan", "VITROSOL": "volcan", "HISTOSOL": "tourbe",
}

def famille(nom):
    t = (nom or "").split("-")[0].strip().upper()
    return TYPE.get(t)

parts, inconnus, surf = [], collections.Counter(), collections.Counter()
i = 0
while not IMAGE_SEULE:
    f = f"{TMP}/p{i // PAGE}.json"
    if not os.path.exists(f):
        subprocess.run(["curl", "-s", "-m", "600", "--retry", "4", "-o", f, WFS.format(n=PAGE, i=i)], check=True)
    g = gpd.read_file(f)
    os.remove(f)
    if g.empty: break
    nb = len(g)
    g = g.set_crs(2154, allow_override=True)
    g["fam"] = g["nom_sol_dominant"].map(famille)
    for n in g.loc[g["fam"].isna(), "nom_sol_dominant"]: inconnus[n] += 1
    g = g.dropna(subset=["fam"])
    for k, a in g.groupby("fam").geometry.apply(lambda s: s.area.sum()).items(): surf[k] += a
    g["geometry"] = g.geometry.buffer(0).simplify(TOL / 4)
    parts.append(g[["fam", "geometry"]].dissolve("fam").reset_index())
    print(f"page {i // PAGE} : {len(g)} polygones", flush=True)
    i += PAGE
    if nb < PAGE: break

if inconnus: print("types non classés :", inconnus.most_common())
import math
import pandas as pd
from PIL import Image, ImageDraw

INTER = f"{TMP}/sols_familles.geojson"
if not IMAGE_SEULE:
    tout = gpd.GeoDataFrame(pd.concat(parts), crs=2154).dissolve("fam").reset_index()
    tout.to_crs(4326).to_file(INTER, driver="GeoJSON")
    json.dump({k: v for k, v in surf.items()}, open(f"{TMP}/sols_surfaces.json", "w"))
tout = gpd.read_file(INTER).to_crs(3857)
surf = json.load(open(f"{TMP}/sols_surfaces.json"))

# grille Web Mercator : environ 1 km au sol à 46° N (1 400 m en unités Mercator)
PAS = 1400
x0, y0, x1, y1 = tout.total_bounds
x0, y1 = math.floor(x0 / PAS) * PAS, math.ceil(y1 / PAS) * PAS
nx, ny = math.ceil((x1 - x0) / PAS), math.ceil((y1 - y0) / PAS) + 1
cles = [k for k in FAM if k in set(tout.fam)]
img = Image.new("P", (nx, ny), 0)
pal = [255, 255, 255]
for k in cles: h = FAM[k][2]; pal += [int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)]
img.putpalette(pal + [0] * (768 - len(pal)))
px = lambda c: [((x - x0) / PAS, (y1 - y) / PAS) for x, y in c]
for n, k in enumerate(cles, 1):
    masque = Image.new("1", (nx, ny), 0); d = ImageDraw.Draw(masque)
    geom = tout.loc[tout.fam == k].geometry.iloc[0]
    for p in getattr(geom, "geoms", [geom]):
        d.polygon(px(p.exterior.coords), fill=1)
        for t in p.interiors: d.polygon(px(t.coords), fill=0)
    img.paste(n, mask=masque)
img.save("data/sols_carte.png", optimize=True)
R = 6378137.0
lon = lambda x: math.degrees(x / R)
lat = lambda y: math.degrees(2 * math.atan(math.exp(y / R)) - math.pi / 2)
total = sum(surf.values())
out = {
  "source": "INRAE (GIS Sol), Les sols dominants de France métropolitaine – carte harmonisée au 1/1 000 000, via la Géoplateforme IGN. Regroupement en familles, simplification et passage en image d'environ 1 km : calculs du site.",
  "image": "data/sols_carte.png", "projection": "EPSG:3857", "pas_m": PAS,
  "bornes_3857": [x0, y1 - ny * PAS, x0 + nx * PAS, y1],
  "bornes_latlon": [[lat(y1 - ny * PAS), lon(x0)], [lat(y1), lon(x0 + nx * PAS)]],
  "taille": [nx, ny],
  "index": cles,                                     # indice de couleur dans l'image (1 = premier élément)
  "familles": {k: {"nom": FAM[k][0], "texte": FAM[k][1], "couleur": FAM[k][2], "part": round(100 * surf.get(k, 0) / total, 1)} for k in cles},
  "type_vers_famille": TYPE,
}
json.dump(out, open("data/sols_carte.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("image", nx, "x", ny, os.path.getsize("data/sols_carte.png") // 1024, "Ko ;", {k: out["familles"][k]["part"] for k in cles})
