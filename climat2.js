/* Article Climat, parties « pour l'ingénieur » : décomposition de Kaya (data/kaya_fr.json), projection 2050,
   budget carbone, comparateur de solutions (facteurs d'émission) et analogues climatiques (data/climat_atlas.json). */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();
const f0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => (+v).toLocaleString("fr-FR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const pc = v => (v > 0 ? "+" : v < 0 ? "−" : "") + f1(Math.abs(v)) + " %";
let K = null, CL = null, DEP = null;

const ctlVal = (id, fmt) => { const el = $(id), v = +el.value; const b = $(id + "-v"); if (b) b.textContent = fmt(v); return v; };
const svgBase = (el, w, h) => { el.innerHTML = ""; return d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("width", "100%").style("display", "block").style("overflow", "visible"); };

/* ---------------------------------------------------------------- A. Kaya */
const FACT = [["pop", "Population", "#64748b"], ["pib_hab", "Richesse par habitant (PIB/hab.)", "#ca8a04"], ["e_pib", "Énergie par unité de PIB", "#2563eb"], ["c_e", "CO₂ par unité d'énergie", "#16a34a"]];
function kaya() {
  const el = $("#cl-kaya"); if (!el || !K) return;
  const S = K.serie, a = S[0];
  const rows = S.map(r => { const o = { annee: r.annee, co2: 100 * r.co2 / a.co2 }; FACT.forEach(([k]) => o[k] = 100 * r[k] / a[k]); return o; });
  window.TH.lineChart(el, rows, [...FACT.map(([k, l, c]) => ({ k, l, c })), { k: "co2", l: "Émissions de CO₂", c: "#111827" }],
    { h: 280, nozero: true, yfmt: v => v, vfmt: v => f0(v) + " (base 100 en 1990)" });
  const z = S.at(-1), n = z.annee - a.annee, t = k => 100 * (Math.pow(z[k] / a[k], 1 / n) - 1);
  const leg = $("#cl-kaya-leg");
  if (leg) leg.innerHTML = [...FACT, ["co2", "Émissions de CO₂", "#111827"]].map(([k, l, c]) => `<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:14px;height:3px;border-radius:2px;background:${c}"></i>${l} <b>${pc(t(k))}</b>/an</span>`).join("");
  // barres : contribution de chaque facteur (somme des logarithmes = variation des émissions)
  const b = $("#cl-kaya-b"); if (!b) return;
  const d = FACT.map(([k, l, c]) => [l, 100 * Math.log(z[k] / a[k]), c]), tot = 100 * Math.log(z.co2 / a.co2);
  const w = W(b), lw = w < 560 ? 0 : 250, h = (d.length + 1) * (lw ? 34 : 50) + 24, m = Math.max(...d.map(x => Math.abs(x[1])), Math.abs(tot)) * 1.15;
  const x = d3.scaleLinear([-m, m], [lw + 10, w - 10]), svg = svgBase(b, w, h), ink = css("--ink");
  [...d, ["Résultat : émissions de CO₂", tot, "#111827"]].forEach(([l, v, c], i) => {
    const y = 4 + i * (lw ? 34 : 50) + (lw ? 0 : 16);
    svg.append("text").attr("x", lw ? lw : 0).attr("y", lw ? y + 16 : y - 3).attr("text-anchor", lw ? "end" : "start").attr("font-size", 12.5).attr("font-weight", i === d.length ? 700 : 400).attr("fill", ink).text(l);
    svg.append("rect").attr("x", Math.min(x(0), x(v))).attr("y", y + 3).attr("height", 20).attr("rx", 4).attr("width", Math.max(2, Math.abs(x(v) - x(0)))).attr("fill", c);
    svg.append("text").attr("x", v >= 0 ? x(v) + 5 : x(v) - 5).attr("y", y + 17).attr("text-anchor", v >= 0 ? "start" : "end").attr("font-size", 12).attr("fill", ink).text((v > 0 ? "+" : "−") + f0(Math.abs(v)));
  });
  svg.append("line").attr("x1", x(0)).attr("x2", x(0)).attr("y1", 0).attr("y2", h - 18).attr("stroke", ink).attr("stroke-opacity", .35);
  svg.append("text").attr("x", x(0)).attr("y", h - 4).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", ink).attr("fill-opacity", .7).text(`effet de ${a.annee} à ${z.annee} (points de logarithme × 100, qui s'additionnent)`);
}

/* ---------------------------------------------------------------- B. projection 2050 */
function projection() {
  const el = $("#cl-proj"); if (!el || !K) return;
  const r = ["#cl-p-pop", "#cl-p-pib", "#cl-p-e", "#cl-p-c"].map(id => ctlVal(id, v => pc(v) + "/an"));
  const z = K.serie.at(-1), a = K.serie[0], n = 2050 - z.annee;
  const g = r.reduce((p, x) => p * (1 + x / 100), 1);                // facteur annuel sur les émissions
  const c50 = z.co2 * Math.pow(g, n);
  const cible = a.co2 * (1 - CIBLE_BAISSE);
  // taux de baisse de CO2/énergie nécessaire, les trois autres hypothèses étant fixées
  const autres = r.slice(0, 3).reduce((p, x) => p * (1 + x / 100), 1);
  const besoin = 100 * (Math.pow(cible / z.co2, 1 / n) / autres - 1);
  const rows = []; for (let y = z.annee, v = z.co2; y <= 2050; y++, v *= g) rows.push({ annee: y, v });
  const hist = K.serie.map(s => ({ annee: s.annee, h: s.co2 })).concat(K.co2_recent.map(s => ({ annee: s.annee, h: s.co2 })));
  const all = [...hist]; rows.forEach(p => { const o = all.find(q => q.annee === p.annee); if (o) o.v = p.v; else all.push({ annee: p.annee, v: p.v }); });
  all.forEach(o => o.c = o.annee === 2050 ? cible : null);
  window.TH.lineChart(el, all.sort((p, q) => p.annee - q.annee), [{ k: "h", l: "Observé", c: "#111827" }, { k: "v", l: "Votre scénario", c: "#dc2626", dash: "5 4" }],
    { h: 240, yfmt: v => v, vfmt: v => f0(v) + " Mt de CO₂" });
  $("#cl-proj-r").innerHTML = `<div class="callout small" style="margin-top:6px">Avec ces hypothèses, les émissions de CO₂ de l'énergie et du ciment évoluent de <b>${pc(100 * (g - 1))} par an</b> et atteignent <b>${f0(c50)} Mt en 2050</b>, soit ${pc(100 * (c50 / a.co2 - 1))} par rapport à 1990.
    <br>Pour arriver à ${f0(cible)} Mt en 2050 (${pc(-100 * CIBLE_BAISSE)} par rapport à 1990), il faudrait que le CO₂ par unité d'énergie baisse de <b>${f1(Math.abs(besoin))} % par an</b>${besoin < 0 ? "" : " (il pourrait même augmenter)"}, contre ${f1(Math.abs(100 * (Math.pow(z.c_e / a.c_e, 1 / (z.annee - a.annee)) - 1)))} % par an de ${a.annee} à ${z.annee}.</div>`;
}
const CIBLE_BAISSE = 0.9;   // ordre de grandeur pour le CO2 de l'énergie à la neutralité ; voir le texte

/* ---------------------------------------------------------------- E. analogues climatiques */
const VILLES = [["Lille", 50.63, 3.06], ["Rouen", 49.44, 1.1], ["Paris", 48.86, 2.35], ["Strasbourg", 48.58, 7.75], ["Rennes", 48.11, -1.68], ["Orléans", 47.9, 1.9], ["Dijon", 47.32, 5.04],
  ["Nantes", 47.22, -1.55], ["Clermont-Ferrand", 45.78, 3.09], ["Lyon", 45.76, 4.84], ["Bordeaux", 44.84, -0.58], ["Toulouse", 43.6, 1.44], ["Montpellier", 43.61, 3.88], ["Marseille", 43.3, 5.37]];
function analogue() {
  const el = $("#cl-ana"); if (!el || !CL || !DEP) return;
  const v = VILLES[+$("#cl-ana-v").value], dT = ctlVal("#cl-ana-t", x => "+" + f1(x) + " °C");
  const terre = CL.mailles.filter(m => m[3] != null && m[2] < 600 && DEP.some(f => d3.geoContains(f, [m[0], m[1]])));
  const ici = CL.mailles.reduce((a, b) => (Math.hypot(b[0] - v[2], b[1] - v[1]) < Math.hypot(a[0] - v[2], a[1] - v[1]) ? b : a));
  const T = ici[3] + dT, max = d3.max(terre, m => m[3]);
  const cand = terre.map(m => [m, Math.abs(m[3] - T) + Math.abs(m[4] - ici[4]) / 400]).sort((a, b) => a[1] - b[1]);
  const best = cand[0][0], dep = DEP.find(f => d3.geoContains(f, [best[0], best[1]]));
  // carte
  const w = Math.min(W(el), 560), h = Math.round(w * .92);
  const fr = { type: "FeatureCollection", features: DEP };
  const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[6, 6], [w - 6, h - 6]], fr), path = d3.geoPath(proj);
  const sc = d3.scaleSequential([6, 16], d3.interpolateOranges).clamp(true);
  const svg = svgBase(el, w, h);
  svg.append("clipPath").attr("id", "cl-ana-clip").append("path").attr("d", path(fr));
  const g = svg.append("g").attr("clip-path", "url(#cl-ana-clip)");
  CL.mailles.filter(m => m[3] != null).forEach(m => {
    const a = m[0] - CL.dx / 2, b = m[0] + CL.dx / 2, c = m[1] - CL.dy / 2, d = m[1] + CL.dy / 2;
    const proche = Math.abs(m[3] - T) <= .3 && m[2] < 600;
    g.append("path").attr("d", path({ type: "Polygon", coordinates: [[[a, c], [a, d], [b, d], [b, c], [a, c]]] })).attr("fill", sc(m[3])).attr("stroke", sc(m[3])).attr("stroke-width", .8).attr("opacity", proche ? 1 : .45)
      .on("pointermove", e => tip(`<b>${f1(m[3])} °C</b> de moyenne annuelle<br>${f0(m[4])} mm de pluie par an<br><span style="opacity:.7">altitude moyenne de la maille : ${f0(m[2])} m</span>`, e)).on("pointerleave", untip);
  });
  svg.append("path").attr("d", path(fr)).attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-opacity", .25).attr("stroke-width", .6).attr("pointer-events", "none");
  const [x1, y1] = proj([v[2], v[1]]), [x2, y2] = proj([best[0], best[1]]);
  if (T <= max + .3) svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", "#111827").attr("stroke-width", 1.5).attr("stroke-dasharray", "4 3");
  svg.append("circle").attr("cx", x1).attr("cy", y1).attr("r", 6).attr("fill", "#fff").attr("stroke", "#111827").attr("stroke-width", 2);
  svg.append("text").attr("x", x1 + 9).attr("y", y1 - 7).attr("font-size", 12).attr("font-weight", 700).attr("fill", "#111827").attr("paint-order", "stroke").attr("stroke", "#fff").attr("stroke-width", 3).text(v[0]);
  if (T <= max + .3) svg.append("circle").attr("cx", x2).attr("cy", y2).attr("r", 6).attr("fill", "#111827");
  const dist = 6371 * d3.geoDistance([v[2], v[1]], [best[0], best[1]]);
  $("#cl-ana-r").innerHTML = `<div class="callout small" style="margin-top:6px">${v[0]} a aujourd'hui une moyenne annuelle d'environ <b>${f1(ici[3])} °C</b> (maille de 50 km). Avec ${"+" + f1(dT)} °C, elle passerait à <b>${f1(T)} °C</b>.
    ${T > max + .3 ? `<br><b>C'est plus chaud qu'aucun endroit de basse altitude de France métropolitaine aujourd'hui</b> (au plus ${f1(max)} °C) : il faut chercher l'analogue en Espagne ou en Italie.` :
    `<br>C'est le climat moyen actuel des environs de <b>${dep ? dep.properties.nom : "?"}</b> (${f1(best[3])} °C, ${f0(best[4])} mm de pluie par an), à ${f0(dist)} km ${best[1] < v[1] ? "au sud" : "au nord"}. Les mailles en couleur vive ont aujourd'hui la température visée, à 0,3 °C près.`}
    <br><span class="muted">Une seule grandeur, la température moyenne annuelle : les étés, les pluies et les extrêmes ne se déplacent pas exactement de la même façon.</span></div>`;
}

/* ---------------------------------------------------------------- démarrage */
async function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#cl-kaya")) return;
  try { [K, CL, DEP] = await Promise.all(["data/kaya_fr.json", "data/climat_atlas.json", "data/departements.geo.json"].map(u => fetch(u).then(r => r.json()))); } catch (e) { return; }
  DEP = DEP.features.filter(f => !/^97/.test(f.properties.code)).map(f => {        // anneaux dans le sens attendu par d3
    const fix = r => (d3.geoArea({ type: "Polygon", coordinates: [r] }) > 2 * Math.PI ? r.slice().reverse() : r);
    const g = f.geometry; g.coordinates = g.type === "Polygon" ? g.coordinates.map(fix) : g.coordinates.map(p => p.map(fix)); return f; });
  const sel = $("#cl-ana-v"); if (sel && !sel.options.length) { sel.innerHTML = VILLES.map((v, i) => `<option value="${i}">${v[0]}</option>`).join(""); sel.value = 2; }
  ["#cl-p-pop", "#cl-p-pib", "#cl-p-e", "#cl-p-c"].forEach(s => $(s)?.addEventListener("input", projection));
  ["#cl-ana-v", "#cl-ana-t"].forEach(s => $(s)?.addEventListener("input", analogue));
  document.querySelectorAll("[data-cl-dt]").forEach(b => b.onclick = () => { $("#cl-ana-t").value = b.dataset.clDt; analogue(); });
  const draw = () => { [kaya, projection, analogue, ...(window.CL_EXTRA || [])].forEach(f => { try { f(); } catch (e) { console.error(e); } }); };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
