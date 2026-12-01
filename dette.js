/* Dette sur 30 ans : ce que coûte la dette (taux à 10 ans, charge comparée aux grandes dépenses) et qui la détient (secteurs, flux, pays) */
(() => {
"use strict";
let D = null;
const $ = s => document.querySelector(s);
const f1 = v => v == null ? "–" : v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n0 = v => Math.round(v).toLocaleString("fr-FR");
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const mois = m => MOIS[+m.slice(5, 7) - 1] + " " + m.slice(0, 4);
const COUL = { FR: "#2563eb", DE: "#334155", IT: "#16a34a", ES: "#eab308" }, NOM = { FR: "France", DE: "Allemagne", IT: "Italie", ES: "Espagne" };

async function init() {
  if (!$("#dt-taux")) return;
  if (!window.TH || !window.d3) { setTimeout(init, 150); return; }
  try { D = await fetch("data/dette.json", { cache: "no-cache" }).then(r => r.json()); } catch (e) { return; }
  draw();
  ["#dt-taux-mode", "#dt-det-mode"].forEach(s => { const sm = $(s); if (sm) sm.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; sm.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }; });
  window.addEventListener("hashchange", () => setTimeout(draw, 150)); window.addEventListener("resize", () => setTimeout(draw, 150));
}
const mode = s => $(s)?.querySelector('[aria-pressed="true"]')?.dataset.m;
function draw() { if (!D || !$("#dt-taux").clientWidth) return; try { taux(); cout(); detention(); flux(); pays(); } catch (e) { console.error("dette", e); } }

function taux() {
  const el = $("#dt-taux"), ecart = mode("#dt-taux-mode") === "ecart", T = D.taux.map(r => ({ ...r, t: new Date(+r.m.slice(0, 4), +r.m.slice(5, 7) - 1, 15) }));
  const K = ecart ? ["FR", "IT", "ES"] : ["FR", "DE", "IT", "ES"], val = (r, k) => r[k] == null ? null : ecart ? r[k] - r.DE : r[k];
  const w = Math.max(320, el.clientWidth), h = 270, m = { t: 12, r: 12, b: 26, l: 46 };
  const x = d3.scaleTime(d3.extent(T, d => d.t), [m.l, w - m.r]);
  const vs = T.flatMap(r => K.map(k => val(r, k))).filter(v => v != null);
  const y = d3.scaleLinear([Math.min(0, d3.min(vs)), d3.max(vs)], [h - m.b, m.t]).nice();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(6)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  [[2010, 2012.6, "Crise des dettes"], [2015.2, 2022.5, "Rachats de la BCE"], [2024.45, 2025, "Dissolution"]].forEach(([a, b, l]) => {
    const xa = x(new Date(Math.floor(a), (a % 1) * 12)), xb = x(new Date(Math.floor(b), (b % 1) * 12));
    svg.append("rect").attr("x", xa).attr("y", m.t).attr("width", Math.max(2, xb - xa)).attr("height", h - m.t - m.b).attr("fill", "var(--line)").attr("opacity", .45);
    svg.append("text").attr("x", xa + 3).attr("y", m.t + 11).attr("font-size", 10).attr("fill", "var(--muted)").text(l); });
  if (ecart) svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", COUL.DE).attr("stroke-dasharray", "4 3");
  K.forEach(k => svg.append("path").attr("fill", "none").attr("stroke", COUL[k]).attr("stroke-width", k === "FR" ? 2.4 : 1.6)
    .attr("d", d3.line().defined(d => val(d, k) != null).x(d => x(d.t)).y(d => y(val(d, k)))(T)));
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(w < 560 ? 5 : 10).tickFormat(d3.timeFormat("%Y")));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(v => (ecart && v > 0 ? "+" : "") + f1(v).replace(",0", "") + (ecart ? " pt" : " %"))).call(g => g.select(".domain").remove());
  const bis = d3.bisector(d => d.t).center;
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const d = T[bis(T, x.invert(d3.pointer(ev)[0]))]; if (!d) return;
      window.TH.showTip(`<b>${mois(d.m)}</b>` + ["FR", "DE", "IT", "ES"].filter(k => d[k] != null).map(k => `<br><span style="color:${COUL[k]}">■</span> ${NOM[k]} : ${f1(d[k])} %${k !== "DE" ? ` (écart avec l'Allemagne ${d[k] - d.DE >= 0 ? "+" : ""}${f1(d[k] - d.DE)} pt)` : ""}`).join(""), ev); })
    .on("pointerleave", () => window.TH.hideTip());
  el.replaceChildren(svg.node());
  window.TH.legend("#dt-taux-legend", ecart ? [...K.map(k => ["Écart " + NOM[k] + " − Allemagne", COUL[k]]), ["Allemagne (référence zéro)", COUL.DE, true]] : K.map(k => [NOM[k], COUL[k]]));
  const L = D.taux.at(-1), min = D.taux.filter(r => +r.m.slice(0, 4) >= 2019).reduce((a, r) => r.FR < a.FR ? r : a);
  const T2 = D.taux; let i = T2.length - 1; while (i > 0 && T2[i - 1].FR > T2[i - 1].IT) i--;
  const premier = T2.find(r => r.FR > r.IT), auDessus = L.FR > L.IT;
  $("#dt-taux-txt").innerHTML = `En ${mois(L.m)}, l'État français emprunte à 10 ans à <b>${f1(L.FR)} %</b> en moyenne, contre ${f1(L.DE)} % pour l'Allemagne, ${f1(L.IT)} % pour l'Italie et ${f1(L.ES)} % pour l'Espagne. Au plus bas, en ${mois(min.m)}, il empruntait à ${f1(min.FR)} %. L'écart avec l'Allemagne, d'environ 0,5 point avant la dissolution de juin 2024, atteint ${f1(L.FR - L.DE)} point.${auDessus ? ` <b>La France emprunte plus cher que l'Italie</b> depuis ${mois(T2[i].m)}${premier && premier.m !== T2[i].m ? ` (c'était déjà arrivé pour la première fois en ${mois(premier.m)})` : ""}, une première depuis la création de l'euro.` : premier ? ` La France a même emprunté plus cher que l'Italie pour la première fois en ${mois(premier.m)}.` : ""} `;
  $("#dt-taux-txt").innerHTML += `Source : Eurostat, taux des obligations d'État à 10 ans (critère de Maastricht), moyenne mensuelle.`;
}

function cout() {
  const TA = D.charge.filter(r => r.taux_apparent != null).at(-1); if ($("#dt-ta")) { $("#dt-ta").textContent = f1(TA.taux_apparent) + " %"; $("#dt-ta-an").textContent = TA.annee; }
  const C = D.charge, L = C.at(-1), F = D.fonctions, y0 = C.find(r => r.annee === 2020) || C[0];
  const rows = [{ l: `Intérêts de la dette (${L.annee})`, v: L.md, c: "#dc2626" }, ...Object.entries(F).sort((a, b) => b[1].md - a[1].md).map(([l, o]) => ({ l: `${l} (${o.annee})`, v: o.md, c: "#94a3b8" }))];
  rows.forEach(r => r.t = n0(r.v) + " Md€");
  window.TH.bars($("#dt-cmp"), rows);
  const def = F["Défense"], ens = F["Éducation"];
  $("#dt-cout-txt").innerHTML = `En ${L.annee}, les administrations publiques ont payé <b>${f1(L.md)} milliards d'euros d'intérêts</b> (${f1(L.pc)} % du PIB), contre ${f1(y0.md)} milliards en ${y0.annee}. C'est plus que toute la dépense de défense des administrations (${f1(def.md)} milliards en ${def.annee}) et presque la moitié de la dépense d'éducation (${f1(ens.md)} milliards). Les montants de dépense sont ceux de la classification par fonction (COFOG), qui couvre l'État, les collectivités et la Sécurité sociale, et non les budgets des ministères votés dans la loi de finances.`;
}

function detention() {
  const pc = mode("#dt-det-mode") === "pc", R = D.detention.map(r => { const autres = (r.apu || 0) + (r.ent || 0) + (r.men || 0), k = pc ? 100 / r.tot : 1;
    return { annee: r.annee, fin: r.fin * k, autres: autres * k, etr: r.etr * k }; });
  const C = { fin: "#0ea5e9", autres: "#7dd3fc", etr: "#dc2626" }, Lb = { fin: "Résidents : banques, assureurs, fonds, Banque de France", autres: "Résidents : administrations, entreprises, ménages", etr: "Non-résidents (étranger)" };
  window.TH.areaChart($("#dt-det"), R, ["fin", "autres", "etr"], C, Lb, { h: 280, yfmt: v => pc ? v + " %" : n0(v) });
  window.TH.legend("#dt-det-legend", ["fin", "autres", "etr"].map(k => [Lb[k], C[k]]));
  const L = D.detention.at(-1), pic = D.detention.reduce((a, r) => r.part_etr > a.part_etr ? r : a), r95 = D.detention[0];
  $("#dt-det-txt").innerHTML = `Fin ${L.annee}, les titres de dette des administrations publiques (obligations et bons, ${n0(L.tot)} milliards d'euros au prix du marché ; la dette totale, plus élevée, comprend aussi des prêts et des dépôts) sont détenus à <b>${f1(L.part_etr)} % par des non-résidents</b>, contre ${f1(r95.part_etr)} % en ${r95.annee}. La part étrangère a culminé à ${f1(pic.part_etr)} % en ${pic.annee}, puis a baissé quand la Banque de France a racheté de la dette pour le compte de l'Eurosystème (2015-2022), avant de remonter quand ces rachats ont cessé. Les titres sont comptés au prix du marché : en 2022, quand les taux ont bondi, leur valeur a baissé, d'où le creux du graphique. Parmi les résidents, presque tout est détenu par le secteur financier : banques, assureurs (dont l'assurance vie), fonds et Banque de France. Les ménages ne détiennent presque rien en direct, mais beaucoup indirectement, par leur assurance vie.`;
}

function flux() {
  const el = $("#dt-flux"), R = D.detention.filter(r => r.annee >= 2000 && r.etr_f != null).map(r => ({ annee: r.annee, res: (r.fin_f || 0) + (r.apu_f || 0) + (r.ent_f || 0) + (r.men_f || 0), etr: r.etr_f }));
  const w = Math.max(320, el.clientWidth), h = 240, m = { t: 12, r: 10, b: 26, l: 46 };
  const x = d3.scaleBand(R.map(d => d.annee), [m.l, w - m.r]).padding(.18);
  const lo = d3.min(R, d => Math.min(0, d.res) + Math.min(0, d.etr)), hi = d3.max(R, d => Math.max(0, d.res) + Math.max(0, d.etr));
  const y = d3.scaleLinear([lo, hi], [h - m.b, m.t]).nice();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(6)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  R.forEach(d => { let p = 0, n = 0; [["res", "#0ea5e9"], ["etr", "#dc2626"]].forEach(([k, c]) => { const v = d[k]; const y0 = v >= 0 ? p : n, y1 = y0 + v; if (v >= 0) p = y1; else n = y1;
    svg.append("rect").attr("x", x(d.annee)).attr("width", x.bandwidth()).attr("y", y(Math.max(y0, y1))).attr("height", Math.abs(y(y0) - y(y1))).attr("fill", c).attr("opacity", .88); }); });
  svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", "var(--ink)").attr("stroke-width", .8);
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickValues(R.map(d => d.annee).filter(a => a % (w < 560 ? 5 : 2) === 0)).tickSizeOuter(0));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(n0)).call(g => g.select(".domain").remove());
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const i = Math.floor((d3.pointer(ev)[0] - m.l) / x.step()), d = R[Math.max(0, Math.min(R.length - 1, i))];
      window.TH.showTip(`<b>${d.annee}</b><br><span style="color:#0ea5e9">■</span> Achats nets des résidents : ${n0(d.res)} Md€<br><span style="color:#dc2626">■</span> Achats nets des non-résidents : ${n0(d.etr)} Md€<br>Total : ${n0(d.res + d.etr)} Md€`, ev); })
    .on("pointerleave", () => window.TH.hideTip());
  el.replaceChildren(svg.node());
  window.TH.legend("#dt-flux-legend", [["Achats nets des résidents", "#0ea5e9"], ["Achats nets des non-résidents", "#dc2626"]]);
  const L3 = R.slice(-3), e = d3.sum(L3, d => d.etr), t = d3.sum(L3, d => d.res + d.etr);
  $("#dt-flux-txt").innerHTML = `Sur ${L3[0].annee}-${L3.at(-1).annee}, l'État et les autres administrations ont émis ${n0(t)} milliards d'euros de titres en plus (net des remboursements) ; les non-résidents en ont acheté ${n0(e)} milliards, soit <b>${n0(100 * e / t)} %</b>. Autrement dit, la dette nouvelle de ces trois années a été financée presque entièrement par l'étranger, pendant que la Banque de France réduisait son portefeuille et que les résidents en achetaient peu. De 2015 à 2021, c'était l'inverse : les résidents, surtout la Banque de France avec les rachats de la BCE, achetaient l'essentiel du nouveau, et les étrangers vendaient même certaines années (2016 à 2018).`;
}

function pays() {
  const P = D.pays, G = { ze: ["Zone euro", "#2563eb"], hors: ["Hors zone euro", "#7c3aed"], domi: ["Places de domiciliation de fonds", "#f59e0b"], bc: ["Banques centrales et organisations internationales", "#16a34a"] };
  window.TH.bars($("#dt-pays"), P.liste.slice(0, 16).map(p => ({ l: p.nom, v: p.part, t: f1(p.part) + " %", c: G[p.groupe][1] })));
  window.TH.legend("#dt-pays-legend", Object.values(G).map(([l, c]) => [l, c]));
  const g = P.groupes, li = P.liste, top = li[0];
  $("#dt-pays-txt").innerHTML = `Fin ${P.annee}, les investisseurs étrangers détiennent environ ${n0(P.total_md_usd)} milliards de dollars de titres de dette émis en France. Premier pays détenteur : ${top.nom} (${f1(top.part)} %). Par grandes familles : <b>${f1(g.ze)} %</b> sont détenus dans la zone euro, ${f1(g.hors)} % hors zone euro (États-Unis, Royaume-Uni, Japon…), ${f1(g.bc)} % par des banques centrales étrangères et des organisations internationales (leurs réserves de change, déclarées sans pays), et <b>${f1(g.domi)} %</b> passent par le Luxembourg, l'Irlande ou les îles Caïmans : ce sont des lieux où sont domiciliés des fonds de placement, dont les épargnants finaux peuvent être n'importe où, y compris en France.`;
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
