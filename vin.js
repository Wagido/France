/* Article « Le vin expliqué à un ingénieur » (brouillon) : schémas, graphiques et modèle de maturation. data/departements.geo.json pour la carte. */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const f0 = v => Math.round(v).toLocaleString("fr-FR");
const f1 = v => v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();
const W = el => Math.max(300, el.clientWidth || 640);

// classes de climat (Jones) : mêmes couleurs partout dans l'article
const CL = { frais: ["Frais (13-15 °C)", "#2563eb"], inter: ["Intermédiaire (15-17 °C)", "#16a34a"], chaud: ["Chaud (17-19 °C)", "#f59e0b"], tchaud: ["Très chaud (19-21 °C)", "#dc2626"] };
const legendHTML = items => items.map(([l, c, k]) => `<span><i style="border-top-color:${c};opacity:1;border-top-width:10px;width:14px${k === "dot" ? ";border-radius:50%;height:10px;border-top-width:0;background:" + c : ""}"></i>${l}</span>`).join("");

/* ---------------------------------------------------------------- sommaire */
document.addEventListener("click", e => {
  const a = e.target.closest?.("a[data-vin]"); if (!a) return;
  const t = document.getElementById(a.dataset.vin); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: "smooth", block: "start" });
});

/* ---------------------------------------------------------------- 2. la baie */
function baie() {
  const el = $("#vn-baie-svg"); if (!el) return;
  const w = 540, h = 300, cx = 150, cy = 150;
  const lab = (x, y, x2, y2, t1, t2) => `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-opacity=".5"/><circle cx="${x}" cy="${y}" r="2.5" fill="currentColor"/>
    <text x="${x2 + 6}" y="${y2 - 2}" font-size="13" font-weight="600">${t1}</text><text x="${x2 + 6}" y="${y2 + 14}" font-size="11.5" fill="currentColor" fill-opacity=".7">${t2}</text>`;
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Coupe d'une baie de raisin : peau, pulpe, pépins">
    <line x1="${cx}" y1="12" x2="${cx}" y2="${cy - 112}" stroke="#65a30d" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="${cx}" cy="${cy}" rx="112" ry="122" fill="#5b2a6e"/>
    <ellipse cx="${cx}" cy="${cy}" rx="103" ry="113" fill="#d9f0b8"/>
    <ellipse cx="${cx - 30}" cy="${cy + 10}" rx="13" ry="21" fill="#a16207" transform="rotate(-18 ${cx - 30} ${cy + 10})"/>
    <ellipse cx="${cx + 28}" cy="${cy + 18}" rx="13" ry="21" fill="#a16207" transform="rotate(20 ${cx + 28} ${cy + 18})"/>
    <ellipse cx="${cx}" cy="${cy - 30}" rx="12" ry="19" fill="#a16207"/>
    ${lab(cx + 108, cy - 50, 280, 52, "Peau", "couleur, tanins fins, arômes")}
    ${lab(cx + 62, cy - 60, 280, 150, "Pulpe (le jus)", "eau, sucres, acides malique et tartrique")}
    ${lab(cx + 30, cy + 20, 280, 242, "Pépins", "tanins plus durs, à ne pas écraser")}
  </svg>`;
}

/* ---------------------------------------------------------------- 2. cycle de la vigne */
function cycle() {
  const el = $("#vn-cycle"); if (!el) return;
  const w = Math.min(W(el), 560), h = 250, m = { l: 12, r: 12 };
  const mois = ["mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct."];
  const x = d3.scaleLinear([0, 8], [m.l, w - m.r]);
  const ET = [[1.3, "Débourrement", "les bourgeons s'ouvrent", "#65a30d"], [3.3, "Floraison", "puis nouaison : les baies se forment", "#ca8a04"],
    [5.2, "Véraison", "la baie change de couleur", "#7c3aed"], [6.7, "Vendange", "septembre, octobre", "#b91c1c"]];
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("rect").attr("x", x(5.2)).attr("y", 22).attr("width", x(6.7) - x(5.2)).attr("height", 138).attr("fill", "#7c3aed").attr("opacity", .1);
  svg.append("text").attr("x", (x(5.2) + x(6.7)) / 2).attr("y", 34).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#7c3aed").text("maturation");
  svg.append("line").attr("x1", x(0)).attr("x2", x(8)).attr("y1", 160).attr("y2", 160).attr("stroke", "currentColor").attr("stroke-opacity", .4);
  mois.forEach((t, i) => svg.append("text").attr("x", x(i + .5)).attr("y", 178).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", css("--muted")).text(t));
  ET.forEach(([t, n, d, c], i) => {
    const g = svg.append("g").attr("transform", `translate(${x(t)},0)`);
    g.append("line").attr("y1", 70 + (i % 2) * 34).attr("y2", 160).attr("stroke", c).attr("stroke-width", 1.5);
    g.append("circle").attr("cy", 160).attr("r", 5).attr("fill", c);
    const a = t > 6 ? "end" : t < 2 ? "start" : "middle";
    g.append("text").attr("y", 64 + (i % 2) * 34).attr("text-anchor", a).attr("font-size", 12.5).attr("font-weight", 600).text(n);
  });
  // ce qui se passe dans la baie
  svg.append("text").attr("x", m.l).attr("y", 204).attr("font-size", 11.5).attr("fill", css("--muted")).text("Avant la véraison : la baie verte grossit et accumule les acides.");
  svg.append("text").attr("x", m.l).attr("y", 222).attr("font-size", 11.5).attr("fill", css("--muted")).text("Après : sucre ↑, acidité ↓, arômes ↑, pendant 6 à 8 semaines.");
  el.replaceChildren(svg.node());
}

/* ---------------------------------------------------------------- 3. Jones : plage de température par cépage */
// [cépage, min, max] en °C (température moyenne d'avril à octobre), d'après la figure de Jones (2006)
const JONES = [["Müller-Thurgau", 13, 15], ["Pinot gris", 13, 15.5], ["Gewurztraminer", 13, 15.5], ["Riesling", 13, 17], ["Pinot noir", 14, 16],
  ["Chardonnay", 14, 17], ["Sauvignon blanc", 14.5, 17], ["Sémillon", 15, 17.5], ["Cabernet franc", 15, 17.5], ["Merlot", 15, 18], ["Malbec", 15.5, 18],
  ["Viognier", 16, 18], ["Syrah", 16, 19], ["Cabernet sauvignon", 16.5, 19.5], ["Grenache", 17, 20.5], ["Carignan", 18, 21]];
const FR = { "Pinot gris": "Alsace", "Gewurztraminer": "Alsace", "Riesling": "Alsace", "Pinot noir": "Bourgogne, Champagne", "Chardonnay": "Chablis, Bourgogne, Champagne",
  "Sauvignon blanc": "Sancerre, Bordeaux blanc", "Sémillon": "Sauternes, Graves", "Cabernet franc": "Chinon, Saint-Émilion", "Merlot": "Saint-Émilion, Pomerol",
  "Malbec": "Cahors", "Viognier": "Condrieu", "Syrah": "Rhône nord", "Cabernet sauvignon": "Médoc", "Grenache": "Rhône sud", "Carignan": "Languedoc" };
function jones() {
  const el = $("#vn-jones"); if (!el) return;
  const w = W(el), narrow = w < 560, rh = 22, m = { t: 24, r: 14, b: 28, l: narrow ? 118 : 140 };
  const h = m.t + m.b + JONES.length * rh;
  const x = d3.scaleLinear([12, 22], [m.l, w - m.r]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  [["frais", 13, 15], ["inter", 15, 17], ["chaud", 17, 19], ["tchaud", 19, 21]].forEach(([k, a, b]) => {
    svg.append("rect").attr("x", x(a)).attr("width", x(b) - x(a)).attr("y", m.t).attr("height", h - m.t - m.b).attr("fill", CL[k][1]).attr("opacity", .09);
    svg.append("text").attr("x", (x(a) + x(b)) / 2).attr("y", m.t - 8).attr("text-anchor", "middle").attr("font-size", narrow ? 10 : 11).attr("fill", CL[k][1]).attr("font-weight", 600)
      .text(narrow ? CL[k][0].split(" ")[0] : CL[k][0].replace(/ \(.*/, ""));
  });
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(10).tickFormat(v => v + " °C"));
  const col = (a, b) => { const c = (a + b) / 2; return c < 15 ? CL.frais[1] : c < 17 ? CL.inter[1] : c < 19 ? CL.chaud[1] : CL.tchaud[1]; };
  JONES.forEach(([n, a, b], i) => {
    const y = m.t + i * rh + rh / 2;
    svg.append("text").attr("x", m.l - 8).attr("y", y).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", 12)
      .attr("font-weight", n === "Pinot noir" ? 700 : 400).text(n);
    svg.append("rect").attr("x", x(a)).attr("width", x(b) - x(a)).attr("y", y - 6).attr("height", 12).attr("rx", 6).attr("fill", col(a, b))
      .attr("stroke", n === "Pinot noir" ? css("--ink") : "none").attr("stroke-width", 1.5)
      .on("pointermove", e => tip(`<b>${n}</b><br>${f1(a)} à ${f1(b)} °C${FR[n] ? `<br>En France : ${FR[n]}` : ""}<br><span style="opacity:.75">Les grands vins viennent plutôt du bas de la plage.</span>`, e))
      .on("pointerleave", untip);
    // repère « limite froide »
    svg.append("rect").attr("x", x(a)).attr("width", Math.min(x(a + .5) - x(a), x(b) - x(a))).attr("y", y - 6).attr("height", 12).attr("rx", 6).attr("fill", "#fff").attr("opacity", .35).attr("pointer-events", "none");
  });
  el.replaceChildren(svg.node());
  const L = $("#vn-jones-legend"); if (L) L.innerHTML = legendHTML(Object.values(CL)) + `<span><i style="border-top-color:#fff;border:1px solid var(--line);height:10px;width:14px;opacity:1"></i>partie claire : la limite froide de chaque cépage</span>`;
}

/* ---------------------------------------------------------------- 4. modèle de maturation */
// modèle schématique : paramètres illustratifs, pas un modèle calé sur un vignoble
function simule(T) {
  const S0 = 20, Smax = 260, cible = 200, M0 = 100;
  const ks = 0.07 * (1 + 0.03 * (T - 20));             // sucre : un peu plus rapide quand il fait chaud
  const km = 0.035 * Math.pow(2, (T - 20) / 10);         // acide malique : vitesse doublée tous les 10 °C
  const ki = 0.05 * Math.pow(2, (T - 20) / 8);           // poivron vert (méthoxypyrazines) : plus sensible à la chaleur
  const kt = (1 + 0.01 * (T - 20)) / 55;                  // tanins : surtout le nombre de jours
  const rows = []; let S = S0, jv = null;
  for (let d = 0; d <= 90; d++) {
    if (d > 0) S += ks * S * (1 - S / Smax);
    if (jv == null && S >= cible) jv = d;
    rows.push({ d, S, M: M0 * Math.exp(-km * d), I: 100 * Math.exp(-ki * d), T: Math.min(100, 100 * kt * d) });
  }
  return { rows, jv, at: rows[jv] };
}
function lines(el, rows, series, opts) {
  const w = W(el), h = 230, m = { t: 10, r: 12, b: 28, l: 42 };
  const x = d3.scaleLinear([0, 90], [m.l, w - m.r]), y = d3.scaleLinear([0, opts.ymax], [h - m.b, m.t]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(5)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  if (opts.ref) {
    svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(opts.ref[0])).attr("y2", y(opts.ref[0])).attr("stroke", css("--muted")).attr("stroke-dasharray", "4 3");
    svg.append("text").attr("x", m.l + 4).attr("y", y(opts.ref[0]) - 5).attr("font-size", 11).attr("fill", css("--muted")).text(opts.ref[1]);
  }
  series.forEach(s => svg.append("path").attr("fill", "none").attr("stroke", s.c).attr("stroke-width", 2.4).attr("stroke-dasharray", s.dash || null)
    .attr("d", d3.line().x(d => x(d.d)).y(d => y(d[s.k]))(rows)));
  if (opts.jv != null) {
    svg.append("line").attr("x1", x(opts.jv)).attr("x2", x(opts.jv)).attr("y1", m.t).attr("y2", h - m.b).attr("stroke", "#b91c1c").attr("stroke-width", 1.5);
    svg.append("text").attr("x", x(opts.jv) + (opts.jv > 70 ? -4 : 4)).attr("y", m.t + 12).attr("text-anchor", opts.jv > 70 ? "end" : "start").attr("font-size", 11.5).attr("fill", "#b91c1c").attr("font-weight", 600).text(`vendange : jour ${opts.jv}`);
  }
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(w < 400 ? 5 : 9).tickFormat(v => v + " j"));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5)).call(g => g.select(".domain").remove());
  const bis = d3.bisector(d => d.d).center;
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", e => { const r = rows[bis(rows, x.invert(d3.pointer(e)[0]))]; tip(`<b>Jour ${r.d} après la véraison</b>` + series.map(s => `<br><span style="color:${s.c}">■</span> ${s.l} : ${f0(r[s.k])}${opts.u}`).join(""), e); })
    .on("pointerleave", untip);
  el.replaceChildren(svg.node());
}
const SER = [{ k: "M", l: "Acide malique restant", c: "#16a34a" }, { k: "I", l: "Goût de poivron vert restant", c: "#65a30d", dash: "5 3" }, { k: "T", l: "Maturité des tanins", c: "#7c3aed" }];
function maturation() {
  const r = $("#vn-t"); if (!r) return;
  const T = +r.value; $("#vn-t-v").textContent = f1(T) + " °C";
  const { rows, jv, at } = simule(T);
  lines($("#vn-sucre"), rows, [{ k: "S", l: "Sucre", c: "#ca8a04" }], { ymax: 280, ref: [200, "cible : 200 g/L, environ 12 % d'alcool"], jv, u: " g/L" });
  lines($("#vn-acide"), rows, SER, { ymax: 100, jv, u: " %" });
  $("#vn-acide-legend").innerHTML = SER.map(s => `<span><i style="border-top-color:${s.c};opacity:1;border-top-width:${s.dash ? 3 : 6}px;${s.dash ? "border-top-style:dashed;" : ""}"></i>${s.l}</span>`).join("");
  const ref = simule(17).at;
  window.TH?.kpis("#vn-kpis", [
    [`jour ${jv}`, "vendange après la véraison : plus il fait chaud, plus elle est précoce"],
    [f0(at.M) + " %", `de l'acide malique encore là à la vendange${T !== 17 ? ` (${f0(ref.M)} % à 17 °C)` : ""} : le vin sera ${at.M > 18 ? "vif" : at.M > 12 ? "équilibré" : "plat sans acidification"}`],
    [f0(at.I) + " %", `du goût de poivron vert restant${at.I > 10 ? " : notes végétales possibles (cabernet, sauvignon)" : " : plus de notes végétales"}`],
    [f0(at.T) + " %", `de maturité des tanins${at.T < 95 ? " : tanins encore verts ; attendre ferait monter l'alcool" : " : tanins mûrs en même temps que le sucre"}`]
  ]);
}

/* ---------------------------------------------------------------- II. frise */
const FRISE = [
  [-120, "IIᵉ-Iᵉʳ s. av.", "Les Gaulois importent du vin italien (amphores de Bibracte)", "origines"],
  [-52, "52 av. J.-C.", "Conquête romaine ; vignes plantées en Bourgogne aux Iᵉʳ et IIᵉ siècles", "origines"],
  [312, "312", "Premier texte décrivant le vignoble bourguignon (Eumène, Autun)", "origines"],
  [909, "909", "Fondation de Cluny", "moines"],
  [1098, "1098", "Fondation de Cîteaux ; les moines délimitent climats et clos", "moines"],
  [1395, "1395", "Philippe le Hardi interdit le gamay, préconise le pinot noir", "moines"],
  [1700, "début XVIIIᵉ", "Les « new French clarets » à Londres ; Margaux trois fois le prix", "classements"],
  [1855, "1855", "Classement des crus de Bordeaux ; classement Lavalle en Bourgogne", "classements"],
  [1875, "1875", "Le phylloxéra atteint la Bourgogne ; greffe adoptée en 1888", "classements"],
  [1905, "1905", "Loi du 1ᵉʳ août : répression des fraudes, appellations administratives", "loi"],
  [1919, "1919", "Loi du 6 mai : les syndicats défendent l'appellation en justice", "loi"],
  [1923, "1923", "Mercurey gagne son procès ; premier syndicat à Châteauneuf-du-Pape", "loi"],
  [1935, "1935", "Décret-loi du 30 juillet : Comité national des appellations d'origine", "loi"],
  [1936, "1936", "Premières AOC (15 mai) ; Mercurey le 11 septembre, Pauillac le 14 novembre", "loi"],
  [1947, "1947", "Le Comité devient l'INAO", "loi"],
  [1954, "1954", "Classement des crus de Saint-Émilion", "classements"],
  [1999, "1999", "Paysages de Saint-Émilion à l'UNESCO", "classements"],
  [2015, "2015", "Climats de Bourgogne à l'UNESCO (4 juillet)", "classements"]];
const FC = { origines: ["Antiquité", "#a16207"], moines: ["Moines et ducs", "#7c3aed"], classements: ["Commerce, classements, crises", "#2563eb"], loi: ["La loi et les AOC", "#dc2626"] };
function frise() {
  const el = $("#vn-frise"); if (!el) return;
  const w = W(el), narrow = w < 560, rh = narrow ? 52 : 26, m = { t: 8, b: 8 }, xa = narrow ? 92 : 132, xl = xa + 16, maxc = Math.floor((w - xl - 4) / 6.6);
  const h = m.t + m.b + FRISE.length * rh;
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("line").attr("x1", xa).attr("x2", xa).attr("y1", m.t).attr("y2", h - m.b).attr("stroke", css("--line")).attr("stroke-width", 3);
  FRISE.forEach(([, an, t, k], i) => {
    const y = m.t + i * rh + rh / 2;
    svg.append("text").attr("x", xa - 12).attr("y", y).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", 12).attr("font-weight", 600).attr("fill", FC[k][1]).text(an);
    svg.append("circle").attr("cx", xa).attr("cy", y).attr("r", 6).attr("fill", FC[k][1]);
    const tx = svg.append("text").attr("x", xl).attr("y", y).attr("dy", ".35em").attr("font-size", 12.5);
    if (narrow) { // retour à la ligne sur téléphone (trois lignes au plus)
      const L = [""]; t.split(" ").forEach(m => { if ((L.at(-1) + " " + m).trim().length > maxc) L.push(m); else L[L.length - 1] = (L.at(-1) + " " + m).trim(); });
      tx.remove(); L.forEach((l, k) => svg.append("text").attr("x", xl).attr("y", y + (k - (L.length - 1) / 2) * 14).attr("dy", ".35em").attr("font-size", 12).text(l));
    } else tx.text(t);
  });
  el.replaceChildren(svg.node());
  const L = $("#vn-frise-legend"); if (L) L.innerHTML = legendHTML(Object.values(FC));
  // ruptures d'échelle : les intervalles ne sont pas proportionnels au temps
}

/* ---------------------------------------------------------------- 10. carte */
// [nom, longitude, latitude, classe de climat, cépages]
const REG = [["Champagne", 4.0, 49.05, "frais", "chardonnay, pinot noir, meunier"], ["Alsace", 7.3, 48.15, "frais", "riesling, gewurztraminer, pinot gris"],
  ["Chablis", 3.8, 47.8, "frais", "chardonnay"], ["Sancerre", 2.84, 47.33, "frais", "sauvignon blanc"], ["Côte d'Or", 4.85, 47.1, "frais", "pinot noir, chardonnay"],
  ["Côte chalonnaise", 4.68, 46.8, "inter", "pinot noir, chardonnay"], ["Jura", 5.75, 46.85, "frais", "savagnin, chardonnay, poulsard"],
  ["Beaujolais", 4.65, 46.12, "inter", "gamay"], ["Muscadet", -1.4, 47.15, "frais", "melon de Bourgogne"], ["Chinon, Vouvray", 0.5, 47.3, "inter", "cabernet franc, chenin"],
  ["Médoc, Pessac", -0.8, 45.15, "inter", "cabernet sauvignon, merlot"], ["Saint-Émilion, Pomerol", -0.15, 44.92, "inter", "merlot, cabernet franc"],
  ["Rhône nord", 4.82, 45.25, "chaud", "syrah, viognier"], ["Rhône sud", 4.85, 44.05, "tchaud", "grenache, syrah, mourvèdre"],
  ["Languedoc-Roussillon", 3.2, 43.35, "tchaud", "grenache, syrah, carignan"], ["Provence", 6.1, 43.45, "chaud", "grenache, cinsault, mourvèdre"],
  ["Cahors", 1.35, 44.45, "chaud", "malbec"], ["Madiran", -0.05, 43.55, "chaud", "tannat"]];
// fiche de chaque vignoble : [appellations repères, sol, climat, élevage, ce qu'il faut sentir]
const FICHE = {
  "Champagne": ["Reims, Épernay, Côte des Bar", "Craie", "Frais, limite nord de la vigne", "Deuxième fermentation en bouteille, vieillissement sur lies", "Pomme, agrumes, brioche, pain grillé ; bulles fines, grande acidité"],
  "Alsace": ["Alsace, Alsace grand cru", "Mosaïque : granit, grès, calcaire, marnes", "Continental sec, abrité par les Vosges", "Grands foudres anciens", "Riesling : citron, pierre à fusil. Gewurztraminer : litchi, rose"],
  "Chablis": ["Petit Chablis, Chablis, premier cru, grand cru", "Calcaire marneux à fossiles d'huîtres (kimméridgien)", "Frais, continental", "Surtout cuve inox", "Citron, pomme verte, craie mouillée ; tranchant, salin"],
  "Sancerre": ["Sancerre, Pouilly-Fumé", "Silex, calcaire (« terres blanches »)", "Frais", "Inox", "Pamplemousse, buis, bourgeon de cassis, fumé sur silex"],
  "Côte d'Or": ["Gevrey-Chambertin, Vosne-Romanée, Pommard, Meursault", "Calcaires et marnes de coteau, très morcelés", "Continental, frais", "Fût de chêne, en partie neuf", "Rouge : cerise, framboise, sous-bois. Blanc : beurre, noisette"],
  "Côte chalonnaise": ["Mercurey, Givry, Rully, Montagny", "Calcaires et marnes", "Continental, un peu plus chaud", "Fût", "Fruits rouges et noirs, tanins plus fermes qu'en Côte d'Or"],
  "Jura": ["Arbois, Château-Chalon, Côtes du Jura", "Marnes et argiles", "Continental frais", "Vin jaune : 6 ans en fût sous voile de levures", "Vin jaune : noix, curry, pomme ; vif et oxydatif"],
  "Beaujolais": ["Beaujolais, Morgon, Fleurie, Moulin-à-Vent", "Granite décomposé", "Semi-continental, plus doux", "Macération semi-carbonique, cuve", "Fraise, banane, bonbon ; crus : cerise, pivoine"],
  "Muscadet": ["Muscadet Sèvre et Maine", "Roches anciennes : gneiss, schiste", "Océanique", "Sur lies, en cuve", "Citron, iode, coquillage ; léger"],
  "Chinon, Vouvray": ["Chinon, Bourgueil, Vouvray", "Tuffeau (calcaire tendre), graviers, argiles", "Tempéré, influence océanique", "Cuve ou vieux foudre", "Chinon : framboise, poivron, crayon. Vouvray : coing, miel, cire"],
  "Médoc, Pessac": ["Pauillac, Margaux, Saint-Julien, Pessac-Léognan", "Graves : galets et graviers, très drainants", "Océanique tempéré", "Barrique, souvent neuve", "Cassis, cèdre, mine de crayon, tabac ; tanins serrés"],
  "Saint-Émilion, Pomerol": ["Saint-Émilion grand cru, Pomerol", "Argiles et calcaires", "Océanique tempéré", "Barrique", "Prune, mûre, truffe ; plus rond et souple"],
  "Rhône nord": ["Côte-Rôtie, Hermitage, Crozes-Hermitage, Condrieu", "Granit et schiste en terrasses", "Continental, chaud l'été", "Fût", "Mûre, violette, poivre noir, olive"],
  "Rhône sud": ["Châteauneuf-du-Pape, Gigondas, Tavel", "Galets roulés, sables, argiles", "Méditerranéen, mistral", "Cuve, foudre", "Fruits noirs cuits, garrigue, réglisse ; alcool élevé"],
  "Languedoc-Roussillon": ["Pic-Saint-Loup, Faugères, Corbières, Collioure", "Schistes, calcaires, galets", "Méditerranéen chaud et sec", "Cuve ou fût", "Fruits noirs mûrs, garrigue, épices"],
  "Provence": ["Côtes de Provence, Bandol, Cassis", "Calcaire au nord, schistes et granit vers la côte", "Méditerranéen", "Cuve pour les rosés", "Rosé : pêche, agrumes. Bandol rouge : cuir, mûre, garrigue"],
  "Cahors": ["Cahors", "Calcaires, argiles, terrasses du Lot", "Océanique chaud", "Fût", "Prune, mûre ; sombre et tannique"],
  "Madiran": ["Madiran", "Argiles et galets", "Océanique chaud", "Fût", "Tanins très puissants, fruits noirs"] };
let GEO = null, mapSel = null, mapFiltre = null;
async function carte() {
  const el = $("#vn-map"); if (!el) return;
  if (!GEO) { try { GEO = await fetch("data/departements.geo.json").then(r => r.json()); } catch (e) { return; } }
  const w = Math.min(W(el), 720), h = Math.round(w * 0.92), narrow = w < 520;
  const fr = { type: "FeatureCollection", features: GEO.features.filter(f => !/^97/.test(f.properties.code)) };
  const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[8, 8], [w - 8, h - 8]], fr), path = d3.geoPath(proj);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").selectAll("path").data(fr.features).join("path").attr("d", path).attr("fill", css("--soft")).attr("stroke", css("--line")).attr("stroke-width", .6);
  [44, 46, 48, 50].forEach(lat => { // parallèles
    const pts = d3.range(-5, 9.6, .5).map(lo => proj([lo, lat]));
    svg.append("path").attr("d", d3.line()(pts)).attr("fill", "none").attr("stroke", css("--muted")).attr("stroke-dasharray", "2 4").attr("stroke-opacity", .6);
    const p = proj([-4.6, lat]); svg.append("text").attr("x", Math.max(2, p[0])).attr("y", p[1] - 3).attr("font-size", 10.5).attr("fill", css("--muted")).text(lat + "° N");
  });
  const dx = { "Côte d'Or": [8, -2], "Côte chalonnaise": [-8, 6, "end"], "Jura": [8, 2], "Beaujolais": [8, 4], "Chablis": [8, -2], "Sancerre": [-8, -2, "end"], "Rhône nord": [8, 2],
    "Médoc, Pessac": [-8, 0, "end"], "Saint-Émilion, Pomerol": [8, 10], "Muscadet": [-8, -2, "end"], "Chinon, Vouvray": [0, -10, "middle"], "Madiran": [-8, 2, "end"], "Cahors": [8, 2] };
  const COURT = { "Chinon, Vouvray": "Chinon", "Saint-Émilion, Pomerol": "St-Émilion", "Languedoc-Roussillon": "Languedoc", "Médoc, Pessac": "Médoc", "Côte chalonnaise": "Chalonnais" };
  const dxn = { "Sancerre": [0, 12, "middle"], "Saint-Émilion, Pomerol": [-6, 12, "end"], "Languedoc-Roussillon": [-8, 4, "end"] };
  const gD = svg.append("g"), gT = svg.append("g"), gH = svg.append("g");
  REG.forEach(([n, lo, la, k, c]) => {
    const [px, py] = proj([lo, la]), d = (narrow && dxn[n]) || dx[n] || [8, 3];
    const off = mapFiltre && mapFiltre !== k, on = mapSel === n;
    gH.append("circle").attr("cx", px).attr("cy", py).attr("r", 14).attr("fill", "transparent").style("cursor", "pointer")
      .on("pointermove", e => tip(`<b>${n}</b><br>${CL[k][0]}<br>${c}<br><span style="opacity:.75">Cliquer pour la fiche</span>`, e)).on("pointerleave", untip)
      .on("click", () => { mapSel = n; untip(); carte(); });
    gD.append("circle").attr("cx", px).attr("cy", py).attr("r", (narrow ? 5 : 6.5) + (on ? 3 : 0)).attr("fill", CL[k][1]).attr("opacity", off ? .2 : 1)
      .attr("stroke", on ? css("--ink") : (css("--surface") || "#fff")).attr("stroke-width", on ? 2.5 : 1.5).attr("pointer-events", "none");
    gT.append("text").attr("x", px + d[0]).attr("y", py + d[1]).attr("dy", ".35em").attr("text-anchor", d[2] || "start").attr("font-size", narrow ? 10 : 12).attr("font-weight", 600)
      .attr("paint-order", "stroke").attr("stroke", css("--bg") || "#fff").attr("stroke-width", 3).attr("opacity", off ? .25 : 1).attr("pointer-events", "none").text(narrow ? COURT[n] || n : n);
  });
  el.replaceChildren(svg.node());
  const L = $("#vn-map-legend");
  if (L) { L.innerHTML = `<span class="muted">Filtrer :</span>` + Object.entries(CL).map(([k, [l, c]]) => `<button type="button" data-k="${k}" class="vn-f" style="border:1px solid ${mapFiltre === k ? c : "var(--line)"};background:${mapFiltre === k ? c + "22" : "transparent"};color:inherit;border-radius:999px;padding:2px 10px;cursor:pointer;font:inherit;font-size:.8rem"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};margin-right:5px;border:0"></i>${l}</button>`).join("")
      + (mapFiltre ? `<button type="button" data-k="" class="vn-f" style="border:0;background:none;color:var(--accent);cursor:pointer;font:inherit;font-size:.8rem">tout afficher</button>` : "");
    L.querySelectorAll(".vn-f").forEach(b => b.onclick = () => { mapFiltre = b.dataset.k || null; carte(); }); }
  const F = $("#vn-map-fiche"); if (!F) return;
  const r = REG.find(x => x[0] === mapSel);
  if (!r) { F.innerHTML = `<p class="muted" style="margin:0">Cliquer sur un vignoble pour afficher sa fiche.</p>`; return; }
  const [n, , , k, cep] = r, f = FICHE[n] || [];
  F.innerHTML = `<p style="margin:0 0 6px"><b style="font-size:1.05rem">${n}</b> <span style="color:${CL[k][1]};font-weight:600;margin-left:6px">${CL[k][0]}</span></p>
    <ul style="margin:0;padding-left:1.1em">
      <li><b>Appellations repères</b> : ${f[0] || "–"}</li>
      <li><b>Cépages</b> : ${cep}</li>
      <li><b>Sol</b> : ${f[1] || "–"}</li>
      <li><b>Climat</b> : ${f[2] || "–"}</li>
      <li><b>Élevage typique</b> : ${f[3] || "–"}</li>
      <li><b>Ce qu'il faut sentir</b> : ${f[4] || "–"}</li></ul>`;
}

/* ---------------------------------------------------------------- 12. carte des styles */
// [appellation, fraîcheur 1-5, corps 1-5, type] : positions qualitatives
const STY = [["Champagne", 4.9, 1.6, "eff"], ["Muscadet", 4.7, 1.2, "bl"], ["Chablis", 4.5, 2.0, "bl"], ["Sancerre", 4.4, 2.2, "bl"], ["Riesling d'Alsace", 4.3, 2.6, "bl", "g"],
  ["Vouvray", 4.15, 2.85, "bl", "g"], ["Vin jaune", 4.0, 3.4, "bl"], ["Meursault", 3.3, 3.6, "bl"], ["Gewurztraminer", 2.5, 3.6, "bl"],
  ["Beaujolais", 3.8, 1.8, "rg"], ["Côte d'Or rouge", 3.75, 3.05, "rg", "g"], ["Mercurey", 3.5, 3.2, "rg"], ["Chinon", 3.6, 2.5, "rg"],
  ["Médoc", 3.1, 4.1, "rg"], ["Saint-Émilion", 2.7, 3.8, "rg"], ["Côte-Rôtie", 3.0, 3.9, "rg"], ["Cahors", 2.6, 4.2, "rg"], ["Madiran", 2.8, 4.8, "rg"],
  ["Rhône sud", 1.7, 4.6, "rg"], ["Languedoc", 1.9, 4.0, "rg"], ["Provence rosé", 3.4, 1.7, "ro"], ["Bandol", 2.4, 4.3, "rg"]];
const TY = { eff: ["Effervescent", "#ca8a04"], bl: ["Blanc", "#65a30d"], ro: ["Rosé", "#ec4899"], rg: ["Rouge", "#9f1239"] };
function styles() {
  const el = $("#vn-carte-styles"); if (!el) return;
  const w = Math.min(W(el), 820), narrow = w < 560, h = narrow ? 420 : 470, m = { t: 18, r: 18, b: 44, l: 44 };
  // abscisse : fraîcheur décroissante de gauche à droite, pour que le chaud soit en bas à droite
  const x = d3.scaleLinear([5.2, 1.3], [m.l, w - m.r]), y = d3.scaleLinear([0.8, 5.2], [m.t, h - m.b]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  const def = svg.append("defs").append("linearGradient").attr("id", "vn-grad").attr("x1", "0").attr("y1", "0").attr("x2", "1").attr("y2", "1");
  def.append("stop").attr("offset", 0).attr("stop-color", CL.frais[1]).attr("stop-opacity", .12);
  def.append("stop").attr("offset", 1).attr("stop-color", CL.tchaud[1]).attr("stop-opacity", .14);
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "url(#vn-grad)");
  svg.append("text").attr("x", m.l + 8).attr("y", m.t + 16).attr("font-size", 11).attr("fill", CL.frais[1]).attr("font-weight", 600).text("climat frais");
  svg.append("text").attr("x", w - m.r - 8).attr("y", h - m.b - 8).attr("text-anchor", "end").attr("font-size", 11).attr("fill", CL.tchaud[1]).attr("font-weight", 600).text("climat chaud");
  const ax = (x0, y0, rot, a, b, c) => { const g = svg.append("g").attr("transform", `translate(${x0},${y0})${rot ? " rotate(-90)" : ""}`).attr("font-size", 12).attr("fill", css("--muted"));
    const L = rot ? (h - m.t - m.b) / 2 : (w - m.l - m.r) / 2;
    g.append("text").attr("x", -L).attr("text-anchor", "start").text(a); g.append("text").attr("text-anchor", "middle").attr("font-weight", 600).text(b); g.append("text").attr("x", L).attr("text-anchor", "end").text(c); };
  ax((m.l + w - m.r) / 2, h - 10, false, "← vif, tendu", "fraîcheur", "plat, mûr →");
  ax(16, (m.t + h - m.b) / 2, true, "← puissant", "corps", "léger →");
  STY.forEach(([n, f, c, t, side]) => {
    const px = x(f), py = y(c);
    svg.append("circle").attr("cx", px).attr("cy", py).attr("r", 6).attr("fill", TY[t][1]).attr("stroke", "#fff").attr("stroke-width", 1.2)
      .on("pointermove", e => tip(`<b>${n}</b><br>${TY[t][0]}`, e)).on("pointerleave", untip);
    const right = side !== "g" && px < w - 120;
    svg.append("text").attr("x", px + (right ? 9 : -9)).attr("y", py).attr("dy", ".35em").attr("text-anchor", right ? "start" : "end").attr("font-size", narrow ? 10.5 : 12)
      .attr("paint-order", "stroke").attr("stroke", css("--bg") || "#fff").attr("stroke-width", 3).text(n);
  });
  el.replaceChildren(svg.node());
  const L = $("#vn-carte-styles-legend"); if (L) L.innerHTML = legendHTML(Object.values(TY).map(([l, c]) => [l, c, "dot"]));
}

/* ---------------------------------------------------------------- 13. vinification */
function flux() {
  const el = $("#vn-flux"); if (!el) return;
  const w = W(el), narrow = w < 640;
  // colonnes : étapes ; lignes : rouge, rosé, blanc, effervescent
  const E = ["Vendange", "Foulage, éraflage", "Macération + fermentation", "Pressurage", "Fermentation du jus", "Malolactique", "Élevage", "Bouteille"];
  const R = [["Rouge", "#9f1239", [0, 1, 2, 3, 5, 6, 7]], ["Rosé", "#ec4899", [0, 1, 3, 4, 7]], ["Blanc", "#65a30d", [0, 3, 4, 5, 6, 7]], ["Effervescent", "#ca8a04", [0, 3, 4, 6, 7]]];
  const NOTE = { "Rouge": { 2: "1 à 4 semaines avec les peaux", 5: "quasi systématique" }, "Rosé": { 1: "quelques heures de contact" }, "Blanc": { 5: "au choix", 3: "tout de suite" },
    "Effervescent": { 6: "2ᵉ fermentation en bouteille, sur lies" } };
  if (narrow) { // téléphone : une liste par couleur
    el.innerHTML = R.map(([n, c, st]) => `<p style="margin:6px 0"><b style="color:${c}">${n}</b> : ${st.map(i => E[i] + (NOTE[n][i] ? ` <span class="muted">(${NOTE[n][i]})</span>` : "")).join(" → ")}</p>`).join("");
    return;
  }
  const m = { t: 30, l: 96, r: 10 }, rh = 46, h = m.t + R.length * rh + 6;
  const x = d3.scalePoint(d3.range(E.length), [m.l + 44, w - m.r - 44]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  E.forEach((t, i) => {
    const words = t.split(" ");
    svg.append("text").attr("x", x(i)).attr("y", m.t - 16).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 600).attr("fill", css("--muted")).text(words.slice(0, 2).join(" "));
    if (words.length > 2) svg.append("text").attr("x", x(i)).attr("y", m.t - 3).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", 600).attr("fill", css("--muted")).text(words.slice(2).join(" "));
  });
  R.forEach(([n, c, st], j) => {
    const y = m.t + j * rh + rh / 2;
    svg.append("text").attr("x", 4).attr("y", y).attr("dy", ".35em").attr("font-size", 13).attr("font-weight", 700).attr("fill", c).text(n);
    svg.append("path").attr("d", d3.line()(st.map(i => [x(i), y]))).attr("stroke", c).attr("stroke-width", 3).attr("fill", "none").attr("opacity", .6);
    st.forEach(i => {
      svg.append("circle").attr("cx", x(i)).attr("cy", y).attr("r", 7).attr("fill", c);
      if (NOTE[n][i]) svg.append("text").attr("x", x(i)).attr("y", y + 19).attr("text-anchor", "middle").attr("font-size", 10.5).attr("fill", css("--muted")).text(NOTE[n][i]);
    });
  });
  el.replaceChildren(svg.node());
}

/* ---------------------------------------------------------------- dessin */
function draw() {
  if (!$("#vn-jones") || !window.d3 || !window.TH) return;
  [baie, cycle, jones, maturation, frise, styles, flux].forEach(f => { try { f(); } catch (e) { console.error(f.name, e); } });
  carte();
}
function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#vin")) return;
  $("#vn-t")?.addEventListener("input", maturation);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!$("#vin")?.hidden) draw(); }, 200); });
  addEventListener("panel:show", e => { if (e.detail === "vin") setTimeout(draw, 30); });
  if (!$("#vin").hidden) draw();
}
init();
})();
