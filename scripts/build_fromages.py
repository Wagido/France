#!/usr/bin/env python3
"""Construit data/fromages.json : les fromages AOP (article « Le fromage », fromage.js).

Source : fiches produits de l'INAO (https://www.inao.gouv.fr/produit/...) : textes « Le produit »,
« Un produit, un territoire », « Un produit reconnu », « Le saviez-vous », et l'année de première
reconnaissance quand la fiche la donne.
Classification (lait, famille de pâte, département principal) : établie à la main d'après ces fiches ;
la position sur la carte est le centre du département principal (data/departements.geo.json), indicative.
Usage : python3 scripts/build_fromages.py
"""
import html, json, re, subprocess

# nom : [chemin de la fiche INAO, lait, famille, département principal]
F = {
 "Comté": [None, "vache", "cuite", "25"], "Beaufort": [None, "vache", "cuite", "73"],
 "Abondance": [None, "vache", "cuite", "74"], "Reblochon": [None, "vache", "nonCuite", "74"],
 "Tome des Bauges": [None, "vache", "nonCuite", "73"], "Morbier": [None, "vache", "nonCuite", "39"], "Mont d'Or": [None, "vache", "lavee", "25"],
 "Bleu de Gex": [None, "vache", "persillee", "01"], "Munster": [None, "vache", "lavee", "68"], "Langres": [None, "vache", "lavee", "52"],
 "Époisses": [None, "vache", "lavee", "21"], "Chaource": [None, "vache", "fleurie", "10"], "Brie de Meaux": [None, "vache", "fleurie", "77"],
 "Brie de Melun": [None, "vache", "fleurie", "77"], "Maroilles": [None, "vache", "lavee", "59"], "Camembert de Normandie": [None, "vache", "fleurie", "61"],
 "Pont-l'Évêque": [None, "vache", "lavee", "14"], "Livarot": [None, "vache", "lavee", "14"], "Neufchâtel": [None, "vache", "fleurie", "76"],
 "Saint-Nectaire": [None, "vache", "nonCuite", "63"], "Cantal": [None, "vache", "nonCuite", "15"], "Salers": [None, "vache", "nonCuite", "15"],
 "Laguiole": [None, "vache", "nonCuite", "12"], "Fourme d'Ambert": [None, "vache", "persillee", "63"], "Bleu d'Auvergne": [None, "vache", "persillee", "15"],
 "Bleu des Causses": [None, "vache", "persillee", "12"], "Roquefort": [None, "brebis", "persillee", "12"], "Ossau-Iraty": [None, "brebis", "nonCuite", "64"],
 "Brocciu": [None, "brebis", "frais", "2B"], "Sainte-Maure de Touraine": [None, "chèvre", "lactique", "37"], "Valençay": [None, "chèvre", "lactique", "36"],
 "Selles-sur-Cher": [None, "chèvre", "lactique", "41"], "Pouligny-Saint-Pierre": [None, "chèvre", "lactique", "36"], "Chabichou du Poitou": [None, "chèvre", "lactique", "79"],
 "Rocamadour": [None, "chèvre", "lactique", "46"], "Pélardon": [None, "chèvre", "lactique", "30"], "Picodon": [None, "chèvre", "lactique", "26"],
 "Banon": [None, "chèvre", "lactique", "04"], "Charolais": [None, "chèvre", "lactique", "71"], "Mâconnais": [None, "chèvre", "lactique", "71"],
 "Chevrotin": [None, "chèvre", "nonCuite", "74"], "Fourme de Montbrison": [None, "vache", "persillee", "42"], "Bleu du Vercors-Sassenage": [None, "vache", "persillee", "38"],
 "Brousse du Rove": [None, "chèvre", "frais", "13"]}

def get(url):
    return subprocess.run(["curl", "-sSL", "--max-time", "60", url], capture_output=True, text=True).stdout

def texte(h):
    h = re.sub(r"<script.*?</script>|<style.*?</style>", "", h, flags=re.S)
    return [l.strip() for l in html.unescape(re.sub(r"<[^>]+>", "\n", h)).split("\n") if len(l.strip()) > 2]

def chemin(nom):
    """Trouve la fiche INAO par la recherche du site."""
    import unicodedata, urllib.parse
    s = unicodedata.normalize("NFKD", nom).encode("ascii", "ignore").decode().lower().replace(" ", "-").replace("'", "")
    t = get("https://www.inao.gouv.fr/rechercher-un-produit?search_api_fulltext=" + urllib.parse.quote(nom))
    c = sorted({l for l in re.findall(r'href="(/produit/[^"]+)"', t) if l.split("/")[-1].startswith(s)})
    return c[0] if c else None

def section(L, a, b):
    try:
        i = L.index(a); j = L.index(b, i + 1); return " ".join(L[i + 1:j])
    except ValueError:
        return ""

out = []
for nom, (p, lait, fam, dep) in F.items():
    p = p or chemin(nom)
    L = texte(get("https://www.inao.gouv.fr" + p)) if p else []
    d = {"nom": nom, "url": "https://www.inao.gouv.fr" + p if p else None, "lait": lait, "famille": fam, "dep": dep,
         "produit": section(L, "Le produit", "Informations techniques"), "territoire": section(L, "Un produit, un territoire", "Fermer la carte"),
         "reconnu": section(L, "Un produit reconnu", "Le saviez-vous"), "saviez": section(L, "Le saviez-vous", "Informations techniques")}
    t = " ".join([d["reconnu"], d["saviez"], d["produit"], d["territoire"]])
    m = re.search(r"(?:appellation|AOC|AOP|reconnu[es]*|obtenue?|obtient)[^.]{0,80}?\b(19[0-9]\d|20[0-2]\d)\b", t, re.I)
    if not m:   # tournure inverse : « En 1972, ... obtient l'appellation d'origine »
        m = re.search(r"\b(19[0-9]\d|20[0-2]\d)\b[^.]{0,100}?(?:appellation d'origine|AOC|AOP)", t, re.I)
    d["annee"] = int(m.group(1)) if m else None
    out.append(d)
    print(nom, d["annee"], "ok" if d["produit"] else "SANS TEXTE")
json.dump({"source": "INAO, fiches produits des fromages AOP", "fromages": out}, open("data/fromages.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
