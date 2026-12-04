/* Roches, chapitres 8 à 10 : carte des pierres de construction, CO2 du ciment (data/departements.geo.json, data/beton.json) */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const f0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();

// familles de pierre, couleurs proches des conventions des cartes géologiques
const FAM = { granite: ["Granite, diorite (socle ancien)", "#e11d48"], calcaire: ["Calcaire (bassins sédimentaires)", "#2563eb"], tuffeau: ["Tuffeau (craie tendre)", "#ca8a04"],
  gres: ["Grès", "#c2410c"], lave: ["Lave (volcan)", "#334155"], brique: ["Brique (pas de pierre : argile)", "#b45309"] };
// [carrière ou ville, longitude, latitude, famille, pierre, âge géologique, ce qu'on y voit] — carrières : BRGM, mémento des roches ornementales (2014)
const PIERRES = [
  ["Logonna-Daoulas (rade de Brest)", -4.30, 48.32, "granite", "Diorite de Logonna, vert-céladon à beige", "Dévonien (vers 400 Ma)", "Le bâti de la rade de Brest"],
  ["Brennilis, Huelgoat (monts d'Arrée)", -3.75, 48.36, "granite", "Granite du Huelgoat, gris à gris-bleuté", "Carbonifère (vers 330 Ma)", "Maisons du Finistère intérieur"],
  ["Tréméoc (pays bigouden)", -4.23, 47.90, "granite", "Granit de Tréméoc, gris clair", "Carbonifère", "Quimper, la Cornouaille"],
  ["Lanhélin (Ille-et-Vilaine)", -1.83, 48.45, "granite", "Granite bleu de Lanhélin", "Néoprotérozoïque (plus de 540 Ma)", "Saint-Malo, Rennes, pavés et bordures"],
  ["Louvigné-du-Désert", -1.12, 48.48, "granite", "Granit gris-bleu de Louvigné", "Néoprotérozoïque", "Fougères, la Bretagne de l'est"],
  ["Soubrebost (Creuse)", 1.84, 45.88, "granite", "Granit de Soubrebost, gris-beige", "Carbonifère", "Le Limousin"],
  ["Cintheaux (pierre de Caen)", -0.29, 49.07, "calcaire", "Pierre de Caen, calcaire fin et tendre", "Jurassique moyen (vers 168 Ma)", "Caen, et le sud de l'Angleterre"],
  ["Saint-Pierre-Aigle (Soissonnais)", 3.23, 49.33, "calcaire", "Calcaire grossier du Lutétien", "Éocène (vers 45 Ma)", "La pierre des immeubles parisiens"],
  ["Comblanchien (Côte-d'Or)", 4.91, 47.10, "calcaire", "Pierre de Comblanchien, dure et polissable", "Jurassique moyen", "Dallages et façades de Bourgogne et de Paris"],
  ["Brézé (tuffeau de Saumur)", -0.06, 47.17, "tuffeau", "Tuffeau blanc, craie micacée tendre", "Crétacé supérieur (vers 92 Ma)", "Les châteaux de la Loire"],
  ["Niderviller (grès des Vosges)", 7.11, 48.71, "gres", "Grès des Vosges rose", "Trias (vers 245 Ma)", "Strasbourg, l'Alsace et la Lorraine"],
  ["Volvic (Chaîne des Puys)", 3.04, 45.87, "lave", "Lave de Volvic, trachyandésite grise", "Quaternaire (moins de 2 Ma)", "Clermont-Ferrand, le Puy-de-Dôme"],
  ["Toulouse", 1.44, 43.60, "brique", "Brique : la plaine de la Garonne n'a pas de pierre", "Argile d'alluvions", "La « ville rose »"]];
let GEO = null, BET = null;

async function charger() {
  if (GEO && BET) return true;
  try { [GEO, BET] = await Promise.all(["data/departements.geo.json", "data/beton.json"].map(u => fetch(u).then(r => r.json()))); return true; } catch (e) { return false; }
}

function carte() {
  const el = $("#ro-pierres"); if (!el || !GEO) return;
  const w = Math.min(W(el), 720), h = Math.round(w * 0.9), narrow = w < 520;
  const fr = { type: "FeatureCollection", features: GEO.features.filter(f => !/^97/.test(f.properties.code)) };
  const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[6, 6], [w - 30, h - 6]], fr), path = d3.geoPath(proj);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").selectAll("path").data(fr.features).join("path").attr("d", path)
    .attr("fill", css("--soft")).attr("stroke", css("--surface") || "#fff").attr("stroke-width", .8);
  PIERRES.forEach(([n, lo, la, k, p, age, vu]) => {
    const [x, y] = proj([lo, la]);
    svg.append("circle").attr("cx", x).attr("cy", y).attr("r", narrow ? 5.5 : 6.5).attr("fill", FAM[k][1]).attr("stroke", css("--surface") || "#fff").attr("stroke-width", 2).style("cursor", "pointer")
      .on("pointermove", e => tip(`<b>${n}</b><br>${p}<br>${age}<br><span style="opacity:.75">${vu}</span>`, e)).on("pointerleave", untip);
    const COURT = { "Logonna-Daoulas (rade de Brest)": ["Logonna (Brest)", 6, 14, "start"], "Brennilis, Huelgoat (monts d'Arrée)": ["Huelgoat", 0, -13, "middle"], "Tréméoc (pays bigouden)": ["Tréméoc", 10, 4],
      "Lanhélin (Ille-et-Vilaine)": ["Lanhélin", 0, -13, "middle"], "Louvigné-du-Désert": ["Louvigné", 10, 4], "Soubrebost (Creuse)": ["Soubrebost", -10, 0, "end"], "Volvic (Chaîne des Puys)": ["Volvic", 10, 0] };
    const [txt, dx, dy, an] = COURT[n] || [n.replace(/ \(.*/, ""), 10, 0];
    if (!narrow) svg.append("text").attr("x", x + dx).attr("y", y + dy).attr("dy", ".35em").attr("text-anchor", an || "start").attr("font-size", 11).attr("paint-order", "stroke").attr("stroke", css("--bg") || "#fff").attr("stroke-width", 3).text(txt);
  });
  el.replaceChildren(svg.node());
  const L = $("#ro-pierres-legend");
  if (L) L.innerHTML = Object.values(FAM).map(([l, c]) => `<span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${c};border:0;opacity:1"></i>${l}</span>`).join("")
  ;
}

function co2() {
  const el = $("#ro-co2"); if (!el || !BET || !window.TH) return;
  const S = [{ k: "monde", l: "Monde", c: "#475569" }, { k: "chine", l: "Chine", c: "#dc2626" }];
  window.TH.lineChart(el, BET.series, S, { h: 260, yfmt: v => f0(v) + " Mt", vfmt: v => f0(v) + " Mt de CO₂" });
  window.TH.legend("#ro-co2-legend", S.map(s => [s.l, s.c]));
  const d = BET.series.at(-1), pic = BET.series.reduce((a, b) => (b.part_monde || 0) > (a.part_monde || 0) ? b : a);
  const t = $("#ro-co2-txt");
  if (t) t.innerHTML = `En ${d.annee}, la cuisson du calcaire des cimenteries a rejeté <b>${f0(d.monde)} millions de tonnes de CO₂</b> dans le monde, soit <b>${f1(d.part_monde)} %</b> des émissions de CO₂ fossile (maximum : ${f1(pic.part_monde)} % en ${pic.annee}). La Chine en émet ${f0(100 * d.chine / d.monde)} %. La France, ${f1(d.france)} millions de tonnes.`;
}

// plateau et talus en trois étapes : un continent épais flotte haut ; étiré, il s'amincit et s'enfonce ; l'océan s'ouvre
const COUL = { mer: "#bfdbfe", merTrait: "#3b82f6", cont: "#d6c7b2", contTrait: "#a8957a", ocea: "#64748b", manteau: "#eef0f3" };
function panneau(k, w) {
  const h = 190, x = v => (v / 100 * w).toFixed(1), y = v => (v / 100 * h).toFixed(1);
  const mer = 34;                                                    // niveau de la mer (en % de la hauteur)
  // surface et base de la croûte continentale, selon l'étape (courbes lissées)
  const C = [
    { top: [[0, 30], [100, 30]], base: [[0, 86], [100, 86]], ocean: null },
    { top: [[0, 30], [28, 31], [42, 46], [58, 46], [72, 31], [100, 30]], base: [[0, 86], [28, 84], [42, 66], [58, 66], [72, 84], [100, 86]], ocean: null },
    { top: [[0, 72], [22, 72], [38, 38], [48, 36.5], [100, 36]], base: [[0, 72], [22, 72], [38, 80], [52, 86], [100, 86]], ocean: [[0, 72], [24, 72], [24, 80], [0, 82]] }][k];
  const line = d3.line().curve(d3.curveMonotoneX), P = pts => pts.map(([a, b]) => [+x(a), +y(b)]);
  const croute = line(P(C.top)) + "L" + P([...C.base].reverse()).map(p => p.join(",")).join("L") + "Z";
  const eau = `M0,${y(mer)}L${w},${y(mer)}` + "L" + P([...C.top].reverse()).map(p => p.join(",")).join("L") + "Z";
  const T = (xx, yy, s, an, b) => `<text x="${x(xx)}" y="${y(yy)}" text-anchor="${an || "middle"}" font-size="11.5" font-weight="${b ? 650 : 450}" style="fill:${css("--ink")}">${s}</text>`;
  const fl = (x1, y1, x2, y2) => `<path d="M${x(x1)},${y(y1)}L${x(x2)},${y(y2)}" stroke="${css("--muted")}" stroke-width="1"></path>`;
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Étape ${k + 1}">
    <rect width="${w}" height="${h}" fill="${COUL.manteau}" rx="10"></rect>
    <path d="${eau}" fill="${COUL.mer}" clip-path="url(#vn-clip${k})"></path>
    <clipPath id="vn-clip${k}"><rect width="${w}" height="${h}" rx="10"></rect></clipPath>
    <path d="${croute}" fill="${COUL.cont}" stroke="${COUL.contTrait}" stroke-width="1"></path>
    ${C.ocean ? `<path d="M${P(C.ocean).map(p => p.join(",")).join("L")}Z" fill="${COUL.ocea}"></path>` : ""}
    <path d="M0,${y(mer)}L${w},${y(mer)}" stroke="${COUL.merTrait}" stroke-width="1.2" stroke-dasharray="4 3"></path>`;
  if (k === 0) s += T(50, 62, "croûte continentale", "", 1) + T(50, 71, "épaisse (≈ 30 km), légère : elle flotte haut") + T(97, 26, "niveau de la mer", "end") + T(50, 96, "manteau, plus dense");
  if (k === 1) s += T(50, 58, "amincie", "", 1) + T(50, 26, "la mer entre dans le creux") + T(14, 62, "épaisse", "", 1) + T(86, 62, "épaisse", "", 1);
  if (k === 2) s += T(2.5, 64, "océan profond", "start", 1) + T(2.5, 91, "croûte océanique", "start") + T(2.5, 97.5, "mince, dense", "start")
    + fl(31, 56, 36, 66) + T(37, 70, "talus", "start", 1) + T(37, 78, "bord aminci : le fond", "start") + T(37, 85, "plonge de 200 à 4 000 m", "start")
    + fl(62, 36.5, 62, 22) + T(62, 10, "plateau : continent intact,", "middle", 1) + T(62, 18, "à peine noyé (−100 à −200 m)", "middle");
  return s + "</svg>";
}
function coupe() {
  const el = $("#ro-coupe"); if (!el) return;
  const W0 = Math.min(W(el), 960), col = W0 < 640 ? 1 : 3, w = Math.floor((W0 - (col - 1) * 14) / col);
  const titres = ["1. Un continent épais flotte haut", "2. Étiré, il s'amincit et s'enfonce", "3. L'océan s'ouvre : talus et plateau"];
  el.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${col},minmax(0,1fr));gap:14px">${titres.map((t, k) => `<figure style="margin:0"><figcaption style="font-size:.85rem;font-weight:600;margin:0 0 6px">${t}</figcaption>${panneau(k, w)}</figure>`).join("")}</div>`;
}

async function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#ro-pierres")) return;
  try { coupe(); } catch (e) { console.error(e); }
  if (!(await charger())) return;
  const draw = () => { try { coupe(); carte(); co2(); } catch (e) { console.error(e); } };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
