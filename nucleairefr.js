/* Nucléaire, partie 3 : la place du nucléaire dans l'électricité française (Eurostat) et les décès par TWh selon la source (Our World in Data) */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const f1 = v => v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f2 = v => v.toLocaleString("fr-FR", { maximumFractionDigits: 3 });
let D = null;
async function init() {
  if (!$("#nf-prod")) return;
  if (!window.TH || !window.d3) { setTimeout(init, 150); return; }
  try { D = await fetch("data/nucleaire_fr.json", { cache: "no-cache" }).then(r => r.json()); } catch (e) { return; }
  draw(); addEventListener("resize", () => setTimeout(draw, 150)); addEventListener("panel:show", () => setTimeout(draw, 100));
}
function draw() {
  if (!D || !$("#nf-prod").clientWidth) return;
  const { areaChart, legend, bars } = window.TH, P = D.production;
  const C = { nucleaire: "#7c3aed", renouvelables: "#16a34a", fossiles: "#64748b", autres: "#cbd5e1" }, L = { nucleaire: "Nucléaire", renouvelables: "Renouvelables (hydraulique, éolien, solaire, biomasse)", fossiles: "Charbon, gaz, fioul", autres: "Autres" };
  areaChart($("#nf-prod"), P, ["nucleaire", "renouvelables", "fossiles", "autres"], C, L, { h: 270, yfmt: v => Math.round(v) + " TWh" });
  legend("#nf-prod-legend", Object.keys(C).map(k => [L[k], C[k]]));
  const last = P.at(-1), mx = P.reduce((a, r) => r.part_nu > a.part_nu ? r : a), mn = P.reduce((a, r) => r.part_nu < a.part_nu ? r : a), p10 = P.find(r => r.annee === 2010);
  $("#nf-prod-txt").innerHTML = `En ${last.annee}, les réacteurs ont produit <b>${Math.round(last.nucleaire)} TWh</b>, soit <b>${f1(last.part_nu)} %</b> de l'électricité française (Eurostat, production brute). La part a culminé à ${f1(mx.part_nu)} % en ${mx.annee}. Elle est tombée à ${f1(mn.part_nu)} % en ${mn.annee}, l'année où la corrosion sous contrainte et les visites décennales ont mis à l'arrêt une grande partie du parc, avant de remonter. Depuis ${p10.annee}, la production renouvelable a progressé de ${Math.round(p10.renouvelables)} à ${Math.round(last.renouvelables)} TWh.`;
  const DE = D.deces;
  bars($("#nf-deces"), DE.map(r => ({ l: r.source, v: r.v, t: f2(r.v).replace(".", ","), c: r.source === "Nucléaire" ? "#7c3aed" : ["Charbon", "Lignite", "Pétrole", "Gaz"].includes(r.source) ? "#64748b" : "#16a34a" })));
  const nu = DE.find(r => r.source === "Nucléaire").v, ch = DE.find(r => r.source === "Charbon").v, gz = DE.find(r => r.source === "Gaz").v;
  $("#nf-deces-txt").innerHTML = `Décès par térawattheure produit (accidents, et pollution de l'air pour les combustibles), en comptant Tchernobyl et Fukushima : <b>${f2(nu).replace(".", ",")}</b> pour le nucléaire, du même ordre que l'éolien et le solaire, contre ${f1(ch)} pour le charbon (environ ${Math.round(ch / nu).toLocaleString("fr-FR")} fois plus) et ${f1(gz)} pour le gaz. Un térawattheure, c'est la consommation annuelle d'électricité d'environ 150 000 Européens. Source : Our World in Data, d'après Markandya et Wilkinson (2007) et Sovacool et al. (2016).`;
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
