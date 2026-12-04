/* Article « Le fromage expliqué à un ingénieur » (brouillon) : procédé, carte des AOP, frise (data/fromages.json, data/departements.geo.json) */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();

const FAM = { cuite: ["Pâte pressée cuite", "#7c2d12"], nonCuite: ["Pâte pressée non cuite", "#d97706"], fleurie: ["Pâte molle, croûte fleurie", "#64748b"],
  lavee: ["Pâte molle, croûte lavée", "#dc2626"], persillee: ["Pâte persillée (bleu)", "#2563eb"], lactique: ["Pâte lactique (chèvres)", "#16a34a"], frais: ["Frais, petit-lait", "#a78bfa"] };
const LAIT = { vache: ["Vache", "#475569"], "chèvre": ["Chèvre", "#16a34a"], brebis: ["Brebis", "#ca8a04"] };
let D = null, GEO = null, mode = "famille", sel = null, filtre = null;

/* ---------------------------------------------------------------- 1. le procédé */
function flux() {
  const el = $("#fr-flux"); if (!el) return;
  const E = [["Lait", "cru ou chauffé", "#94a3b8"], ["Caillage", "présure ou acidité : le lait devient un gel", "#0ea5e9"], ["Découpage", "on tranche le gel pour libérer le petit-lait", "#0ea5e9"],
    ["Égouttage, pressage", "on retire l'eau : le réglage principal", "#d97706"], ["Moulage, salage", "la forme, la croûte, la conservation", "#64748b"], ["Affinage", "des semaines ou des mois en cave : les microbes travaillent", "#7c2d12"]];
  const w = W(el);
  if (w < 640) { el.innerHTML = `<ol style="margin:6px 0 10px;padding-left:1.3em">${E.map(([a, b, c]) => `<li><b style="color:${c}">${a}</b> : ${b}</li>`).join("")}</ol>`; return; }
  const h = 128, x = d3.scalePoint(d3.range(E.length), [80, w - 95]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("path").attr("d", d3.line()(E.map((_, i) => [x(i), 30]))).attr("stroke", css("--line")).attr("stroke-width", 3).attr("fill", "none");
  E.forEach(([a, b, c], i) => {
    svg.append("circle").attr("cx", x(i)).attr("cy", 30).attr("r", 9).attr("fill", c).attr("stroke", css("--surface") || "#fff").attr("stroke-width", 2);
    svg.append("text").attr("x", x(i)).attr("y", 60).attr("text-anchor", "middle").attr("font-size", 12.5).attr("font-weight", 650).text(a);
    const m = b.split(" "), k = Math.ceil(m.length / 2);
    [m.slice(0, k).join(" "), m.slice(k).join(" ")].forEach((l, j) => svg.append("text").attr("x", x(i)).attr("y", 78 + j * 14).attr("text-anchor", "middle").attr("font-size", 10.5).style("fill", css("--muted")).text(l));
  });
  el.replaceChildren(svg.node());
}

/* ---------------------------------------------------------------- 4. la carte des AOP */
function carte() {
  const el = $("#fr-carte"); if (!el || !D || !GEO) return;
  const w = Math.min(W(el), 720), h = Math.round(w * 0.92), narrow = w < 520;
  const fr = { type: "FeatureCollection", features: GEO.features.filter(f => !/^97/.test(f.properties.code)) };
  const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[6, 6], [w - 30, h - 6]], fr), path = d3.geoPath(proj);
  const cen = Object.fromEntries(fr.features.map(f => [f.properties.code, path.centroid(f)]));
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").selectAll("path").data(fr.features).join("path").attr("d", path).attr("fill", css("--soft")).attr("stroke", css("--surface") || "#fff").attr("stroke-width", .8);
  const col = f => mode === "famille" ? FAM[f.famille][1] : LAIT[f.lait][1];
  // plusieurs fromages dans un même département : on les dispose en petit cercle autour du centre
  const parDep = d3.group(D, f => f.dep), places = [];
  D.forEach(f => {
    const g = parDep.get(f.dep), i = g.indexOf(f), n = g.length, r = n > 1 ? (narrow ? 7 : 10) : 0;
    const [cx, cy] = cen[f.dep] || [0, 0], x = cx + r * Math.cos(2 * Math.PI * i / n - Math.PI / 2), y = cy + r * Math.sin(2 * Math.PI * i / n - Math.PI / 2);
    const off = filtre && (mode === "famille" ? f.famille : f.lait) !== filtre, on = sel === f.nom;
    svg.append("circle").attr("cx", x).attr("cy", y).attr("r", on ? 8.5 : narrow ? 5 : 6.5).attr("fill", col(f)).attr("opacity", off ? .15 : 1)
      .attr("stroke", on ? css("--ink") : css("--surface") || "#fff").attr("stroke-width", on ? 2.5 : 1.5).style("cursor", "pointer")
      .on("pointermove", e => tip(`<b>${f.nom}</b><br>${FAM[f.famille][0]}, lait de ${f.lait}${f.annee ? `<br>Appellation depuis ${f.annee}` : ""}<br><span style="opacity:.75">Cliquer pour la fiche</span>`, e))
      .on("pointerleave", untip).on("click", () => { sel = on ? null : f.nom; untip(); carte(); });
    if (!narrow && !off) places.push([x, y, f.nom]);
  });
  // quelques noms, sans chevauchement
  const pris = [];
  places.sort((a, b) => a[2].length - b[2].length).forEach(([x, y, n]) => {
    const wd = n.length * 5.6;
    if (pris.some(([a, b, c]) => Math.abs(b - y) < 12 && x + 9 < a + c && a < x + 9 + wd)) return;
    pris.push([x + 9, y, wd]);
    svg.append("text").attr("x", x + 9).attr("y", y).attr("dy", ".35em").attr("font-size", 10.5).attr("paint-order", "stroke").attr("stroke", css("--bg") || "#fff").attr("stroke-width", 3).attr("pointer-events", "none").text(n);
  });
  el.replaceChildren(svg.node());
  controles(); fiche();
}
function controles() {
  const C = $("#fr-carte-ctl"); if (!C) return;
  const M = mode === "famille" ? FAM : LAIT;
  const bt = (on, attrs, txt, c) => `<button type="button" ${attrs} style="border:1px solid ${on ? "var(--ink)" : "var(--line)"};background:${on ? "var(--ink)" : "transparent"};color:${on ? "var(--bg)" : "inherit"};border-radius:999px;padding:5px 11px;min-height:32px;cursor:pointer;font:inherit;font-size:.8rem">${c ? `<i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};margin-right:6px"></i>` : ""}${txt}</button>`;
  C.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="muted" style="font-size:.8rem">Colorer par :</span>${bt(mode === "famille", 'data-m="famille"', "Famille de pâte")}${bt(mode === "lait", 'data-m="lait"', "Lait")}</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px"><span class="muted" style="font-size:.8rem">Filtrer :</span>${Object.entries(M).filter(([k]) => D.some(f => (mode === "famille" ? f.famille : f.lait) === k)).map(([k, [l, c]]) => bt(filtre === k, `data-f="${k}"`, l, c)).join("")}${filtre ? bt(false, 'data-f=""', "tout") : ""}</div>`;
  C.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { mode = b.dataset.m; filtre = null; carte(); });
  C.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { filtre = b.dataset.f || null; carte(); });
}
function fiche() {
  const F = $("#fr-fiche"); if (!F) return;
  const f = D.find(x => x.nom === sel);
  if (!f) { F.innerHTML = `<p style="margin:0 0 6px"><b>${D.length} fromages AOP</b></p><p style="margin:0">Cliquez sur un point pour lire sa fiche. Les points sont placés au centre du département principal de l'appellation.</p>`; return; }
  F.innerHTML = `<p style="margin:0 0 2px"><b style="font-size:1.05rem">${f.nom}</b></p><p class="muted" style="margin:0 0 8px;font-size:.82rem"><span style="color:${FAM[f.famille][1]};font-weight:600">${FAM[f.famille][0]}</span> · lait de ${f.lait}${f.annee ? ` · appellation depuis ${f.annee}` : ""}</p>
    <p style="margin:0 0 6px;font-size:.88rem">${f.produit}</p>${f.territoire ? `<p style="margin:0 0 6px;font-size:.88rem"><b>Le territoire.</b> ${f.territoire}</p>` : ""}${f.reconnu ? `<p style="margin:0 0 6px;font-size:.88rem"><b>Le savoir-faire.</b> ${f.reconnu}</p>` : ""}
    <p style="margin:6px 0 0;font-size:.8rem"><a href="${f.url}" target="_blank" rel="noopener">Fiche INAO</a></p>`;
}

/* ---------------------------------------------------------------- 6. la frise des reconnaissances */
function frise() {
  const el = $("#fr-frise"); if (!el || !D) return;
  const A = D.filter(f => f.annee).sort((a, b) => a.annee - b.annee), w = W(el), narrow = w < 560;
  const m = { l: 14, r: 14, t: 10, b: 28 }, x = d3.scaleLinear([1920, 2015], [m.l, w - m.r]), r = narrow ? 5 : 6.5;
  const pile = {}, pts = A.map(f => { const k = Math.round(f.annee / 2) * 2; pile[k] = (pile[k] || 0) + 1; return { f, x: x(k), n: pile[k] }; });
  const hmax = d3.max(pts, p => p.n), h = m.t + m.b + hmax * (2 * r + 2) + 4;
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(narrow ? 5 : 10).tickFormat(d3.format("d")));
  pts.forEach(({ f, x: px, n }) => svg.append("circle").attr("cx", px).attr("cy", h - m.b - 4 - (n - .5) * (2 * r + 2)).attr("r", r).attr("fill", FAM[f.famille][1]).attr("stroke", css("--surface") || "#fff").attr("stroke-width", 1.5)
    .on("pointermove", e => tip(`<b>${f.nom}</b> : ${f.annee}<br>${FAM[f.famille][0]}`, e)).on("pointerleave", untip));
  const roq = pts[0]; svg.append("text").attr("x", roq.x + 10).attr("y", h - m.b - 8).attr("font-size", 11).text("Roquefort, 1925");
  el.replaceChildren(svg.node());
  const L = $("#fr-frise-legend"); if (L) L.innerHTML = Object.values(FAM).map(([l, c]) => `<span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};border:0;opacity:1"></i>${l}</span>`).join("");
}

async function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#fromage")) return;
  flux();
  try { const [a, b] = await Promise.all(["data/fromages.json", "data/departements.geo.json"].map(u => fetch(u).then(r => r.json()))); D = a.fromages.filter(f => f.produit); GEO = b; } catch (e) { return; }
  const draw = () => { try { flux(); carte(); frise(); } catch (e) { console.error(e); } };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
