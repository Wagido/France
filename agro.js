/* Article Agriculture, parties 7 à 9 « pour l'ingénieur » : du soleil au grain (modèle de Monteith), bilan azoté (méthode du bilan
   du COMIFER, simplifiée) et besoin en eau du maïs (FAO-56, bilan hydrique jour par jour).
   Climat : data/agro_villes.json (NASA POWER 2001-2020 ; ET0 calculée par scripts/build_agro.py). Coefficients : voir les sources de l'article. */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();
const f0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => (+v).toLocaleString("fr-FR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const f2 = v => (+v).toLocaleString("fr-FR", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
const JOURS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
let A = null;

const PAR = 0.48;           // part du rayonnement global utile à la photosynthèse (Varlet-Grancher et al., 1989)
const E_MS = 17.5;          // MJ par kg de matière sèche végétale (ordre de grandeur)
const HUM = 0.15;           // humidité des normes de commerce du grain
const PLAFOND = 23.5;       // t de matière sèche par ha, blé d'hiver du nord de la France (Gosse et al., 1986)
const N_NH3 = 14 / 17;      // part d'azote dans l'ammoniac
const GJ_NH3 = [28, 41];    // GJ par t d'ammoniac : meilleures usines, moyenne mondiale (AIE, 2021)
const CO2_NH3 = 2.4;        // t de CO2 par t d'ammoniac, moyenne mondiale (AIE, 2021)
const EF_N2O = 0.01, PRG_N2O = 273;   // GIEC : facteur d'émission par défaut, pouvoir de réchauffement sur 100 ans
const KC = 1.2, P_FAO = 0.55, DOSE = 30;   // maïs en pleine végétation, fraction de la réserve facilement utilisable (FAO-56), tour d'eau (mm)

const lieu = id => A.lieux[+($(id)?.value || 0)];
const ctlVal = (id, fmt) => { const el = $(id), v = +el.value; const b = $(id + "-v"); if (b) b.textContent = fmt(v); return v; };
const svgBase = (el, w, h) => { el.innerHTML = ""; return d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("width", "100%").style("display", "block").style("overflow", "visible"); };

/* ---------------------------------------------------------------- 7. du soleil au grain */
function soleil() {
  const el = $("#agro-soleil"); if (!el || !A) return;
  const L = lieu("#agro-lieu");
  const ea = ctlVal("#agro-ea", v => f0(v * 100) + " %"), eb = ctlVal("#agro-eb", v => f1(v) + " g/MJ"), ir = ctlVal("#agro-ir", v => f2(v));
  const rg = d3.sum(d3.range(1, 7), i => L.rg[i] * JOURS[i]);           // MJ/m², février à juillet
  const par = rg * PAR, abs = par * ea, ms = abs * eb / 100;              // ms en t/ha (g/m² ÷ 100)
  const grain = ms * ir, quintaux = grain * 10 / (1 - HUM);
  const GJ = v => v * 10;                                                 // MJ/m² -> GJ/ha
  const eMS = ms * E_MS, eGr = grain * E_MS;                              // GJ/ha (t × MJ/kg = GJ)
  const etapes = [
    ["Soleil reçu de février à juillet", GJ(rg), "#f59e0b"],
    ["Lumière utile à la photosynthèse (48 %)", GJ(par), "#fbbf24"],
    [`Absorbée par les feuilles (${f0(ea * 100)} %)`, GJ(abs), "#84cc16"],
    ["Stockée dans la plante (matière sèche)", eMS, "#15803d"],
    ["Dans le grain récolté", eGr, "#a16207"],
  ];
  const w = W(el), etroit = w < 560, lw = etroit ? 0 : 250, pas = etroit ? 52 : 44, dy = etroit ? 16 : 0;
  const h = etapes.length * pas + 10, x = d3.scaleLinear([0, GJ(rg)], [0, w - lw - 130]);
  const svg = svgBase(el, w, h);
  etapes.forEach(([t, v, c], i) => {
    const y = 8 + i * pas + dy, g = svg.append("g");
    g.append("text").attr("x", etroit ? 0 : lw - 10).attr("y", etroit ? y - 3 : y + 17).attr("text-anchor", etroit ? "start" : "end").attr("font-size", 12.5).attr("fill", css("--ink")).text(t);
    g.append("rect").attr("x", lw).attr("y", y + 4).attr("height", 22).attr("rx", 4).attr("width", Math.max(3, x(v))).attr("fill", c);
    g.append("text").attr("x", lw + Math.max(3, x(v)) + 6).attr("y", y + 19).attr("font-size", 12).attr("fill", css("--ink"))
      .text(`${f0(v)} GJ/ha` + (i ? ` · ${v / GJ(rg) < .1 ? f1(100 * v / GJ(rg)) : f0(100 * v / GJ(rg))} %` : ""));
    g.append("rect").attr("x", 0).attr("y", y - dy).attr("width", w).attr("height", pas - 4).attr("fill", "transparent")
      .on("pointermove", e => tip(`<b>${t}</b><br>${f0(v)} GJ par hectare<br>${f1(100 * v / GJ(rg))} % du soleil reçu`, e)).on("pointerleave", untip);
  });
  $("#agro-soleil-r").innerHTML = `<div class="callout small" style="margin-top:6px">${L.nom} (${L.region}) : ${f0(rg)} MJ de soleil par m² de février à juillet.
    La plante fabrique <b>${f1(ms)} t de matière sèche par hectare</b>${ms > PLAFOND ? ` <span style="color:#b91c1c">(au-dessus du plafond mesuré de ${f1(PLAFOND)} t : réglages trop optimistes)</span>` : ""}, dont <b>${f1(grain)} t de grain sec</b>,
    soit <b>${f0(quintaux)} quintaux par hectare</b> aux normes du commerce (15 % d'humidité).
    Rendement énergétique : <b>${f1(100 * eMS / GJ(rg))} %</b> du soleil reçu stocké dans la plante, ${f1(100 * eGr / GJ(rg))} % dans le grain.
    <br><span class="muted">C'est un rendement potentiel : sans manque d'eau ni d'azote, sans maladie. Pour 1 g de matière sèche, on compte environ ${f1(E_MS)} kJ.</span></div>`;
}

/* ---------------------------------------------------------------- 8. la dose d'azote */
function azote() {
  const el = $("#agro-azote"); if (!el) return;
  const kg = v => f0(v) + " kg N/ha";
  const y = ctlVal("#agro-y", v => f0(v) + " q/ha"), pi = ctlVal("#agro-pi", kg), ri = ctlVal("#agro-ri", kg), mh = ctlVal("#agro-mh", kg), au = ctlVal("#agro-au", kg);
  const besoin = 3 * y, sol = pi + ri + mh + au, dose = Math.max(0, besoin - sol);
  const parts = [["Déjà dans la plante (Pi)", pi, "#86efac"], ["Reliquat du sol (Ri)", ri, "#4ade80"], ["Humus minéralisé (Mh)", mh, "#16a34a"], ["Autres apports", au, "#166534"], ["Engrais à apporter", dose, "#7c3aed"]];
  const w = W(el), lw = 110, h = w < 560 ? 196 : 138, max = Math.max(besoin, sol + dose, 120), x = d3.scaleLinear([0, max], [0, w - lw - 20]);
  const svg = svgBase(el, w, h);
  const barre = (yy, lab, segs) => {
    svg.append("text").attr("x", lw - 10).attr("y", yy + 19).attr("text-anchor", "end").attr("font-size", 12.5).attr("font-weight", 600).attr("fill", css("--ink")).text(lab);
    let x0 = 0;
    segs.filter(s => s[1] > 0).forEach(([t, v, c]) => {
      svg.append("rect").attr("x", lw + x(x0) + (x0 ? 1 : 0)).attr("y", yy + 4).attr("height", 24).attr("rx", 3).attr("width", Math.max(1, x(v) - (x0 ? 2 : 0))).attr("fill", c)
        .on("pointermove", e => tip(`<b>${t}</b><br>${kg(v)}`, e)).on("pointerleave", untip);
      if (x(v) > 34) svg.append("text").attr("x", lw + x(x0) + x(v) / 2).attr("y", yy + 20).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", c === "#86efac" || c === "#4ade80" ? "#14532d" : "#fff").attr("pointer-events", "none").text(f0(v));
      x0 += v;
    });
  };
  barre(6, "Besoin du blé", [[`Besoin : 3 kg × ${y} q`, besoin, "#b45309"]]);
  barre(50, "Fourni par", parts);
  const lg = svg.append("g").attr("transform", `translate(${lw},100)`); let lx = 0, ly = 0;
  parts.forEach(([t, , c]) => { const tw = t.length * 6.3 + 26; if (lx + tw > w - lw) { lx = 0; ly += 18; }
    lg.append("rect").attr("x", lx).attr("y", ly).attr("width", 11).attr("height", 11).attr("rx", 3).attr("fill", c);
    lg.append("text").attr("x", lx + 16).attr("y", ly + 10).attr("font-size", 11.5).attr("fill", css("--ink")).text(t); lx += tw; });
  const nh3 = dose / N_NH3 / 1000;                                   // t d'ammoniac par ha
  const gj = GJ_NH3.map(e => e * nh3), litres = gj.map(g => g * 1000 / 36);   // gazole : environ 36 MJ par litre
  const co2Usine = CO2_NH3 * nh3 * 1000, co2Champ = dose * EF_N2O * 44 / 28 * PRG_N2O;
  const totQ = (co2Usine + co2Champ) / y;
  $("#agro-azote-r").innerHTML = `<div class="callout small" style="margin-top:6px">Dose calculée : <b>${kg(dose)}</b>${dose === 0 ? " : le sol suffit, pas d'engrais" : ""}. Pour comparaison, les livraisons d'engrais azotés représentaient en moyenne 108 kg d'azote par hectare cultivé en 2019-2020, toutes cultures confondues.
    ${dose > 0 ? `<br>Fabriquer cet azote demande ${f0(nh3 * 1000)} kg d'ammoniac, soit <b>${f1(gj[0])} à ${f1(gj[1])} GJ</b> de gaz naturel par hectare : l'énergie de ${f0(litres[0])} à ${f0(litres[1])} litres de gazole.
    <br>Effet de serre : environ <b>${f0(co2Usine)} kg de CO₂</b> à l'usine et <b>${f0(co2Champ)} kg d'équivalent CO₂</b> de protoxyde d'azote au champ, soit ${f1(totQ)} kg par quintal de blé.
    <br><span class="muted">Sans compter la transformation de l'ammoniac en ammonitrate ou en urée, ni le transport. Le N₂O au champ est le facteur moyen du GIEC (1 %) : il varie beaucoup selon le sol et la météo.</span>` : ""}</div>`;
}

/* ---------------------------------------------------------------- 9. l'eau d'été du maïs */
function simuler(L, ru, r0, irrigue) {
  const jours = [], rfu = P_FAO * ru, seuil = ru - rfu;
  let s = ru * r0, irr = 0, tours = 0, stress = 0, perte = 0, etcTot = 0, pluieTot = 0;
  for (let d = 0; d < 62; d++) {
    const m = d < 31 ? 6 : 7, jm = d < 31 ? d : d - 31;
    const etc = KC * L.et0[m];
    const p = [2, 8, 14, 20, 26].includes(jm) ? L.pluie[m] / 5 : 0;      // pluie du mois en cinq averses
    let apport = 0;
    if (irrigue && s < seuil) { apport = DOSE; irr += DOSE; tours++; }
    s = Math.min(ru, s + p + apport);
    const ks = s >= seuil ? 1 : Math.max(0, s / seuil);                   // réduction de la transpiration (FAO-56)
    const et = etc * ks;
    if (ks < 1) { stress++; perte += etc - et; }
    s = Math.max(0, s - et);
    etcTot += etc; pluieTot += p;
    jours.push({ d, s, p, apport, etc, et });
  }
  return { jours, irr, tours, stress, perte, etcTot, pluieTot, seuil };
}
function eau() {
  const el = $("#agro-eau"); if (!el || !A) return;
  const L = lieu("#agro-lieu2");
  const ru = ctlVal("#agro-ru", v => f0(v) + " mm"), r0 = ctlVal("#agro-r0", v => f0(v) + " %") / 100;
  const I = simuler(L, ru, r0, true), N = simuler(L, ru, r0, false);
  const w = W(el), h = 250, m = { l: 44, r: 12, t: 24, b: 22 };
  const x = d3.scaleLinear([0, 61], [m.l, w - m.r]), y = d3.scaleLinear([0, ru], [h - m.b - 50, m.t]);
  const yb = d3.scaleLinear([0, Math.max(DOSE, d3.max(I.jours, j => j.p))], [0, 40]);
  const svg = svgBase(el, w, h), ink = css("--ink");
  y.ticks(4).forEach(t => { svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(t)).attr("y2", y(t)).attr("stroke", ink).attr("stroke-opacity", .08);
    svg.append("text").attr("x", m.l - 6).attr("y", y(t) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", ink).attr("fill-opacity", .7).text(f0(t)); });
  svg.append("text").attr("x", m.l).attr("y", 8).attr("font-size", 11).attr("fill", ink).attr("fill-opacity", .7).text("Eau disponible dans le sol (mm)");
  svg.append("rect").attr("x", m.l).attr("width", w - m.l - m.r).attr("y", y(I.seuil)).attr("height", y(0) - y(I.seuil)).attr("fill", "#dc2626").attr("fill-opacity", .07);
  svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(I.seuil)).attr("y2", y(I.seuil)).attr("stroke", "#dc2626").attr("stroke-dasharray", "4 3").attr("stroke-opacity", .7);
  const ln = d3.line().x(j => x(j.d)).y(j => y(j.s));
  svg.append("path").attr("d", ln(N.jours)).attr("fill", "none").attr("stroke", "#a16207").attr("stroke-width", 2).attr("stroke-dasharray", "5 3");
  svg.append("path").attr("d", ln(I.jours)).attr("fill", "none").attr("stroke", "#0d9488").attr("stroke-width", 2);
  const yb0 = h - m.b;
  I.jours.forEach(j => {
    if (j.p) svg.append("rect").attr("x", x(j.d) - 3).attr("width", 6).attr("y", yb0 - yb(j.p)).attr("height", yb(j.p)).attr("rx", 2).attr("fill", "#2563eb");
    if (j.apport) svg.append("rect").attr("x", x(j.d) - 3).attr("width", 6).attr("y", yb0 - yb(j.apport)).attr("height", yb(j.apport)).attr("rx", 2).attr("fill", "#0d9488");
  });
  svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", yb0).attr("y2", yb0).attr("stroke", ink).attr("stroke-opacity", .3);
  [[0, "1er juillet"], [31, "1er août"], [61, "31 août"]].forEach(([d, t], i) => svg.append("text").attr("x", x(d)).attr("y", h - m.b + 16).attr("text-anchor", i === 0 ? "start" : i === 2 ? "end" : "middle").attr("font-size", 11).attr("fill", ink).attr("fill-opacity", .7).text(t));
  const leg = [["#0d9488", "avec irrigation (trait plein ; barres : tours d'eau de 30 mm)", 0], ["#a16207", "sans irrigation (tirets)", 0], ["#2563eb", "pluie", 0], ["#dc2626", "zone de stress", 1]];
  d3.select(el).append("div").style("display", "flex").style("flex-wrap", "wrap").style("gap", "4px 14px").style("font-size", ".78rem").style("margin-top", "4px")
    .html(leg.map(([c, t, z]) => `<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c};opacity:${z ? .25 : 1}"></i>${t}</span>`).join(""));
  const cur = svg.append("line").attr("y1", m.t).attr("y2", yb0).attr("stroke", ink).attr("stroke-opacity", 0);
  svg.append("rect").attr("x", m.l).attr("y", 0).attr("width", w - m.l - m.r).attr("height", h - m.b).attr("fill", "transparent")
    .on("pointermove", e => { const [px] = d3.pointer(e), d = Math.max(0, Math.min(61, Math.round(x.invert(px)))), a = I.jours[d], b = N.jours[d];
      cur.attr("x1", x(d)).attr("x2", x(d)).attr("stroke-opacity", .3);
      tip(`<b>${d < 31 ? d + 1 + " juillet" : d - 30 + " août"}</b><br>Sol : ${f0(a.s)} mm avec irrigation, ${f0(b.s)} mm sans<br>Le maïs demande ${f1(a.etc)} mm/jour${a.p ? `<br>Pluie : ${f0(a.p)} mm` : ""}${a.apport ? `<br>Tour d'eau : ${DOSE} mm` : ""}`, e); })
    .on("pointerleave", () => { cur.attr("stroke-opacity", 0); untip(); });
  $("#agro-eau-r").innerHTML = `<div class="callout small" style="margin-top:6px">${L.nom} (${L.region}) : <i>ET</i><sub>0</sub> de ${f1(L.et0[6])} mm/jour en juillet, donc un maïs qui demande ${f1(KC * L.et0[6])} mm/jour.
    En juillet-août, il réclame <b>${f0(I.etcTot)} mm</b> ; il pleut ${f0(I.pluieTot)} mm.
    <br><b>Avec irrigation :</b> ${I.tours} tour${I.tours > 1 ? "s" : ""} d'eau, soit <b>${f0(I.irr)} mm, ${f0(I.irr * 10)} m³ par hectare</b>${I.irr * 10 > 1900 ? ", plus que la moyenne nationale d'environ 1 900 m³ par hectare irrigué (toutes cultures, tous étés). Ici, le maïs ne subit aucune restriction" : ""}.
    <br><b>Sans irrigation :</b> ${N.stress} jours de stress sur 62 ; le maïs perd ${f0(N.perte)} mm de transpiration (${f0(100 * N.perte / N.etcTot)} % de ses besoins), et son rendement baisse, d'autant plus si le manque tombe à la floraison, mi-juillet. <span class="muted">En réalité, des racines profondes vont chercher un peu d'eau sous la réserve utile : la perte est surestimée dans les sols profonds.</span></div>`;
}

/* ---------------------------------------------------------------- démarrage */
async function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#agro-soleil")) return;
  azote();
  ["#agro-y", "#agro-pi", "#agro-ri", "#agro-mh", "#agro-au"].forEach(s => $(s)?.addEventListener("input", azote));
  try { A = await fetch("data/agro_villes.json").then(r => r.json()); } catch (e) { return; }
  const opts = A.lieux.map((l, i) => `<option value="${i}">${l.region} (${l.nom})</option>`).join("");
  [["#agro-lieu", "Chartres"], ["#agro-lieu2", "Toulouse"]].forEach(([s, n]) => { const el = $(s); if (el && !el.options.length) { el.innerHTML = opts; el.value = A.lieux.findIndex(l => l.nom === n); } });
  ["#agro-lieu", "#agro-ea", "#agro-eb", "#agro-ir"].forEach(s => $(s)?.addEventListener("input", soleil));
  ["#agro-lieu2", "#agro-ru", "#agro-r0"].forEach(s => $(s)?.addEventListener("input", eau));
  const draw = () => { try { soleil(); azote(); eau(); } catch (e) { console.error(e); } };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
