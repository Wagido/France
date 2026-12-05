#!/usr/bin/env python3
"""Construit data/agro_villes.json : climat mois par mois de dix petites régions agricoles, pour les calculateurs
de l'article Agriculture (rayonnement -> rendement potentiel ; besoin en eau du maïs).

Source : NASA POWER, climatologie 2001-2020 par point (communauté AG) :
rayonnement global au sol, températures, humidité, vent à 2 m, pluie.
https://power.larc.nasa.gov/docs/services/api/temporal/climatology/
L'évapotranspiration de référence ET0 est calculée par le site avec la formule de Penman-Monteith de la FAO
(bulletin FAO-56, Allen et al., 1998, équation 6), au pas mensuel.

Usage : python3 scripts/build_agro.py
"""
import json, math, subprocess, time

LIEUX = [  # nom, région agricole, lat, lon
  ("Lille", "Flandre et Artois", 50.63, 3.06), ("Reims", "Champagne crayeuse", 49.26, 4.03),
  ("Chartres", "Beauce", 48.45, 1.49), ("Rennes", "Bretagne", 48.11, -1.68),
  ("Strasbourg", "Plaine d'Alsace", 48.58, 7.75), ("Dijon", "Bourgogne", 47.32, 5.04),
  ("Poitiers", "Poitou", 46.58, 0.34), ("Mont-de-Marsan", "Landes", 43.89, -0.5),
  ("Toulouse", "Lauragais", 43.6, 1.44), ("Montpellier", "Languedoc", 43.61, 3.88),
]
P = "ALLSKY_SFC_SW_DWN,T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,PRECTOTCORR"
URL = "https://power.larc.nasa.gov/api/temporal/climatology/point?parameters={p}&community=AG&longitude={lo}&latitude={la}&format=JSON"
MOIS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
JOURS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

def et0(la, z, j, rs, t, tx, tn, rh, u2):
    """ET0 FAO-56 (mm/jour) pour le jour j de l'année, rayonnement rs en MJ/m²/jour."""
    p = 101.3 * ((293 - 0.0065 * z) / 293) ** 5.26
    g = 0.000665 * p
    es = lambda T: 0.6108 * math.exp(17.27 * T / (T + 237.3))
    esm = (es(tx) + es(tn)) / 2
    ea = esm * rh / 100
    d = 4098 * es(t) / (t + 237.3) ** 2
    phi = math.radians(la); dr = 1 + 0.033 * math.cos(2 * math.pi * j / 365); de = 0.409 * math.sin(2 * math.pi * j / 365 - 1.39)
    ws = math.acos(-math.tan(phi) * math.tan(de))
    ra = 24 * 60 / math.pi * 0.082 * dr * (ws * math.sin(phi) * math.sin(de) + math.cos(phi) * math.cos(de) * math.sin(ws))
    rso = (0.75 + 2e-5 * z) * ra
    rns = 0.77 * rs
    sig = 4.903e-9
    rnl = sig * ((tx + 273.16) ** 4 + (tn + 273.16) ** 4) / 2 * (0.34 - 0.14 * math.sqrt(ea)) * (1.35 * min(rs / rso, 1) - 0.35)
    rn = rns - rnl
    return (0.408 * d * rn + g * 900 / (t + 273) * u2 * (esm - ea)) / (d + g * (1 + 0.34 * u2))

out = []
for nom, reg, la, lo in LIEUX:
    for essai in range(5):
        r = subprocess.run(["curl", "-s", "-m", "120", URL.format(p=P, la=la, lo=lo)], capture_output=True, text=True).stdout
        try: d = json.loads(r); break
        except Exception: time.sleep(10)
    v = d["properties"]["parameter"]; z = d["geometry"]["coordinates"][2]
    m = lambda k: [v[k][M] for M in MOIS]
    rs, t, tx, tn, rh, u2, pr = (m(k) for k in P.split(","))
    jm = [sum(JOURS[:i]) + 15 for i in range(12)]
    e = [round(et0(la, z, jm[i], rs[i], t[i], tx[i], tn[i], rh[i], u2[i]), 2) for i in range(12)]
    out.append({"nom": nom, "region": reg, "lat": la, "lon": lo,
                "rg": [round(x, 2) for x in rs], "t": t, "pluie": [round(pr[i] * JOURS[i]) for i in range(12)], "et0": e})
    print(nom, "ET0 juillet", e[6], "mm/j ; Rg fév-juil", round(sum(rs[i] * JOURS[i] for i in range(1, 7))), "MJ/m² ; pluie juil-août", round(pr[6] * 31 + pr[7] * 31), flush=True)
json.dump({"source": "NASA POWER, climatologie 2001-2020 par point (rayonnement global, températures, humidité, vent, pluie). ET0 : formule FAO-56 de Penman-Monteith, calcul du site.",
           "unites": {"rg": "MJ/m²/jour (moyenne du mois)", "t": "°C", "pluie": "mm/mois", "et0": "mm/jour"}, "lieux": out},
          open("data/agro_villes.json", "w"), ensure_ascii=False, separators=(",", ":"))
