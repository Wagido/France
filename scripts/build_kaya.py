#!/usr/bin/env python3
"""Construit data/kaya_fr.json : décomposition de Kaya des émissions de CO2 de la France depuis 1990.

Source : Our World in Data, jeu « CO2 and Greenhouse Gas Emissions » (owid/co2-data sur GitHub), qui reprend
le Global Carbon Project (CO2 fossile et ciment, territoire), l'Energy Institute et l'EIA (énergie primaire, TWh),
Maddison Project Database (PIB en dollars internationaux de 2011) et l'ONU (population).
CO2 = population × (PIB / habitant) × (énergie / PIB) × (CO2 / énergie).

Usage : python3 scripts/build_kaya.py   (lit data/sources/climat/owid-co2-data.csv, téléchargé par scripts/fetch.sh)
"""
import csv, json
R = {int(r["year"]): r for r in csv.DictReader(open("data/sources/climat/owid-co2-data.csv")) if r["iso_code"] == "FRA"}
an = [a for a in range(1990, max(R) + 1) if all(R[a][k] for k in ("population", "gdp", "primary_energy_consumption", "co2"))]
ser = []
for a in an:
    r = R[a]; P, G, E, C = float(r["population"]), float(r["gdp"]), float(r["primary_energy_consumption"]), float(r["co2"])
    ser.append({"annee": a, "pop": round(P / 1e6, 3), "pib_hab": round(G / P), "e_pib": round(E * 1e9 / G, 4),   # kWh par dollar
                "c_e": round(C * 1000 / E, 1), "co2": round(C, 1)})                                                  # g de CO2 par kWh primaire
rec = [{"annee": a, "co2": round(float(R[a]["co2"]), 1)} for a in range(an[-1] + 1, max(R) + 1) if R[a]["co2"]]
json.dump({"source": "Our World in Data (owid/co2-data) : Global Carbon Project (CO2 fossile et ciment du territoire), Energy Institute (énergie primaire), Maddison Project (PIB, dollars internationaux de 2011), ONU (population). Calculs du site.",
           "unites": {"pop": "millions", "pib_hab": "dollars de 2011 par habitant", "e_pib": "kWh d'énergie primaire par dollar", "c_e": "g de CO2 par kWh primaire", "co2": "Mt CO2"},
           "serie": ser, "co2_recent": rec}, open("data/kaya_fr.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(ser[0], ser[-1], rec)
