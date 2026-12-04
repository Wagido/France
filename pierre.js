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

// le cycle des deux croûtes : dorsale (croûte océanique) → subduction (eau, fusion) → granite du continent
function cycle() {
  const el = $("#ro-cycle"); if (!el) return;
  const w = Math.min(W(el), 960), narrow = w < 640, k = 1000 / w, fs = px => (px * k).toFixed(1), H = 380, mer = 70;
  const C = { mer: COUL.mer, ocea: COUL.ocea, cont: COUL.cont, contT: COUL.contTrait, man: "#e7ebe2", manT: "#c9d1bf", magma: "#dc2626", gran: "#e7b9a6", eau: "#2563eb" };
  const ink = css("--ink"), mut = css("--muted");
  const line = d3.line().curve(d3.curveMonotoneX), lc = d3.line().curve(d3.curveBasis);
  // fond océanique : haut à la dorsale (x=170), plus profond en s'éloignant, fosse à x=640
  const fond = [[0, 150], [90, 138], [170, 112], [250, 138], [420, 158], [600, 168]];
  const slabTop = [[600, 168], [640, 178], [700, 200], [780, 240], [860, 300], [920, 380]];
  const cont = [[700, 196], [668, 100], [676, 70], [700, 58], [740, 54], [785, 26], [800, 26], [830, 52], [1000, 52], [1000, 222], [900, 228], [800, 214], [720, 196]];
  const plaque = lc([...fond.slice(0, -1), [560, 166], ...slabTop.slice(1)].map(([x, y]) => [x, y + 8]));
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${fs(o.s || 12)}" font-weight="${o.b ? 650 : 450}" style="fill:${o.c || ink}"${o.halo ? ` paint-order="stroke" stroke="${o.halo}" stroke-width="${fs(3)}"` : ""}>${t}</text>`;
  const N = (x, y, n) => `<circle cx="${x}" cy="${y}" r="${fs(11)}" fill="${ink}"></circle><text x="${x}" y="${y}" dy=".35em" text-anchor="middle" font-size="${fs(12)}" font-weight="700" style="fill:${css("--bg") || "#fff"}">${n}</text>`;
  const fl = (d, c, wd = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${fs(wd)}" marker-end="url(#ro-cy-${c === C.eau ? "e" : c === C.magma ? "m" : "g"})"></path>`;
  const mk = (id, c) => `<marker id="ro-cy-${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10Z" fill="${c}"></path></marker>`;
  const eau = `M0,${mer}L676,${mer}L668,100L700,200L640,190` + "L" + [...fond].reverse().map(([x, y]) => [x, y + 10].join(",")).join("L") + "Z";
  let s = `<svg viewBox="0 0 1000 ${H}" role="img" aria-label="Coupe : dorsale, plaque océanique, subduction sous un continent">
    <defs>${mk("e", C.eau)}${mk("m", C.magma)}${mk("g", mut)}<clipPath id="ro-cy-clip"><rect width="1000" height="${H}" rx="${fs(10)}"></rect></clipPath></defs>
    <g clip-path="url(#ro-cy-clip)">
    <rect width="1000" height="${H}" fill="${C.man}"></rect>
    <path d="${eau}" fill="${C.mer}"></path>
    <path d="M0,${mer}L1000,${mer}" stroke="${COUL.merTrait}" stroke-width="${fs(1.2)}" stroke-dasharray="4 3"></path>
    <path d="${plaque}" fill="none" stroke="${C.ocea}" stroke-width="16" stroke-linejoin="round"></path>
    <path d="M${cont.map(p => p.join(",")).join("L")}Z" fill="${C.cont}" stroke="${C.contT}" stroke-width="${fs(1)}"></path>
    <ellipse cx="860" cy="150" rx="46" ry="30" fill="${C.gran}" stroke="#c98f78" stroke-width="${fs(1)}"></ellipse>
    <path d="M170,113 L140,260 L200,260 Z" fill="${C.magma}" opacity=".18"></path>
    <path d="M170,128 C160,150 155,175 170,200 C185,175 180,150 170,128Z" fill="${C.magma}" opacity=".85"></path>
    ${fl("M120,330 C130,280 150,240 162,210", mut, 1.6)}${fl("M220,330 C210,280 190,240 178,210", mut, 1.6)}
    ${fl("M240,100 L330,100", mut)}${fl("M100,100 L30,100", mut)}${fl("M450,140 L540,146", mut)}
    <g fill="${C.eau}">${[[770, 252], [785, 240], [800, 262], [812, 248]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${fs(3.2)}"></circle>`).join("")}</g>
    ${fl("M800,236 C796,226 794,222 792,216", C.eau, 1.6)}
    <path d="M790,212 C780,200 786,190 795,188 C806,190 812,200 802,212Z" fill="${C.magma}" opacity=".85"></path>
    ${fl("M800,186 C815,175 828,168 836,162", C.magma, 1.8)}${fl("M792,186 C792,120 792,70 792,34", C.magma, 1.8)}
    </g>`;
  if (!narrow) s += T(170, 100, "dorsale", { b: 1, halo: C.mer }) + T(420, 92, "océan", { b: 1, c: "#1e3a8a" }) + T(620, 160, "fosse", { b: 1, a: "end", halo: C.mer })
    + T(900, 44, "continent", { b: 1 }) + T(860, 154, "granite", { b: 1 }) + T(790, 16, "volcan", { b: 1 })
    + T(400, 192, "croûte océanique : basalte, ≈ 5 km", { s: 11.5 }) + T(930, 200, "croûte continentale", { s: 11.5, a: "end" })
    + T(14, 372, "manteau : péridotite, plus dense", { s: 11.5, a: "start", c: mut }) + T(30, 92, "", {})
  s += N(220, 200, 1) + N(500, 125, 2) + N(840, 270, 3) + N(905, 105, 4) + N(960, 180, 5);
  const L = [["Croûte océanique (basalte)", C.ocea], ["Croûte continentale", C.cont], ["Granite", C.gran], ["Magma", C.magma], ["Eau relâchée", C.eau], ["Manteau (péridotite)", C.man]];
  const leg = `<div class="legend" style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.8rem;margin-top:8px">${L.map(([l, c]) => `<span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c};border:1px solid ${css("--line")};margin-right:5px;vertical-align:-1px"></i>${l}</span>`).join("")}</div>`;
  el.innerHTML = s + "</svg>" + leg;
}

async function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#ro-pierres")) return;
  try { coupe(); cycle(); } catch (e) { console.error(e); }
  if (!(await charger())) return;
  const draw = () => { try { coupe(); cycle(); carte(); co2(); } catch (e) { console.error(e); } };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
