/* Article Eau, partie « D'où vient l'eau » : carte des pluies (data/climat_atlas.json), trois nappes (data/nappes.json),
   calculateur de Darcy et modèle de réservoir (calculs du site, ordres de grandeur de manuel). */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();
const f0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => (+v).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
let CL = null, NA = null, GEO = null, modePluie = "an";

/* ---------------------------------------------------------------- 0.1 la carte des pluies */
function pluie() {
  const el = $("#eau-pluie"); if (!el || !CL || !GEO) return;
  const w = Math.min(W(el), 640), h = Math.round(w * .92);
  const fr = { type: "FeatureCollection", features: GEO.features.filter(f => !/^97/.test(f.properties.code)) };
  const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[6, 6], [w - 6, h - 6]], fr), path = d3.geoPath(proj);
  const i = modePluie === "an" ? 4 : 5, dom = modePluie === "an" ? [600, 1400] : [80, 320];
  const sc = d3.scaleSequential(dom, d3.interpolateBlues).clamp(true);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  const clip = "eau-pl-clip";
  svg.append("clipPath").attr("id", clip).append("path").attr("d", path(fr));
  const g = svg.append("g").attr("clip-path", `url(#${clip})`);
  CL.mailles.filter(m => m[i] != null).forEach(m => {
    const a = m[0] - CL.dx / 2, b = m[0] + CL.dx / 2, c = m[1] - CL.dy / 2, d = m[1] + CL.dy / 2;   // anneau dans le sens horaire pour d3
    g.append("path").attr("d", path({ type: "Polygon", coordinates: [[[a, c], [a, d], [b, d], [b, c], [a, c]]] })).attr("fill", sc(m[i])).attr("stroke", sc(m[i])).attr("stroke-width", .8)
      .on("pointermove", e => tip(`<b>${f0(m[i])} mm</b> ${modePluie === "an" ? "par an" : "en juin, juillet, août"}<br>${f1(m[3])} °C de moyenne annuelle<br><span style="opacity:.7">maille ${f1(m[1])}° N, ${f1(m[0])}°</span>`, e)).on("pointerleave", untip);
  });
  svg.append("path").attr("d", path(fr)).attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-opacity", .25).attr("stroke-width", .6).attr("pointer-events", "none");
  const V = [["Brest", -4.49, 48.39], ["Paris", 2.35, 48.86], ["Strasbourg", 7.75, 48.58], ["Bordeaux", -0.58, 44.84], ["Marseille", 5.37, 43.3], ["Clermont", 3.09, 45.78], ["Lille", 3.06, 50.63]];
  V.forEach(([n, lo, la]) => { const [x, y] = proj([lo, la]); svg.append("circle").attr("cx", x).attr("cy", y).attr("r", 2.5).attr("fill", css("--ink"));
    svg.append("text").attr("x", x + 5).attr("y", y).attr("dy", ".35em").attr("font-size", 11).attr("paint-order", "stroke").attr("stroke", "#fff").attr("stroke-width", 3).style("fill", "#111827").text(n); });
  el.replaceChildren(svg.node());
  const L = $("#eau-pluie-leg");
  if (L) L.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:.8rem">
    ${[["an", "Sur l'année"], ["ete", "En été (juin à août)"]].map(([k, l]) => `<button type="button" data-p="${k}" aria-pressed="${modePluie === k}" style="border:1px solid ${modePluie === k ? "var(--ink)" : "var(--line)"};background:${modePluie === k ? "var(--ink)" : "transparent"};color:${modePluie === k ? "var(--bg)" : "inherit"};border-radius:999px;padding:5px 11px;min-height:32px;cursor:pointer;font:inherit">${l}</button>`).join("")}
    <span style="display:inline-flex;align-items:center;gap:6px;margin-left:6px">${f0(dom[0])} mm<i style="display:inline-block;width:140px;height:10px;border-radius:3px;background:linear-gradient(90deg,${d3.range(0, 1.01, .1).map(t => sc(dom[0] + t * (dom[1] - dom[0]))).join(",")})"></i>${f0(dom[1])} mm et plus</span></div>`;
  L?.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { modePluie = b.dataset.p; pluie(); });
}

/* ---------------------------------------------------------------- A. le bilan en trois barres (Eaufrance) */
function bilan() {
  const el = $("#eau-bilan"); if (!el) return;
  const w = W(el), narrow = w < 560, m = { l: narrow ? 8 : 150, r: 10 }, bh = 30, gap = narrow ? 40 : 16;
  const x = d3.scaleLinear([0, 514], [m.l, w - m.r]);
  const L = [
    ["Ce qui arrive", [["Pluie et neige", 503, "#60a5fa"], ["Rivières des pays voisins", 11, "#1d4ed8"]]],
    ["Ce qu'il devient", [["Évaporé ou transpiré par les plantes", 314, "#cbd5e1"], ["Ruisselle", 80, "#38bdf8"], ["S'infiltre vers les nappes", 120, "#2563eb"]]],
    ["Les 200 renouvelables", [["Évaporé", 314, "transparent"], ["Va à la mer", 176, "#0e7490"], ["Sort du pays", 18, "#67e8f9"], ["Consommé", 6, "#dc2626"]]],
  ];
  const h = L.length * (bh + gap) + 8, svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  L.forEach(([titre, segs], r) => {
    const y = r * (bh + gap) + (narrow ? 18 : 4);
    svg.append("text").attr("x", narrow ? m.l : m.l - 10).attr("y", narrow ? y - 6 : y + bh / 2).attr("dy", narrow ? 0 : ".35em").attr("text-anchor", narrow ? "start" : "end").attr("font-size", 12).attr("font-weight", 650).style("fill", css("--ink")).text(titre);
    let c = 0;
    segs.forEach(([n, v, col]) => {
      const x0 = x(c), x1 = x(c + v); c += v;
      if (col === "transparent") { svg.append("rect").attr("x", x0).attr("y", y).attr("width", x1 - x0).attr("height", bh).attr("fill", "none").attr("stroke", css("--line")).attr("stroke-dasharray", "3 3"); return; }
      svg.append("rect").attr("x", x0).attr("y", y).attr("width", Math.max(1, x1 - x0 - 2)).attr("height", bh).attr("rx", 3).attr("fill", col)
        .on("pointermove", e => tip(`<b>${n}</b><br>${f0(v)} milliards de m³ par an`, e)).on("pointerleave", untip);
      const txt = `${n} : ${f0(v)}`, place = (x1 - x0) > txt.length * 6.4 + 10;
      if (place) svg.append("text").attr("x", x0 + 6).attr("y", y + bh / 2).attr("dy", ".35em").attr("font-size", 11.5).style("fill", ["#cbd5e1", "#60a5fa", "#38bdf8", "#67e8f9"].includes(col) ? "#0f172a" : "#fff").attr("pointer-events", "none").text(txt);
      else if (v > 15) svg.append("text").attr("x", (x0 + x1) / 2).attr("y", y + bh / 2).attr("dy", ".35em").attr("text-anchor", "middle").attr("font-size", 11).style("fill", ["#cbd5e1", "#60a5fa", "#38bdf8", "#67e8f9"].includes(col) ? "#0f172a" : "#fff").attr("pointer-events", "none").text(f0(v));
    });
  });
  el.replaceChildren(svg.node());
  const N = $("#eau-bilan-note");
  const chips = L.flatMap(l => l[1]).filter(([n, v, c]) => c !== "transparent" && n !== "Évaporé").map(([n, v, c]) => `<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c}"></i>${n} (${f0(v)})</span>`).join("");
  if (N) N.innerHTML = `<span style="display:flex;flex-wrap:wrap;gap:4px 12px;margin-bottom:4px">${chips}</span>` + "En milliards de m³ par an, moyenne de long terme. Dernière barre : 18 sortent du pays par les fleuves, 6 sont consommés (évaporés par l'irrigation, les centrales, les usages). Survolez les segments.";
}

/* ---------------------------------------------------------------- 0.3 trois nappes, même échelle */
const COUL = { craie: "#16a34a", socle: "#c2410c", alluvions: "#2563eb" };
function nappes() {
  const el = $("#eau-nappes"); if (!el || !NA) return;
  const w = W(el), narrow = w < 560, hh = narrow ? 120 : 132, m = { t: 22, r: 12, b: 4, l: 44 };
  const t = d3.timeParse("%Y-%m"), x = d3.scaleTime([t("1980-01"), t("2027-01")], [m.l, w - m.r]);
  const y = d3.scaleLinear([-8, 8], [hh - m.b, m.t]);
  const wrap = d3.create("div");
  NA.stations.forEach((s, k) => {
    const svg = wrap.append("svg").attr("viewBox", `0 0 ${w} ${hh + (k === 2 ? 22 : 0)}`).style("display", "block");
    svg.append("g").attr("class", "grid").selectAll("line").data([-5, 0, 5]).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
    svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues([-5, 0, 5]).tickFormat(v => (v > 0 ? "+" : "") + v + " m")).call(g => g.select(".domain").remove());
    const d = s.serie.map(([mo, p, e]) => ({ t: t(mo), p, e }));
    svg.append("path").attr("d", d3.area().x(v => x(v.t)).y0(y(0)).y1(v => y(v.e))(d)).attr("fill", COUL[s.cle]).attr("opacity", .14);
    svg.append("path").attr("d", d3.line().x(v => x(v.t)).y(v => y(v.e))(d)).attr("fill", "none").attr("stroke", COUL[s.cle]).attr("stroke-width", 1.6);
    svg.append("text").attr("x", m.l + 4).attr("y", 13).attr("font-size", 12).attr("font-weight", 650).style("fill", css("--ink")).text(s.nom);
    if (!narrow) svg.append("text").attr("x", m.l + 4 + s.nom.length * 7.2 + 8).attr("y", 13).attr("font-size", 11).style("fill", css("--muted")).text(s.texte);
    if (s.cle === "craie") { const p = d.reduce((a, b) => b.e > a.e ? b : a);
      svg.append("text").attr("x", x(p.t) + 6).attr("y", y(p.e) + 4).attr("font-size", 11).style("fill", css("--ink")).text("mai 2001 : niveau record"); }
    if (k === 2) svg.append("g").attr("class", "axis").attr("transform", `translate(0,${hh})`).call(d3.axisBottom(x).ticks(narrow ? 5 : 10));
    const bis = d3.bisector(v => v.t).center, cur = svg.append("line").attr("y1", m.t).attr("y2", hh - m.b).attr("stroke", css("--muted")).attr("opacity", 0);
    svg.append("rect").attr("x", m.l).attr("y", 0).attr("width", w - m.l - m.r).attr("height", hh).attr("fill", "transparent")
      .on("pointermove", e => { const v = d[bis(d, x.invert(d3.pointer(e)[0]))]; cur.attr("x1", x(v.t)).attr("x2", x(v.t)).attr("opacity", .6);
        tip(`<b>${s.nom}</b>, ${MOIS[v.t.getMonth()]} ${v.t.getFullYear()}<br>eau à ${f1(v.p)} m sous le sol<br>${v.e >= 0 ? "+" : ""}${f1(v.e)} m par rapport à la moyenne`, e); })
      .on("pointerleave", () => { cur.attr("opacity", 0); untip(); });
  });
  el.replaceChildren(wrap.node());
}

/* ---------------------------------------------------------------- 0.4 Darcy */
// [nom, K (m/s), porosité efficace] : ordres de grandeur de manuel
const MILIEUX = [["Graviers (alluvions du Rhin)", 1e-3, .15], ["Sables (Landes)", 1e-5, .2], ["Craie fissurée", 1e-4, .02], ["Granite fissuré (socle)", 1e-6, .01], ["Argile", 1e-9, .03]];
function darcy() {
  const el = $("#eau-darcy-r"); if (!el) return;
  const [nom, K, ne] = MILIEUX[+$("#eau-darcy-m").value], i = +$("#eau-darcy-i").value / 1000, Lk = +$("#eau-darcy-l").value;
  $("#eau-darcy-i-v").textContent = f1(i * 1000) + " ‰"; $("#eau-darcy-l-v").textContent = f0(Lk) + " km";
  const q = K * i, v = q / ne, an = Lk * 1000 / v / (365.25 * 86400), mj = v * 86400;
  const duree = an < 1 / 12 ? f0(an * 365.25) + " jours" : an < 2 ? f1(an * 12) + " mois" : an < 1e4 ? f0(an) + " ans" : "plus de " + f0(Math.floor(an / 1e4) * 1e4) + " ans";
  el.innerHTML = `<table class="cmp-t ro-t" style="max-width:560px"><tbody>
    <tr><td>Perméabilité <i>K</i></td><td style="text-align:right !important">${K.toExponential(0).replace("e", " × 10^").replace("^-", "<sup>−").replace(/(\d+)$/, "$1</sup>")} m/s</td></tr>
    <tr><td>Débit par m² de nappe <i>q = K·i</i></td><td style="text-align:right !important">${f1(q * 86400 * 1000)} litres par jour</td></tr>
    <tr><td>Vitesse réelle de l'eau <i>v = q / n<sub>e</sub></i></td><td style="text-align:right !important"><b>${mj >= 1 ? f1(mj) + " m par jour" : f1(mj * 365.25) + " m par an"}</b></td></tr>
    <tr><td>Temps pour parcourir ${f0(Lk)} km</td><td style="text-align:right !important"><b>${duree}</b></td></tr></tbody></table>
    <p class="muted" style="margin:6px 0 0;font-size:.82rem">${nom} : porosité efficace ${f0(ne * 100)} %. L'eau ne circule que dans cette fraction du volume, d'où une vitesse réelle bien plus grande que le débit par m².</p>`;
}

/* ---------------------------------------------------------------- 0.5 la nappe comme un réservoir qui fuit */
// recharge d'hiver fictive, la même pour tous les réglages : on ne change que la constante de temps
function recharge() {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out = [];
  for (let a = 0; a < 25; a++) { const an = .4 + 1.4 * r() ** 1.5; for (let mo = 0; mo < 12; mo++) out.push([10, 11, 0, 1, 2].includes(mo) ? an * (mo === 0 || mo === 1 ? 1.3 : .8) : 0); }
  return out;
}
const R = recharge();
function reservoir() {
  const el = $("#eau-res"); if (!el) return;
  const tau = +$("#eau-res-tau").value, a = Math.exp(-1 / tau);
  $("#eau-res-tau-v").textContent = tau < 12 ? f0(tau) + " mois" : f1(tau / 12) + " ans";
  const h = []; let v = 0;
  R.forEach(r => { v = a * v + r; h.push(v); });
  const moy = d3.mean(h.slice(60)), H = h.map(x => x / moy);
  const w = W(el), hh = 210, m = { t: 14, r: 12, b: 26, l: 44 };
  const x = d3.scaleLinear([0, R.length], [m.l, w - m.r]), y = d3.scaleLinear([0, d3.max(H.slice(24)) * 1.08], [hh - m.b, m.t]), yr = d3.scaleLinear([0, d3.max(R)], [hh - m.b, hh - m.b - 46]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${hh}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(4)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  svg.append("g").selectAll("rect").data(R).join("rect").attr("x", (d, i) => x(i)).attr("width", Math.max(1, (w - m.l - m.r) / R.length - .6)).attr("y", d => yr(d)).attr("height", d => yr(0) - yr(d)).attr("fill", "#93c5fd");
  svg.append("path").attr("d", d3.line().x(d => x(d[0] + .5)).y(d => y(d[1]))(H.map((d, i) => [i, d]).slice(24))).attr("fill", "none").attr("stroke", "#1d4ed8").attr("stroke-width", 2);
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${hh - m.b})`).call(d3.axisBottom(x).tickValues(d3.range(24, R.length + 1, 48)).tickFormat(v => "an " + (v / 12 - 2)));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(v => f1(v))).call(g => g.select(".domain").remove());
  svg.append("text").attr("x", m.l + 4).attr("y", m.t + 2).attr("font-size", 11).style("fill", css("--muted")).text("niveau de la nappe (1 = niveau moyen)");
  svg.append("text").attr("x", m.l + 4).attr("y", hh - m.b - 52).attr("font-size", 11).style("fill", "#2563eb").text("barres : recharge de chaque mois d'hiver");
  el.replaceChildren(svg.node());
}

async function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#eau-nappes")) return;
  const sel = $("#eau-darcy-m");
  if (sel && !sel.options.length) sel.innerHTML = MILIEUX.map(([n], i) => `<option value="${i}">${n}</option>`).join("");
  ["#eau-darcy-m", "#eau-darcy-i", "#eau-darcy-l"].forEach(s => $(s)?.addEventListener("input", darcy));
  $("#eau-res-tau")?.addEventListener("input", reservoir);
  document.querySelectorAll("[data-tau]").forEach(b => b.onclick = () => { $("#eau-res-tau").value = b.dataset.tau; reservoir(); });
  darcy(); reservoir(); bilan();
  try { [CL, NA, GEO] = await Promise.all(["data/climat_atlas.json", "data/nappes.json", "data/departements.geo.json"].map(u => fetch(u).then(r => r.json()))); } catch (e) { return; }
  const draw = () => { try { bilan(); pluie(); nappes(); reservoir(); } catch (e) { console.error(e); } };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
