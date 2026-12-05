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
  const z = e.target.closest?.("a[data-carte]");
  if (z) { e.preventDefault(); mapSel = z.dataset.carte; $("#vn-map")?.scrollIntoView({ behavior: "smooth", block: "center" }); carte().then(() => setTimeout(() => $("#vn-map").__zoomTo?.(mapSel), 400)); return; }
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

/* ---------------------------------------------------------------- 9. carte interactive des vignobles (data/vin_carte.json) */
// couleurs par mode : région, cépage principal, géologie dominante, climat
const MODES = {
  region: { l: "Région", k: s => s.region, c: { "Champagne": "#ca8a04", "Alsace": "#f97316", "Lorraine": "#94a3b8", "Bourgogne": "#be123c", "Beaujolais": "#ec4899", "Jura": "#8b5cf6",
    "Savoie": "#0e7490", "Loire": "#14b8a6", "Bordeaux": "#7f1d1d", "Sud-Ouest": "#84cc16", "Rhône": "#b45309", "Languedoc-Roussillon": "#1d4ed8", "Provence": "#38bdf8", "Corse": "#4d7c0f" } },
  cepage: { l: "Cépage principal", k: (s, id) => CEP[id], c: { "Pinot noir et chardonnay": "#9f1239", "Chardonnay": "#eab308", "Gamay": "#ec4899", "Riesling et cépages d'Alsace": "#f97316",
    "Savagnin, poulsard": "#8b5cf6", "Jacquère, mondeuse": "#0e7490", "Melon de Bourgogne": "#94a3b8", "Chenin et cabernet franc": "#14b8a6", "Sauvignon": "#84cc16",
    "Cabernet sauvignon": "#1e3a8a", "Merlot": "#7c2d12", "Malbec, tannat, cépages du Sud-Ouest": "#4d7c0f", "Syrah": "#4c1d95", "Grenache et cépages méditerranéens": "#dc2626",
    "Nielluccio, sciaccarellu": "#0891b2", "Clairette, muscat": "#fde047" } },
  geologie: { l: "Géologie dominante", k: s => GEOL[s.geo][0], c: Object.fromEntries(Object.values({}).concat()) },
  climat: { l: "Climat", k: s => CL[s.climat][0], c: {} },
  temperature: { l: "Température avril-oct. (fond)", k: () => "Vignes délimitées", c: { "Vignes délimitées": "#1a1a1f" } }
};
// classes de température moyenne d'avril à octobre (Jones), pour le fond de carte
const GST = [[-99, 13, "Moins de 13 °C : trop froid", "#cbd5e1"], [13, 15, "13-15 °C : frais", "#93c5fd"], [15, 17, "15-17 °C : intermédiaire", "#86efac"],
  [17, 19, "17-19 °C : chaud", "#fcd34d"], [19, 21, "19-21 °C : très chaud", "#fdba74"], [21, 99, "Plus de 21 °C : trop chaud", "#f87171"]];
const gstCl = v => GST.find(([a, b]) => v >= a && v < b);
const GEOL = { craie: ["Craie", "#e7e2b5"], calcaire: ["Calcaires (et marnes)", "#3b82f6"], marne: ["Marnes et argiles", "#a78bfa"], granite: ["Granite, roches cristallines", "#f472b6"],
  schiste: ["Schistes, gneiss", "#475569"], graves: ["Graves (galets et graviers)", "#f59e0b"], galets: ["Galets roulés, sables", "#b45309"], argile: ["Argilo-calcaires, argiles", "#65a30d"],
  tuffeau: ["Tuffeau, argiles à silex", "#facc15"], mosaique: ["Mosaïque (granit, grès, calcaires)", "#fb923c"] };
MODES.geologie.c = Object.fromEntries(Object.values(GEOL));
MODES.climat.c = Object.fromEntries(Object.values(CL));
const CEP = { "cote-nuits": "Pinot noir et chardonnay", "cote-beaune": "Pinot noir et chardonnay", "chalonnais": "Pinot noir et chardonnay", "bourgogne": "Pinot noir et chardonnay", "champagne": "Pinot noir et chardonnay",
  "chablis": "Chardonnay", "maconnais": "Chardonnay", "limoux": "Chardonnay", "beaujolais": "Gamay", "loire-amont": "Gamay", "lorraine": "Gamay", "alsace": "Riesling et cépages d'Alsace",
  "jura": "Savagnin, poulsard", "savoie": "Jacquère, mondeuse", "nantais": "Melon de Bourgogne", "anjou": "Chenin et cabernet franc", "touraine": "Chenin et cabernet franc",
  "centre-loire": "Sauvignon", "rive-gauche": "Cabernet sauvignon", "rive-droite": "Merlot", "bordeaux": "Merlot", "bergerac": "Merlot", "cahors": "Malbec, tannat, cépages du Sud-Ouest",
  "pyrenees": "Malbec, tannat, cépages du Sud-Ouest", "toulousain": "Malbec, tannat, cépages du Sud-Ouest", "rhone-nord": "Syrah", "rhone-sud": "Grenache et cépages méditerranéens",
  "rhone": "Grenache et cépages méditerranéens", "languedoc": "Grenache et cépages méditerranéens", "roussillon": "Grenache et cépages méditerranéens", "provence": "Grenache et cépages méditerranéens",
  "corse": "Nielluccio, sciaccarellu", "diois": "Clairette, muscat" };
// ce qu'il faut sentir, par sous-région (repris de la matrice, chapitre 10)
const NEZ = { "champagne": "Pomme, agrumes, brioche, pain grillé ; bulles fines, grande acidité", "alsace": "Riesling : citron, pierre à fusil. Gewurztraminer : litchi, rose",
  "chablis": "Citron, pomme verte, craie mouillée ; tranchant, salin", "cote-nuits": "Cerise, framboise, sous-bois", "cote-beaune": "Rouge : cerise, sous-bois. Blanc : beurre, noisette",
  "chalonnais": "Fruits rouges et noirs, tanins plus fermes qu'en Côte d'Or", "maconnais": "Fruits blancs, fleurs, rondeur", "beaujolais": "Fraise, banane ; crus : cerise, pivoine",
  "jura": "Vin jaune : noix, curry, pomme ; vif et oxydatif", "nantais": "Citron, iode, coquillage ; léger", "anjou": "Chenin : coing, miel, acidité vive", "touraine": "Chinon : framboise, poivron, crayon. Vouvray : coing, miel",
  "centre-loire": "Pamplemousse, buis, bourgeon de cassis, fumé", "rive-gauche": "Cassis, cèdre, mine de crayon ; tanins serrés", "rive-droite": "Prune, mûre, truffe ; rond et souple",
  "rhone-nord": "Mûre, violette, poivre noir, olive", "rhone-sud": "Fruits noirs cuits, garrigue, réglisse ; alcool élevé", "rhone": "Fruits rouges mûrs, épices",
  "languedoc": "Fruits noirs mûrs, garrigue, épices", "roussillon": "Fruits noirs, épices ; vins doux naturels", "provence": "Rosé : pêche, agrumes. Bandol : cuir, mûre, garrigue",
  "cahors": "Prune, mûre ; sombre et tannique", "pyrenees": "Madiran : tanins puissants. Jurançon : fruits exotiques, acidité" };
const VILLES = [["Paris", 2.35, 48.86], ["Reims", 4.03, 49.26], ["Strasbourg", 7.75, 48.58], ["Colmar", 7.36, 48.08], ["Dijon", 5.04, 47.32], ["Beaune", 4.84, 47.02], ["Mâcon", 4.83, 46.31],
  ["Lyon", 4.84, 45.76], ["Valence", 4.89, 44.93], ["Avignon", 4.81, 43.95], ["Montpellier", 3.88, 43.61], ["Perpignan", 2.9, 42.7], ["Marseille", 5.37, 43.3], ["Bordeaux", -0.58, 44.84],
  ["Toulouse", 1.44, 43.6], ["Nantes", -1.55, 47.22], ["Angers", -0.55, 47.47], ["Tours", 0.69, 47.39], ["Chambéry", 5.92, 45.57], ["Ajaccio", 8.74, 41.93], ["Bastia", 9.45, 42.7]];
let VCL = null, GEO = null, VC = null, mapMode = "region", mapSel = null, mapZoom = null, mapK = 1;
const opt = { app: true, fleuves: true, villes: true };
const fha = v => f0(v) + " ha";
async function carte() {
  const el = $("#vn-map"); if (!el) return;
  if (!GEO || !VC || !VCL) { try { [GEO, VC, VCL] = await Promise.all(["data/departements.geo.json", "data/vin_carte.json", "data/vin_climat.json"].map(u => fetch(u).then(r => r.json()))); } catch (e) { el.innerHTML = `<p class="muted">Carte indisponible.</p>`; return; } }
  if (!VC._ok) { // sens des anneaux : d3 attend l'extérieur dans le sens horaire ; un polygone inversé couvrirait toute la sphère
    VC.zones.forEach(z => { z.geometry.coordinates.forEach(poly => { if (d3.geoArea({ type: "Polygon", coordinates: poly }) > 2 * Math.PI) poly.forEach(r => r.reverse()); }); });
    VC._ok = true;
  }
  const S = VC.sousRegions, M = MODES[mapMode], col = id => M.c[M.k(S[id], id)] || "#999";
  const w = W(el), h = Math.round(Math.min(w * 0.95, 900)), narrow = w < 560;
  const fr = { type: "FeatureCollection", features: GEO.features.filter(f => !/^97/.test(f.properties.code)) };
  const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[6, 6], [w - 34, h - 6]], fr), path = d3.geoPath(proj);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`).style("touch-action", "none").style("cursor", "grab");
  const g = svg.append("g");
  g.append("g").selectAll("path").data(fr.features).join("path").attr("d", path).attr("fill", css("--soft")).attr("stroke", css("--line")).attr("stroke-width", .6).attr("vector-effect", "non-scaling-stroke");
  if (mapMode === "temperature") {
    const cid = "vn-clip-fr";
    svg.append("defs").append("clipPath").attr("id", cid).append("path").attr("d", path({ type: "FeatureCollection", features: fr.features }));
    const gt = g.append("g").attr("clip-path", `url(#${cid})`);
    VCL.mailles.forEach(([lo, la, z, gst, pl, ray]) => {
      const a = VCL.dx / 2, b = VCL.dy / 2, ring = [[lo - a, la - b], [lo + a, la - b], [lo + a, la + b], [lo - a, la + b], [lo - a, la - b]].map(p => proj(p));
      gt.append("path").attr("d", d3.line()(ring)).attr("fill", gstCl(gst)[3]).attr("stroke", gstCl(gst)[3]).attr("stroke-width", .5)
        .on("pointermove", e => tip(`<b>${f1(gst)} °C</b> en moyenne d'avril à octobre<br>${gstCl(gst)[2]}<br>Pluie d'avril à octobre : ${pl == null ? "–" : f0(pl) + " mm"}<br>Rayonnement : ${f1(ray)} MJ/m²/jour<br><span style="opacity:.75">Maille d'environ 50 km, altitude moyenne ${f0(z)} m</span>`, e))
        .on("pointerleave", untip);
    });
  }
  if (opt.fleuves) {
    const gf = g.append("g").attr("fill", "none").attr("stroke", "#60a5fa").attr("stroke-opacity", .8).attr("stroke-width", 1.1).attr("vector-effect", "non-scaling-stroke");
    VC.fleuves.forEach(f => f.l.forEach(l => gf.append("path").attr("d", d3.line()(l.map(p => proj(p)))).attr("vector-effect", "non-scaling-stroke")));
  }
  // zones délimitées
  const gz = g.append("g");
  VC.zones.forEach(z => {
    const id = z.properties.id, on = mapSel === id;
    gz.append("path").attr("d", path(z)).attr("fill", col(id)).attr("fill-opacity", mapMode === "temperature" ? .8 : mapSel && !on ? .35 : .9)
      .attr("stroke", on ? css("--ink") : col(id)).attr("stroke-width", on ? 1.6 : 1.2).attr("data-on", on ? 1 : null).attr("vector-effect", "non-scaling-stroke").style("cursor", "pointer")
      .on("pointermove", e => { const a = proche(e, id); tip(`<b>${S[id].nom}</b>${a ? `<br>${a.n} (${fha(a.ha)})` : ""}<br><span style="opacity:.75">${MODES[mapMode].l} : ${M.k(S[id], id)}</span>`, e); })
      .on("pointerleave", untip).on("click", () => { mapSel = on ? null : id; untip(); carte(); });
  });
  // Champagne : secteurs (pas de délimitation parcellaire dans le jeu INAO)
  VC.champagne.forEach(([n, lo, la]) => {
    const [x, y] = proj([lo, la]);
    g.append("circle").attr("cx", x).attr("cy", y).attr("r", 5).attr("data-r", 5).attr("fill", col("champagne")).attr("stroke", "#fff").attr("stroke-width", 1).attr("vector-effect", "non-scaling-stroke").attr("class", "vn-pt").style("cursor", "pointer")
      .on("pointermove", e => tip(`<b>Champagne : ${n}</b><br><span style="opacity:.75">secteur (aire non délimitée à la parcelle dans le jeu INAO)</span>`, e)).on("pointerleave", untip)
      .on("click", () => { mapSel = "champagne"; carte(); });
  });
  // villes
  const gv = g.append("g").attr("pointer-events", "none");
  if (opt.villes) VILLES.forEach(([n, lo, la]) => { const [x, y] = proj([lo, la]);
    gv.append("circle").attr("cx", x).attr("cy", y).attr("r", 2.5).attr("data-r", 2.5).attr("fill", css("--ink")).attr("class", "vn-pt");
    gv.append("text").attr("x", x).attr("y", y).attr("data-x", x).attr("data-y", y).attr("font-size", 10.5).attr("fill", css("--muted")).attr("class", "vn-lab").attr("paint-order", "stroke").attr("stroke", css("--bg")).attr("stroke-width", 3).text(n); });
  // noms d'appellations : plus on zoome, plus on en montre
  const ga = g.append("g").attr("pointer-events", "none");
  const drawApps = () => {
    ga.selectAll("*").remove(); if (!opt.app) return;
    const seuil = (narrow ? 9000 : 5000) / (mapK * mapK), placed = [];
    VC.appellations.forEach(a => {
      if (a.ha < seuil && !(mapSel && a.sz === mapSel && a.ha * 4 > seuil)) return;
      const [x, y] = proj([a.x, a.y]), fs = 11 / mapK, wd = a.n.length * fs * .52;
      if (placed.some(p => Math.abs(p[0] - x) < (p[2] + wd) / 2 && Math.abs(p[1] - y) < fs * 1.2)) return;
      placed.push([x, y, wd]);
      ga.append("text").attr("x", x).attr("y", y).attr("text-anchor", "middle").attr("font-size", fs).attr("font-weight", 600).attr("paint-order", "stroke")
        .attr("stroke", css("--bg")).attr("stroke-width", 2.6 / mapK).text(a.n.replace(/ ou .*/, ""));
    });
  };
  const rescale = k => { mapK = k; g.selectAll(".vn-pt").attr("r", function () { return +this.dataset.r / k; });
    g.selectAll(".vn-lab").attr("font-size", 10.5 / k).attr("stroke-width", 3 / k).attr("x", function () { return +this.dataset.x + 5 / k; }).attr("y", function () { return +this.dataset.y - 4 / k; });
    gz.selectAll("path").attr("stroke-width", function () { return this.dataset.on ? 1.6 : 1.2; }); drawApps(); };
  mapZoom = d3.zoom().scaleExtent([1, 14]).translateExtent([[0, 0], [w, h]]).on("zoom", e => { g.attr("transform", e.transform); if (Math.abs(e.transform.k - mapK) > .05) rescale(e.transform.k); })
    .on("start", () => svg.style("cursor", "grabbing")).on("end", () => svg.style("cursor", "grab"));
  svg.call(mapZoom).on("dblclick.zoom", null);
  const prev = el.__t; el.replaceChildren(svg.node());
  if (prev) svg.call(mapZoom.transform, prev); else rescale(1);
  svg.on("wheel.save mouseup.save touchend.save", () => { el.__t = d3.zoomTransform(svg.node()); });
  el.__zoomTo = id => { // centrer sur une sous-région
    const z = VC.zones.find(f => f.properties.id === id); if (!z) return;
    const [[x0, y0], [x1, y1]] = path.bounds(z), k = Math.min(10, .8 / Math.max((x1 - x0) / w, (y1 - y0) / h));
    const t = d3.zoomIdentity.translate(w / 2, h / 2).scale(k).translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
    svg.transition().duration(600).call(mapZoom.transform, t).on("end", () => { el.__t = t; });
  };
  function proche(e, id) { // appellation la plus proche du pointeur dans la sous-région
    const t = d3.zoomTransform(svg.node()), [px, py] = t.invert(d3.pointer(e, svg.node()));
    let best = null, bd = Infinity;
    VC.appellations.forEach(a => { if (a.sz !== id) return; const [x, y] = proj([a.x, a.y]), d = (x - px) ** 2 + (y - py) ** 2; if (d < bd) { bd = d; best = a; } });
    return best;
  }
  controles(); fiche(); tableauIci();
}
const VILLES_CMP = [["Brest", -4.49, 48.39, "non"], ["Caen", -0.37, 49.18, "non"], ["Rouen", 1.1, 49.44, "non"], ["Rennes", -1.68, 48.11, "non"], ["Paris", 2.35, 48.86, "disparu"],
  ["Limoges", 1.26, 45.83, "non"], ["Reims (Champagne)", 4.03, 49.25, "oui"], ["Dijon (Bourgogne)", 5.04, 47.32, "oui"], ["Colmar (Alsace)", 7.36, 48.08, "oui"], ["Nantes (Muscadet)", -1.55, 47.22, "oui"],
  ["Clermont-Ferrand (Côtes d'Auvergne)", 3.08, 45.78, "oui"], ["Bordeaux", -0.58, 44.84, "oui"], ["Montpellier (Languedoc)", 3.88, 43.61, "oui"]];
function tableauIci() {
  const el = $("#vn-ici-tab"); if (!el || !VCL) return;
  const pres = ([, x, y]) => VCL.mailles.reduce((b, m) => (m[0] - x) ** 2 + (m[1] - y) ** 2 < (b[0] - x) ** 2 + (b[1] - y) ** 2 ? m : b);
  const V = { oui: ["vignoble d'appellation", "#15803d"], non: ["pas de vignoble d'appellation", "#b91c1c"], disparu: ["vignoble disparu, IGP depuis 2020", "#b45309"] };
  el.innerHTML = `<div class="table-scroll"><table class="cmp-t ro-t"><thead><tr><th>Ville (maille la plus proche)</th><th>Vigne aujourd'hui</th><th>Température avril-oct.</th><th>Pluie avril-oct.</th><th>Rayonnement</th></tr></thead><tbody>${VILLES_CMP.map(v => { const m = pres(v), c = gstCl(m[3]);
    return `<tr><td><b>${v[0]}</b></td><td><span style="color:${V[v[3]][1]};font-weight:600">${V[v[3]][0]}</span></td><td><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${c[3]};margin-right:6px"></span>${f1(m[3])} °C</td><td>${m[4] == null ? "–" : f0(m[4]) + " mm"}</td><td>${f1(m[5])} MJ/m²/j</td></tr>`; }).join("")}</tbody></table></div>`;
}
function controles() {
  const C = $("#vn-map-ctl"); if (!C) return;
  const btn = (on, attrs, txt) => `<button type="button" ${attrs} style="border:1px solid ${on ? "var(--ink)" : "var(--line)"};background:${on ? "var(--ink)" : "transparent"};color:${on ? "var(--bg)" : "inherit"};border-radius:999px;padding:6px 12px;min-height:34px;cursor:pointer;font:inherit;font-size:.82rem">${txt}</button>`;
  C.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="muted" style="font-size:.82rem">Colorer par :</span>${Object.entries(MODES).map(([k, m]) => btn(mapMode === k, `data-mode="${k}"`, m.l)).join("")}</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px"><span class="muted" style="font-size:.82rem">Afficher :</span>${[["app", "Appellations"], ["fleuves", "Fleuves"], ["villes", "Villes"]].map(([k, l]) => btn(opt[k], `data-opt="${k}"`, (opt[k] ? "✓ " : "") + l)).join("")}
    <span style="flex:1"></span>${btn(false, 'data-z="in" aria-label="Zoomer"', "+")}${btn(false, 'data-z="out" aria-label="Dézoomer"', "−")}${btn(false, 'data-z="reset"', "France entière")}</div>`;
  C.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { mapMode = b.dataset.mode; carte(); });
  C.querySelectorAll("[data-opt]").forEach(b => b.onclick = () => { opt[b.dataset.opt] = !opt[b.dataset.opt]; carte(); });
  C.querySelectorAll("[data-z]").forEach(b => b.onclick = () => {
    const s = d3.select("#vn-map svg"); if (!mapZoom || s.empty()) return;
    const z = b.dataset.z; if (z === "reset") { mapSel = null; $("#vn-map").__t = null; carte(); return; }
    s.transition().duration(300).call(mapZoom.scaleBy, z === "in" ? 1.8 : 1 / 1.8).on("end", () => { $("#vn-map").__t = d3.zoomTransform(s.node()); });
  });
  const L = $("#vn-map-legend"); if (!L) return;
  const M = MODES[mapMode], present = new Set(Object.keys(VC.sousRegions).map(id => M.k(VC.sousRegions[id], id)));
  L.innerHTML = (mapMode === "temperature" ? GST.map(([, , l, c]) => `<span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c};border:0;opacity:1"></i>${l}</span>`).join("") : "") + Object.entries(M.c).filter(([l]) => present.has(l)).map(([l, c]) => `<span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c};border:0;opacity:1"></i>${l}</span>`).join("")
    + (opt.fleuves ? `<span><i style="border-top:2px solid #60a5fa;width:16px;opacity:1"></i>Fleuves</span>` : "");
}
function fiche() {
  const F = $("#vn-map-fiche"); if (!F) return;
  if (!mapSel) { F.innerHTML = `<p style="margin:0 0 6px"><b>Mode d'emploi</b></p><ul style="margin:0;padding-left:1.1em"><li>Cliquer sur une zone pour sa fiche : cépages, géologie, climat, appellations.</li><li>Molette ou pincement pour zoomer ; les noms des appellations apparaissent en zoomant.</li><li>Changer la couleur : région, cépage, géologie, climat.</li></ul>
    <p class="muted" style="margin:8px 0 0;font-size:.8rem">${VC.appellations.length} appellations délimitées à la parcelle, regroupées en ${VC.zones.length} sous-régions.</p>`; return; }
  const s = VC.sousRegions[mapSel], apps = VC.appellations.filter(a => a.sz === mapSel);
  F.innerHTML = `<p style="margin:0 0 4px"><b style="font-size:1.05rem">${s.nom}</b></p><p class="muted" style="margin:0 0 8px;font-size:.82rem">${s.region}</p>
    <ul style="margin:0;padding-left:1.1em">
      <li><b>Cépages</b> : ${s.cepages}</li>
      <li><b>Géologie</b> : ${s.geol}</li>
      <li><b>Climat</b> : <span style="color:${CL[s.climat][1]};font-weight:600">${CL[s.climat][0]}</span></li>
      ${NEZ[mapSel] ? `<li><b>Ce qu'il faut sentir</b> : ${NEZ[mapSel]}</li>` : ""}</ul>
    ${apps.length ? `<p style="margin:10px 0 4px"><b>${apps.length} appellation${apps.length > 1 ? "s" : ""}</b> <span class="muted" style="font-size:.8rem">(surface délimitée)</span></p>
    <p style="margin:0;font-size:.85rem;line-height:1.6">${apps.slice(0, 24).map(a => `${a.n.replace(/ ou .*/, "")} <span class="muted">${fha(a.ha)}</span>`).join(" · ")}${apps.length > 24 ? ` · <span class="muted">et ${apps.length - 24} autres</span>` : ""}</p>` : `<p class="muted" style="margin:10px 0 0;font-size:.85rem">Pas de délimitation parcellaire publiée dans le jeu de l'INAO : secteurs indiqués par des points.</p>`}
    <p style="margin:10px 0 0"><button type="button" id="vn-zoomto" style="border:1px solid var(--line);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;min-height:34px;cursor:pointer;font:inherit;font-size:.82rem">Zoomer sur cette zone</button></p>`;
  const b = $("#vn-zoomto"); if (b) b.onclick = () => $("#vn-map").__zoomTo?.(mapSel);
}

/* ---------------------------------------------------------------- 11 et 12. la matrice reliée et la carte des styles */
// un vin typique par ligne : [nom, sous-région (carte), climat, sol (clé GEOL), cépage (catégorie de la carte), cépage écrit, élevage, fraîcheur 1-5, corps 1-5, ce qu'on sent, type]
const VINS = [
  ["Champagne", "champagne", "frais", "craie", "Pinot noir et chardonnay", "chardonnay, pinot noir, meunier", "2ᵉ fermentation en bouteille, sur lies", 4.9, 1.6, "Pomme, agrumes, brioche", "eff"],
  ["Muscadet", "nantais", "frais", "schiste", "Melon de Bourgogne", "melon de Bourgogne", "Sur lies, en cuve", 4.7, 1.2, "Citron, iode, coquillage", "bl"],
  ["Chablis", "chablis", "frais", "calcaire", "Chardonnay", "chardonnay", "Cuve inox", 4.5, 2.0, "Citron, pomme verte, craie mouillée", "bl"],
  ["Sancerre", "centre-loire", "frais", "calcaire", "Sauvignon", "sauvignon blanc", "Cuve inox", 4.4, 2.2, "Pamplemousse, buis, fumé", "bl"],
  ["Riesling d'Alsace", "alsace", "frais", "mosaique", "Riesling et cépages d'Alsace", "riesling", "Grands foudres anciens", 4.3, 2.6, "Citron, pierre à fusil", "bl"],
  ["Vin jaune (Jura)", "jura", "frais", "marne", "Savagnin, poulsard", "savagnin", "6 ans en fût sous voile de levures", 4.0, 3.4, "Noix, curry, pomme", "bl"],
  ["Côte de Nuits rouge", "cote-nuits", "frais", "calcaire", "Pinot noir et chardonnay", "pinot noir", "Fût, en partie neuf", 3.85, 3.05, "Cerise, framboise, sous-bois", "rg"],
  ["Meursault", "cote-beaune", "frais", "calcaire", "Chardonnay", "chardonnay", "Fût, malolactique", 3.3, 3.6, "Beurre, noisette, vanille", "bl"],
  ["Vouvray", "touraine", "inter", "tuffeau", "Chenin et cabernet franc", "chenin", "Cuve ou vieux foudre", 4.15, 2.85, "Coing, miel, cire", "bl"],
  ["Chinon", "touraine", "inter", "tuffeau", "Chenin et cabernet franc", "cabernet franc", "Cuve ou vieux foudre", 3.6, 2.5, "Framboise, poivron, crayon", "rg"],
  ["Mercurey", "chalonnais", "inter", "calcaire", "Pinot noir et chardonnay", "pinot noir", "Fût", 3.5, 3.2, "Fruits rouges et noirs", "rg"],
  ["Beaujolais", "beaujolais", "inter", "granite", "Gamay", "gamay", "Macération semi-carbonique", 3.8, 1.8, "Fraise, banane, bonbon", "rg"],
  ["Médoc", "rive-gauche", "inter", "graves", "Cabernet sauvignon", "cabernet sauvignon, merlot", "Barrique, souvent neuve", 3.1, 4.1, "Cassis, cèdre, mine de crayon", "rg"],
  ["Saint-Émilion", "rive-droite", "inter", "argile", "Merlot", "merlot, cabernet franc", "Barrique", 2.7, 3.8, "Prune, mûre, truffe", "rg"],
  ["Côte-Rôtie", "rhone-nord", "chaud", "granite", "Syrah", "syrah", "Fût", 3.0, 3.9, "Mûre, violette, poivre noir", "rg"],
  ["Cahors", "cahors", "chaud", "calcaire", "Malbec, tannat, cépages du Sud-Ouest", "malbec", "Fût", 2.6, 4.2, "Prune, mûre", "rg"],
  ["Madiran", "pyrenees", "chaud", "argile", "Malbec, tannat, cépages du Sud-Ouest", "tannat", "Fût", 2.8, 4.8, "Fruits noirs ; tanins très puissants", "rg"],
  ["Provence rosé", "provence", "chaud", "calcaire", "Grenache et cépages méditerranéens", "grenache, cinsault", "Cuve, pressurage direct", 3.4, 1.7, "Pêche, agrumes, groseille", "ro"],
  ["Bandol rouge", "provence", "chaud", "calcaire", "Grenache et cépages méditerranéens", "mourvèdre", "Foudre, 18 mois au moins", 2.4, 4.3, "Cuir, mûre, garrigue", "rg"],
  ["Châteauneuf-du-Pape", "rhone-sud", "tchaud", "galets", "Grenache et cépages méditerranéens", "grenache, syrah, mourvèdre", "Cuve, foudre", 1.7, 4.6, "Fruits noirs cuits, garrigue", "rg"],
  ["Languedoc rouge", "languedoc", "tchaud", "calcaire", "Grenache et cépages méditerranéens", "grenache, syrah, carignan", "Cuve ou fût", 1.9, 4.0, "Fruits noirs mûrs, épices", "rg"]];
const ORDRE_CL = { frais: 0, inter: 1, chaud: 2, tchaud: 3 };
const TYPE = { eff: "effervescent", bl: "blanc", ro: "rosé", rg: "rouge" };
let triMat = "climat", selVin = null;
const tint = (c, a) => c + Math.round(a * 255).toString(16).padStart(2, "0");
function puce(lab, c) { return `<span style="display:inline-flex;align-items:center;gap:6px;background:${tint(c, .16)};border-radius:6px;padding:3px 8px;font-size:.8rem;line-height:1.25"><i style="width:9px;height:9px;border-radius:50%;background:${c};flex:none"></i>${lab}</span>`; }
function jauge(v, c) { const p = Math.round((v - 1) / 4 * 100); return `<span style="display:inline-block;width:72px;height:8px;border-radius:4px;background:var(--line);vertical-align:middle;position:relative"><span style="position:absolute;left:0;top:0;bottom:0;width:${p}%;border-radius:4px;background:${c}"></span></span>`; }
function matrice() {
  const el = $("#vn-mat"); if (!el) return;
  const tris = { climat: ["Climat (nord → sud)", (a, b) => ORDRE_CL[a[2]] - ORDRE_CL[b[2]] || b[7] - a[7]], fraicheur: ["Fraîcheur", (a, b) => b[7] - a[7]], corps: ["Corps", (a, b) => a[8] - b[8]],
    cepage: ["Cépage", (a, b) => a[4].localeCompare(b[4]) || ORDRE_CL[a[2]] - ORDRE_CL[b[2]]], sol: ["Sol", (a, b) => GEOL[a[3]][0].localeCompare(GEOL[b[3]][0])] };
  const rows = [...VINS].sort(tris[triMat][1]);
  const bt = (k, l) => `<button type="button" data-tri="${k}" style="border:1px solid ${triMat === k ? "var(--ink)" : "var(--line)"};background:${triMat === k ? "var(--ink)" : "transparent"};color:${triMat === k ? "var(--bg)" : "inherit"};border-radius:999px;padding:6px 12px;min-height:34px;cursor:pointer;font:inherit;font-size:.82rem">${l}</button>`;
  const th = "padding:6px 8px;text-align:left;font-size:.72rem;font-weight:600;color:var(--muted)";
  const grp = (t, sub, n, c) => `<th colspan="${n}" style="padding:8px;text-align:left;border-bottom:3px solid ${c};font-size:.8rem"><b>${t}</b> <span style="font-weight:400;color:var(--muted)">${sub}</span></th>`;
  el.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px"><span class="muted" style="font-size:.82rem">Trier par :</span>${Object.entries(tris).map(([k, [l]]) => bt(k, l)).join("")}</div>
  <div class="table-scroll"><table style="border-collapse:separate;border-spacing:0;width:100%;min-width:860px;font-size:.84rem">
    <thead><tr><th></th>${grp("Le lieu", "on le subit", 2, "#2563eb")}${grp("Le choix", "l'homme", 2, "#a16207")}${grp("Le verre", "le résultat", 3, "#9f1239")}</tr>
    <tr><th style="${th}">Vin typique</th><th style="${th}">Climat</th><th style="${th}">Sol</th><th style="${th}">Cépage</th><th style="${th}">Élevage</th><th style="${th}">Fraîcheur</th><th style="${th}">Corps</th><th style="${th}">Ce qu'on sent</th></tr></thead>
    <tbody>${rows.map(r => { const [n, sz, cl, geo, cat, cep, el2, fr, co, nez, ty] = r, on = selVin === n, c = CL[cl][1];
      return `<tr data-vin-row="${n}" style="cursor:pointer;background:${on ? tint(c, .14) : "transparent"};outline:${on ? "2px solid " + c : "none"};outline-offset:-2px">
        <td style="padding:7px 8px;border-bottom:1px solid var(--line);white-space:nowrap"><b>${n}</b><br><span class="muted" style="font-size:.74rem">${TYPE[ty]} · <a href="#vin" data-carte="${sz}" title="Voir sur la carte" style="font-size:.74rem">carte</a></span></td>
        <td style="padding:7px 8px;border-bottom:1px solid var(--line)">${puce(CL[cl][0].replace(/ \(.*/, ""), c)}</td>
        <td style="padding:7px 8px;border-bottom:1px solid var(--line)">${puce(GEOL[geo][0].replace(/ \(.*/, ""), GEOL[geo][1])}</td>
        <td style="padding:7px 8px;border-bottom:1px solid var(--line)">${puce(cep, MODES.cepage.c[cat] || "#999")}</td>
        <td style="padding:7px 8px;border-bottom:1px solid var(--line);font-size:.78rem;color:var(--muted);max-width:170px">${el2}</td>
        <td style="padding:7px 8px;border-bottom:1px solid var(--line);white-space:nowrap">${jauge(fr, "#2563eb")}</td>
        <td style="padding:7px 8px;border-bottom:1px solid var(--line);white-space:nowrap">${jauge(co, "#9f1239")}</td>
        <td style="padding:7px 8px;border-bottom:1px solid var(--line);font-size:.8rem;max-width:200px">${nez}</td></tr>`; }).join("")}</tbody></table></div>`;
  el.querySelectorAll("[data-tri]").forEach(b => b.onclick = () => { triMat = b.dataset.tri; matrice(); });
  el.querySelectorAll("[data-vin-row]").forEach(tr => tr.onclick = e => { if (e.target.closest("a")) return; selVin = selVin === tr.dataset.vinRow ? null : tr.dataset.vinRow; matrice(); styles(); });
}
// chemins : un même cépage, du frais au chaud
const CHEMINS = [["Pinot noir", "#9f1239", ["Champagne", "Côte de Nuits rouge", "Mercurey"]], ["Chardonnay", "#ca8a04", ["Chablis", "Meursault"]],
  ["Syrah", "#4c1d95", ["Côte-Rôtie", "Languedoc rouge"]]];
// exceptions expliquées : [vin, numéro, explication]
const NOTES = [["Beaujolais", 1, "Beaujolais : climat intermédiaire, mais le gamay et la macération semi-carbonique donnent un vin léger, peu tannique."],
  ["Madiran", 2, "Madiran : le tannat est le cépage le plus tannique de France ; le corps dépasse ce que le climat prévoit."],
  ["Provence rosé", 3, "Rosé de Provence : climat chaud, mais le jus quitte les peaux en quelques heures ; ni tanins ni lourdeur."],
  ["Meursault", 4, "Meursault : même cépage et même climat que Chablis à peu près, mais le fût et la malolactique ajoutent du gras."]];
let voirChemins = true;
function styles() {
  const el = $("#vn-carte-styles"); if (!el) return;
  const w = Math.min(W(el), 900), narrow = w < 560, h = narrow ? 680 : 520, m = { t: 20, r: 20, b: 46, l: 46 };
  const x = d3.scaleLinear([5.2, 1.3], [m.l, w - m.r]), y = d3.scaleLinear([0.8, 5.2], [m.t, h - m.b]);
  const pos = Object.fromEntries(VINS.map(v => [v[0], [x(v[7]), y(v[8])]]));
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  // la diagonale du climat : quatre bandes colorées, perpendiculaires à la direction frais → chaud
  const D = svg.append("defs").append("linearGradient").attr("id", "vn-grad2").attr("x1", "0").attr("y1", "0").attr("x2", "1").attr("y2", "1");
  [["frais", 0], ["inter", .38], ["chaud", .64], ["tchaud", 1]].forEach(([k, o]) => D.append("stop").attr("offset", o).attr("stop-color", CL[k][1]).attr("stop-opacity", .13));
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("rx", 8).attr("fill", "url(#vn-grad2)");
  svg.append("defs").html(`<marker id="vn-fl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${css("--muted")}"></path></marker>`);
  svg.append("line").attr("x1", x(4.9)).attr("y1", y(1.05)).attr("x2", x(1.6)).attr("y2", y(5.05)).attr("stroke", css("--muted")).attr("stroke-width", 1.5).attr("stroke-dasharray", "6 5").attr("marker-end", "url(#vn-fl)").attr("opacity", .6);
  svg.append("text").attr("x", x(2.05)).attr("y", y(5.05) - 8).attr("text-anchor", "end").attr("font-size", 12).attr("font-weight", 600).attr("fill", css("--muted")).text("plus de chaleur");
  const ax = (x0, y0, rot, a, b, c) => { const g = svg.append("g").attr("transform", `translate(${x0},${y0})${rot ? " rotate(-90)" : ""}`).attr("font-size", 12).attr("fill", css("--muted"));
    const L = rot ? (h - m.t - m.b) / 2 : (w - m.l - m.r) / 2;
    g.append("text").attr("x", -L).attr("text-anchor", "start").text(a); g.append("text").attr("text-anchor", "middle").attr("font-weight", 600).text(b); g.append("text").attr("x", L).attr("text-anchor", "end").text(c); };
  ax((m.l + w - m.r) / 2, h - 12, false, "← vif, tendu", "fraîcheur", "plat, mûr →");
  ax(16, (m.t + h - m.b) / 2, true, "← puissant", "corps", "léger →");
  if (voirChemins) CHEMINS.forEach(([n, c, vs]) => {
    svg.append("path").attr("d", d3.line().curve(d3.curveCatmullRom)(vs.map(v => pos[v]))).attr("fill", "none").attr("stroke", c).attr("stroke-width", 3).attr("opacity", .55).attr("marker-end", "url(#vn-fl)");
  });
  VINS.forEach(([n, , cl, , , cep, , , , nez, ty]) => {
    const [px, py] = pos[n], on = selVin === n, dim = selVin && !on, note = NOTES.find(t => t[0] === n);
    const g = svg.append("g").attr("opacity", dim ? .35 : 1).style("cursor", "pointer")
      .on("pointermove", e => tip(`<b>${n}</b> (${TYPE[ty]})<br>${CL[cl][0]}<br>${cep}<br><span style="opacity:.75">${nez}</span>`, e)).on("pointerleave", untip)
      .on("click", () => { selVin = on ? null : n; untip(); styles(); matrice(); });
    g.append("circle").attr("cx", px).attr("cy", py).attr("r", on ? 9 : 7).attr("fill", CL[cl][1]).attr("stroke", on ? css("--ink") : "#fff").attr("stroke-width", on ? 2.5 : 1.5);
    if (ty === "eff" || ty === "ro" || ty === "bl") g.append("circle").attr("cx", px).attr("cy", py).attr("r", 2.6).attr("fill", "#fff"); // point blanc au centre : vin blanc, rosé ou effervescent
    const right = !["Riesling d'Alsace", "Vouvray", "Côte de Nuits rouge", "Rhône sud", "Châteauneuf-du-Pape"].includes(n) && px < w - 140;
    g.append("text").attr("x", px + (right ? 11 : -11)).attr("y", py).attr("dy", ".35em").attr("text-anchor", right ? "start" : "end").attr("font-size", narrow ? 10.5 : 12)
      .attr("font-weight", on ? 700 : 500).attr("paint-order", "stroke").attr("stroke", css("--bg") || "#fff").attr("stroke-width", 3).text(n);
    if (note) { const nx = px + (right ? -12 : 12), ny = py - 13;
      g.append("circle").attr("cx", nx).attr("cy", ny).attr("r", 8.5).attr("fill", "#1a1a1f").attr("stroke", "#fff").attr("stroke-width", 1.2);
      g.append("text").attr("x", nx).attr("y", ny).attr("dy", ".35em").attr("text-anchor", "middle").attr("font-size", 10.5).attr("font-weight", 700).style("fill", "#fff").text(note[1]); }
  });
  el.replaceChildren(svg.node());
  const L = $("#vn-carte-styles-legend");
  if (L) {
    L.innerHTML = `<span class="muted">Couleur = climat :</span>` + Object.values(CL).map(([l, c]) => `<span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${c};border:0;opacity:1"></i>${l.replace(/ \(.*/, "")}</span>`).join("")
      + `<span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#94a3b8;border:0;opacity:1;box-shadow:inset 0 0 0 3.5px #94a3b8, inset 0 0 0 6px #fff"></i>point blanc au centre : blanc, rosé, effervescent</span>`
      + `<button type="button" id="vn-chemins" style="border:1px solid var(--line);background:transparent;color:inherit;border-radius:999px;padding:4px 10px;cursor:pointer;font:inherit;font-size:.8rem">${voirChemins ? "Masquer" : "Afficher"} les chemins de cépages</button>`
      + (voirChemins ? CHEMINS.map(([n, c, vs]) => `<span><i style="border-top:3px solid ${c};width:18px;opacity:.8"></i>${n} : ${vs.join(" → ")}</span>`).join("") : "");
    $("#vn-chemins").onclick = () => { voirChemins = !voirChemins; styles(); };
  }
  const N = $("#vn-styles-notes"); if (N) N.innerHTML = NOTES.map(([, k, t]) => `<li><b style="display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#1a1a1f;color:#fff;font-size:.72rem;margin-right:6px">${k}</b>${t}</li>`).join("");
}

/* ---------------------------------------------------------------- 4. alcool minimum des appellations, du nord au sud */
// [appellation, latitude (centre de l'aire INAO), degré naturel minimum (%), couleur de référence, classe de climat, texte]
const ALC = [["Champagne", 48.80, 9, "eff", "frais", "vin de base, 143 g/L de sucre"], ["Alsace (riesling)", 48.11, 10.5, "bl", "frais", "168 g/L"], ["Chablis", 47.80, 10, "bl", "frais", "161 g/L"],
  ["Sancerre", 47.36, 10.5, "bl", "frais", "blanc 170 g/L"], ["Muscadet Sèvre et Maine", 47.22, 10, "bl", "frais", ""], ["Chinon", 47.16, 10.5, "rg", "inter", "rouge 180 g/L"],
  ["Mercurey", 46.83, 10.5, "rg", "inter", "rouge 180 g/L"], ["Beaujolais", 45.96, 10, "rg", "inter", "rouge 171 g/L"], ["Côte-Rôtie", 45.49, 10.5, "rg", "chaud", "171 g/L"],
  ["Pauillac", 45.21, 11, "rg", "inter", "180 à 189 g/L"], ["Côtes du Rhône (nord)", 44.90, 10.5, "rg", "chaud", ""], ["Côtes du Rhône (sud)", 44.14, 11, "rg", "tchaud", ""],
  ["Gigondas", 44.14, 12.5, "rg", "tchaud", "rouge, 202 à 210 g/L"], ["Madiran", 43.49, 11.5, "rg", "chaud", "tannat 198 g/L"], ["Bandol", 43.15, 12, "rg", "chaud", "rouge 207 g/L"]];
function alcool() {
  const el = $("#vn-alcool"); if (!el) return;
  const w = Math.min(W(el), 860), narrow = w < 560, h = 420, m = { t: 16, r: narrow ? 12 : 230, b: 40, l: 54 };
  const x = d3.scaleLinear([8.5, 13], [m.l, w - m.r]), y = d3.scaleLinear([43, 49.1], [h - m.b, m.t]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(x.ticks(9)).join("line").attr("x1", x).attr("x2", x).attr("y1", m.t).attr("y2", h - m.b);
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(narrow ? 5 : 9).tickFormat(v => f1(v).replace(",0", "") + " %"));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(v => v + "° N")).call(g => g.select(".domain").remove());
  svg.append("text").attr("x", (m.l + w - m.r) / 2).attr("y", h - 6).attr("text-anchor", "middle").attr("font-size", 12).style("fill", css("--muted")).text("degré naturel minimum imposé par l'appellation");
  // tendance : régression linéaire simple degré ~ latitude
  const n = ALC.length, mx = d3.mean(ALC, d => d[1]), my = d3.mean(ALC, d => d[2]);
  const pente = d3.sum(ALC, d => (d[1] - mx) * (d[2] - my)) / d3.sum(ALC, d => (d[1] - mx) ** 2), b0 = my - pente * mx;
  svg.append("line").attr("x1", x(b0 + pente * 49)).attr("y1", y(49)).attr("x2", x(b0 + pente * 43.1)).attr("y2", y(43.1)).attr("stroke", css("--muted")).attr("stroke-dasharray", "5 4").attr("stroke-width", 1.5);
  svg.append("text").attr("x", x(b0 + pente * 48.7) + 10).attr("y", y(48.7)).attr("font-size", 11.5).style("fill", css("--muted"))
    .text(`tendance : +${f1(-pente)} point par degré de latitude vers le sud`);
  ALC.forEach(([nom, lat, v, ty, cl, txt]) => {
    const px = x(v), py = y(lat);
    const g = svg.append("g").on("pointermove", e => tip(`<b>${nom}</b><br>${f1(v)} % minimum${txt ? `<br>${txt} de sucre minimum` : ""}<br>${CL[cl][0]}`, e)).on("pointerleave", untip);
    g.append("circle").attr("cx", px).attr("cy", py).attr("r", 7).attr("fill", CL[cl][1]).attr("stroke", "#fff").attr("stroke-width", 1.5);
    if (ty !== "rg") g.append("circle").attr("cx", px).attr("cy", py).attr("r", 2.6).attr("fill", "#fff");
    const o = { "Muscadet Sèvre et Maine": [-11, 0, "end"], "Sancerre": [11, -8], "Chinon": [11, 5], "Côtes du Rhône (sud)": [-11, 0, "end"], "Chablis": [-11, 0, "end"], "Beaujolais": [-11, 0, "end"] }[nom] || [11, 0];
    if (!narrow) g.append("text").attr("x", px + o[0]).attr("y", py + o[1]).attr("text-anchor", o[2] || "start").attr("dy", ".35em").attr("font-size", 11.5).attr("paint-order", "stroke").attr("stroke", css("--bg") || "#fff").attr("stroke-width", 3).text(nom);
  });
  el.replaceChildren(svg.node());
  const L = $("#vn-alcool-legend"); if (L) L.innerHTML = Object.values(CL).map(([l, c]) => `<span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${c};border:0;opacity:1"></i>${l.replace(/ \(.*/, "")}</span>`).join("")
    + `<span>point blanc au centre : vin blanc ou effervescent ; sinon rouge</span>` + (narrow ? `<span>Survolez un point pour son nom.</span>` : "");
}

/* ---------------------------------------------------------------- 5. la bière, étape par étape */
function biereFlux() {
  const el = $("#vn-biere-flux"); if (!el) return;
  const E = [["Trempe", "on mouille l'orge", "#65a30d"], ["Germination", "4-5 jours : le grain fabrique ses enzymes", "#65a30d"], ["Touraillage", "on sèche : c'est le malt", "#a16207"],
    ["Empâtage", "malt + eau chaude : l'amidon devient sucre", "#ca8a04"], ["Ébullition", "avec le houblon : amertume, arômes", "#15803d"], ["Fermentation", "la levure : sucre → alcool + CO₂", "#2563eb"], ["Garde", "quelques semaines", "#475569"]];
  const w = W(el), narrow = w < 640;
  if (narrow) { el.innerHTML = `<ol style="margin:6px 0 10px;padding-left:1.3em">${E.map(([a, b, c]) => `<li><b style="color:${c}">${a}</b> : ${b}</li>`).join("")}</ol>`; return; }
  const h = 150, x = d3.scalePoint(d3.range(E.length), [60, w - 60]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("text").attr("x", (x(0) + x(2)) / 2).attr("y", 18).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", 700).style("fill", "#a16207").text("MALTAGE (malterie)");
  svg.append("text").attr("x", (x(3) + x(6)) / 2).attr("y", 18).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", 700).style("fill", "#2563eb").text("BRASSAGE (brasserie)");
  svg.append("line").attr("x1", (x(2) + x(3)) / 2).attr("x2", (x(2) + x(3)) / 2).attr("y1", 6).attr("y2", h - 6).attr("stroke", css("--line")).attr("stroke-dasharray", "4 4");
  svg.append("path").attr("d", d3.line()(E.map((_, i) => [x(i), 60]))).attr("stroke", css("--line")).attr("stroke-width", 3).attr("fill", "none");
  E.forEach(([a, b, c], i) => {
    svg.append("circle").attr("cx", x(i)).attr("cy", 60).attr("r", 9).attr("fill", c);
    svg.append("text").attr("x", x(i)).attr("y", 90).attr("text-anchor", "middle").attr("font-size", 12.5).attr("font-weight", 700).text(a);
    const mots = b.split(" "), mid = Math.ceil(mots.length / 2);
    [mots.slice(0, mid).join(" "), mots.slice(mid).join(" ")].forEach((l, k) => svg.append("text").attr("x", x(i)).attr("y", 107 + k * 14).attr("text-anchor", "middle").attr("font-size", 10.5).style("fill", css("--muted")).text(l));
  });
  el.replaceChildren(svg.node());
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
  [baie, cycle, jones, alcool, maturation, frise, matrice, styles, flux, biereFlux].forEach(f => { try { f(); } catch (e) { console.error(f.name, e); } });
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
