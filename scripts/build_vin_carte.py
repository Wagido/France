#!/usr/bin/env python3
"""Construit data/vin_carte.json pour la carte interactive des vignobles (article « Le vin », vin.js).

Sources :
- INAO, délimitation parcellaire des AOC viticoles (data.gouv.fr, shapefile Lambert 93) :
  https://www.data.gouv.fr/datasets/delimitation-parcellaire-des-aoc-viticoles-de-linao
- Natural Earth, fleuves au 1/10 000 000 (domaine public).

Chaque appellation est rattachée à une sous-région viticole (règles ci-dessous : délégation INAO,
département, nom). Les zones sont les unions des parcelles délimitées, simplifiées pour le web.
La Champagne n'a pas de délimitation parcellaire dans ce jeu : ses secteurs sont donnés en points.

Usage : python3 scripts/build_vin_carte.py <dossier contenant le .shp> <rivers.geojson>
(pip install geopandas pyogrio shapely)
"""
import json, re, sys, glob
import geopandas as gpd
from shapely.geometry import mapping
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from shapely.geometry import MultiPolygon, Polygon

SRC, RIV = sys.argv[1], sys.argv[2]
shp = glob.glob(SRC + "/*delim-parcellaire-aoc*.shp")[0]

# ---------------------------------------------------------------- sous-régions
# id : [nom, région, climat (classe de Jones), cépages principaux, géologie dominante (simplifiée), couleur de la géologie]
SZ = {
 "alsace":      ["Alsace", "Alsace", "frais", "riesling, gewurztraminer, pinot gris, sylvaner, pinot noir", "Mosaïque : granit, grès, calcaires, marnes", "mosaique"],
 "lorraine":    ["Lorraine (Toul, Moselle)", "Lorraine", "frais", "gamay, pinot noir, auxerrois", "Calcaires et marnes", "calcaire"],
 "chablis":     ["Chablis et Grand Auxerrois", "Bourgogne", "frais", "chardonnay ; pinot noir (Irancy), sauvignon (Saint-Bris)", "Calcaire marneux kimméridgien", "calcaire"],
 "cote-nuits":  ["Côte de Nuits", "Bourgogne", "frais", "pinot noir", "Calcaires et marnes jurassiques de coteau", "calcaire"],
 "cote-beaune": ["Côte de Beaune", "Bourgogne", "frais", "pinot noir, chardonnay", "Calcaires et marnes jurassiques de coteau", "calcaire"],
 "chalonnais":  ["Côte chalonnaise", "Bourgogne", "inter", "pinot noir, chardonnay, aligoté", "Calcaires et marnes", "calcaire"],
 "maconnais":   ["Mâconnais", "Bourgogne", "inter", "chardonnay", "Calcaires et marnes", "calcaire"],
 "bourgogne":   ["Bourgogne (appellations régionales)", "Bourgogne", "frais", "pinot noir, chardonnay, aligoté, gamay", "Calcaires et marnes", "calcaire"],
 "beaujolais":  ["Beaujolais et Lyonnais", "Beaujolais", "inter", "gamay", "Granite et schistes au nord, argilo-calcaire au sud", "granite"],
 "jura":        ["Jura", "Jura", "frais", "savagnin, chardonnay, poulsard, trousseau, pinot noir", "Marnes et argiles du Lias et du Trias", "marne"],
 "savoie":      ["Savoie et Bugey", "Savoie", "frais", "jacquère, altesse, mondeuse, gamay", "Éboulis calcaires et moraines glaciaires", "calcaire"],
 "nantais":     ["Pays nantais", "Loire", "frais", "melon de Bourgogne, folle blanche", "Gneiss, schistes, granite (massif armoricain)", "schiste"],
 "anjou":       ["Anjou et Saumur", "Loire", "inter", "chenin, cabernet franc, grolleau", "Schistes (Anjou noir), tuffeau (Saumurois)", "schiste"],
 "touraine":    ["Touraine", "Loire", "inter", "cabernet franc, chenin, sauvignon, côt, gamay", "Tuffeau, argiles à silex, graviers", "tuffeau"],
 "centre-loire": ["Centre-Loire (Sancerre, Pouilly)", "Loire", "frais", "sauvignon, pinot noir", "Calcaires kimméridgiens, silex", "calcaire"],
 "loire-amont": ["Loire amont (Auvergne, Roannais, Forez)", "Loire", "frais", "gamay, pinot noir", "Granite et roches volcaniques", "granite"],
 "rive-gauche": ["Bordeaux rive gauche (Médoc, Graves, Sauternais)", "Bordeaux", "inter", "cabernet sauvignon, merlot ; sémillon, sauvignon en blanc", "Graves : galets et graviers", "graves"],
 "rive-droite": ["Bordeaux rive droite (Libournais, Bourg, Blaye)", "Bordeaux", "inter", "merlot, cabernet franc", "Argiles et calcaires", "argile"],
 "bordeaux":    ["Bordeaux (régionales, Entre-deux-Mers)", "Bordeaux", "inter", "merlot, cabernet sauvignon, sauvignon, sémillon", "Argilo-calcaires, boulbènes, graves", "argile"],
 "bergerac":    ["Bergeracois, Duras, Marmandais", "Sud-Ouest", "inter", "merlot, cabernet, sémillon, sauvignon", "Argilo-calcaires, molasses", "argile"],
 "cahors":      ["Cahors et Quercy", "Sud-Ouest", "chaud", "malbec (côt)", "Calcaires des causses, terrasses du Lot", "calcaire"],
 "toulousain":  ["Gaillac, Fronton, Aveyron", "Sud-Ouest", "chaud", "duras, braucol, négrette, mansois, mauzac", "Terrasses de graves, calcaires, schistes", "graves"],
 "pyrenees":    ["Piémont pyrénéen (Madiran, Jurançon)", "Sud-Ouest", "chaud", "tannat, petit et gros manseng", "Argiles à galets, poudingues, flysch", "argile"],
 "rhone-nord":  ["Rhône septentrional", "Rhône", "chaud", "syrah ; viognier, marsanne, roussanne", "Granite et schistes en terrasses", "granite"],
 "rhone-sud":   ["Rhône méridional", "Rhône", "tchaud", "grenache, syrah, mourvèdre, cinsault", "Galets roulés, sables, calcaires, argiles", "galets"],
 "diois":       ["Diois", "Rhône", "inter", "clairette, muscat", "Calcaires marneux", "marne"],
 "rhone":       ["Côtes du Rhône (régionale)", "Rhône", "tchaud", "grenache, syrah, mourvèdre", "Galets, calcaires, argiles", "galets"],
 "languedoc":   ["Languedoc", "Languedoc-Roussillon", "tchaud", "grenache, syrah, carignan, mourvèdre, cinsault ; picpoul, muscat", "Calcaires, schistes, galets", "calcaire"],
 "limoux":      ["Limoux", "Languedoc-Roussillon", "chaud", "mauzac, chardonnay, chenin, pinot noir", "Argilo-calcaires et grès", "argile"],
 "roussillon":  ["Roussillon", "Languedoc-Roussillon", "tchaud", "grenache, carignan, syrah, muscat", "Schistes, arènes granitiques, terrasses", "schiste"],
 "provence":    ["Provence", "Provence", "chaud", "grenache, cinsault, mourvèdre, syrah, rolle", "Calcaires au nord, schistes et cristallin vers la côte", "calcaire"],
 "corse":       ["Corse", "Corse", "chaud", "nielluccio, sciaccarellu, vermentinu", "Granite à l'ouest, schistes au nord-est", "granite"],
}
NUITS = "Fixin Gevrey Chambertin Chambolle Musigny Morey Vougeot Vosne Echezeaux Romanée Richebourg Tâche Grande Rue Clos de Tart Lambrays Clos de la Roche Clos Saint-Denis Bonnes-Mares Nuits Marsannay Côte de Nuits Griotte Latricières Mazis Mazoyères Ruchottes Charmes-Chambertin Chapelle-Chambertin".split(" ")
BEAUNE = "Aloxe Corton Charlemagne Ladoix Pernand Savigny Chorey Beaune Pommard Volnay Monthélie Auxey Meursault Blagny Puligny Chassagne Montrachet Saint-Aubin Saint-Romain Santenay Maranges Côte de Beaune".split(" ")
CHALON = ["Mercurey", "Givry", "Rully", "Montagny", "Bouzeron"]
MACON = ["Mâcon", "Pouilly-Fuissé", "Pouilly-Loché", "Pouilly-Vinzelles", "Saint-Véran", "Viré-Clessé"]
BEAUJ = ["Beaujolais", "Brouilly", "Côte de Brouilly", "Chénas", "Chiroubles", "Fleurie", "Juliénas", "Morgon", "Moulin-à-Vent", "Régnié", "Saint-Amour", "Coteaux du Lyonnais"]
RNORD = ["Côte Rôtie", "Condrieu", "Château-Grillet", "Saint-Joseph", "Hermitage", "Crozes-Hermitage", "Cornas", "Saint-Péray"]
DIOIS = ["Clairette de Die", "Crémant de Die", "Coteaux de Die", "Châtillon-en-Diois"]
RG = ["Médoc", "Haut-Médoc", "Margaux", "Pauillac", "Saint-Julien", "Saint-Estèphe", "Listrac", "Moulis", "Graves", "Pessac", "Sauternes", "Barsac", "Cérons"]
RD = ["Saint-Emilion", "Pomerol", "Lalande", "Fronsac", "Canon Fronsac", "Montagne-Saint", "Lussac", "Puisseguin", "Saint-Georges", "Côtes de Bourg"]
GENERIQUES = ["Bourgogne", "Bourgogne Passe-tout-grains", "Bourgogne aligoté", "Bourgogne mousseux", "Crémant de Bourgogne", "Coteaux Bourguignons ou Bourgogne grand ordinaire ou Bourgogne ordinaire"]

def has(app, words): return any(w in app for w in words)

def sous_region(app, dt, deps):
    d = set(deps)
    if app in GENERIQUES: return "bourgogne"
    if dt == "Colmar": return "alsace"
    if app in ("Côtes de Toul", "Moselle"): return "lorraine"
    if dt == "Dijon":
        if d & {"39"}: return "jura"
        if d <= {"89"} or has(app, ["Chablis", "Irancy", "Saint-Bris", "Vézelay"]): return "chablis"
        if has(app, NUITS): return "cote-nuits"
        if has(app, BEAUNE): return "cote-beaune"
        if has(app, CHALON): return "chalonnais"
        return "bourgogne"
    if dt == "Mâcon":
        if d & {"73", "74", "01", "38"}: return "savoie"
        if app in BEAUJ: return "beaujolais"
        if has(app, CHALON): return "chalonnais"
        if has(app, MACON): return "maconnais"
        return "maconnais"
    if dt == "Angers": return "nantais" if (has(app, ["Muscadet", "Gros Plant", "Coteaux d'Ancenis", "Fiefs Vendéens"])) else "anjou"
    if dt == "Tours":
        if d & {"18", "58", "45", "36"} and not has(app, ["Valençay", "Touraine"]): return "centre-loire"
        if d & {"63", "42", "03"}: return "loire-amont"
        return "touraine"
    if dt == "Bordeaux":
        if d & {"24", "47"}: return "bergerac"
        if has(app, RG): return "rive-gauche"
        if has(app, RD): return "rive-droite"
        return "bordeaux"
    if dt == "Gaillac": return "cahors" if has(app, ["Cahors", "Quercy"]) else "toulousain"
    if dt == "Pau": return "pyrenees"
    if dt in ("Valence", "Avignon"):
        if app in ("Côtes du Rhône", "Côtes du Rhône Villages"): return "rhone"
        if has(app, RNORD) or (d & {"42", "69"} and dt == "Valence"): return "rhone-nord"
        if has(app, DIOIS): return "diois"
        return "rhone-sud"
    if dt in ("Narbonne", "Montpellier"):
        if has(app, ["Limoux", "Malepère"]): return "limoux"
        if d <= {"66"}: return "roussillon"
        return "languedoc"
    if dt == "La Valette du Var": return "provence"
    if dt == "Corse": return "corse"
    return None

# ---------------------------------------------------------------- lecture et agrégation
df = gpd.read_file(shp, engine="pyogrio")
df = df[(df.type_prod == "Vins") & (df.type_denom == "appellation")].copy()
df["dep"] = df.insee.fillna(df.insee2011).fillna("??").astype(str).str[:2]
df["geometry"] = df.geometry.make_valid().simplify(60).make_valid()   # mètres, Lambert 93 : enlève le détail parcellaire
df = df[~df.geometry.is_empty]
deps = df.groupby("app").dep.agg(lambda s: sorted(set(s)))
dts = df.groupby("app").dt.agg(lambda s: s.mode().iloc[0])
apps = df.dissolve(by="app")[["geometry"]]
apps["sz"] = [sous_region(a, dts[a], deps[a]) for a in apps.index]
manque = [a for a in apps.index if apps.sz[a] is None]
if manque: print("non classées :", manque)
apps = apps[apps.sz.notna()]
apps["ha"] = apps.geometry.area / 1e4

# zones par sous-région (union), simplifiées puis passées en longitude/latitude
TOL = 250
zones = apps.dissolve(by="sz")[["geometry"]]
zones["geometry"] = zones.geometry.buffer(120).buffer(-120).simplify(TOL).make_valid()
zones = zones.to_crs(4326)

def arrondi(g, n=3):
    m = mapping(g)
    def r(c):
        return [round(c[0], n), round(c[1], n)] if isinstance(c[0], float) else [r(x) for x in c]
    m["coordinates"] = r(m["coordinates"])
    return m

def sens_d3(g):
    # d3-geo (géométrie sphérique) veut l'anneau extérieur dans le sens horaire, sinon le polygone couvre tout le globe
    polys = [p for p in (g.geoms if hasattr(g, "geoms") else [g]) if isinstance(p, Polygon) and not p.is_empty]
    return MultiPolygon([orient(p, sign=-1.0) for p in polys])

out_z = []
for sz, row in zones.iterrows():
    row = row.copy(); row.geometry = sens_d3(row.geometry)
    out_z.append({"type": "Feature", "properties": {"id": sz}, "geometry": arrondi(row.geometry)})

pts = apps.copy()
pts["geometry"] = pts.geometry.representative_point()
pts = pts.to_crs(4326)
out_a = sorted([{"n": a, "sz": r.sz, "ha": int(round(r.ha)), "x": round(r.geometry.x, 3), "y": round(r.geometry.y, 3)} for a, r in pts.iterrows()], key=lambda d: -d["ha"])

# ---------------------------------------------------------------- fleuves (Natural Earth)
GARDER = {"Loire", "Seine", "Rhône", "Rhne", "Garonne", "Dordogne", "Rhin", "Rhein", "Marne", "Mosel", "Sane", "Yonne", "Tarn", "Vienne", "Durance", "Doubs"}
NOMS = {"Rhne": "Rhône", "Rhein": "Rhin", "Mosel": "Moselle", "Sane": "Saône"}
riv = json.load(open(RIV))
out_r = []
for f in riv["features"]:
    n = f["properties"].get("name")
    if n not in GARDER: continue
    g = f["geometry"]; lines = g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]
    keep = [[[round(x, 3), round(y, 3)] for x, y in l] for l in lines if any(-5 < x < 9.7 and 41.3 < y < 51.2 for x, y in l)]
    if keep: out_r.append({"n": NOMS.get(n, n), "l": keep})

# ---------------------------------------------------------------- Champagne : secteurs (pas de délimitation parcellaire publiée dans ce jeu)
CHAMP = [["Montagne de Reims", 4.03, 49.15], ["Vallée de la Marne", 3.75, 49.07], ["Côte des Blancs", 4.00, 48.95], ["Côte de Sézanne", 3.72, 48.72], ["Côte des Bar", 4.45, 48.12]]

meta = {k: {"nom": v[0], "region": v[1], "climat": v[2], "cepages": v[3], "geol": v[4], "geo": v[5]} for k, v in SZ.items()}
meta["champagne"] = {"nom": "Champagne", "region": "Champagne", "climat": "frais", "cepages": "chardonnay, pinot noir, meunier", "geol": "Craie", "geo": "craie"}
res = {"source": "INAO, délimitation parcellaire des AOC viticoles (data.gouv.fr, " + shp.split("/")[-1][:10] + ") ; Natural Earth",
       "sousRegions": meta, "zones": out_z, "appellations": out_a, "fleuves": out_r, "champagne": CHAMP}
s = json.dumps(res, ensure_ascii=False, separators=(",", ":"))
open("data/vin_carte.json", "w", encoding="utf-8").write(s)
print(f"{len(out_z)} zones, {len(out_a)} appellations, {len(out_r)} fleuves, {len(s)/1e6:.2f} Mo")
