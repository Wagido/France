/* Article « La cuisine expliquée à un ingénieur » (brouillon) : thermomètre, carte des cuissons, arbre des sauces, parcours d'exercices */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();

/* ---------------------------------------------------------------- 2. le thermomètre de la cuisine */
// [température °C, ligne, texte court, détail, sourcé ?]
const THERMO = [
  [60, "Œuf", "blanc qui prend", "Le blanc d'œuf commence à prendre vers 60 °C (INRAE).", 1],
  [63, "Œuf", "ovotransferrine", "La protéine la plus sensible du blanc se dénature vers 63 °C : jaune encore coulant, blanc tendre (INRAE).", 1],
  [70, "Œuf", "ferme", "Le blanc atteint sa fermeté maximale au-delà de 70 °C (INRAE).", 1],
  [85, "Œuf", "ovalbumine", "La protéine principale du blanc (plus de la moitié) se dénature vers 85 °C : blanc caoutchouteux si on insiste (INRAE).", 1],
  [70, "Viande", "−21 % de poids", "Cuite 30 min à 70 °C, une viande perd 21,5 % de son poids, surtout de l'eau (INRAE).", 1],
  [100, "Viande", "−31 %", "À 100 °C : 31,5 % de pertes (INRAE).", 1],
  [140, "Viande", "−58 %", "À 140 °C : 58,2 % de pertes : la viande sèche (INRAE).", 1],
  [100, "Eau", "ébullition", "Tant qu'un aliment contient de l'eau libre, sa surface ne dépasse guère 100 °C : on ne brunit pas dans l'eau.", 0],
  [140, "Sucres", "brunissement", "Au-delà de 140 °C environ, sucres et protéines réagissent (réactions de Maillard) : croûte, arômes grillés. Ordre de grandeur.", 0],
  [170, "Sucres", "caramel", "Le sucre de table seul caramélise vers 160 à 180 °C. Ordre de grandeur.", 0]];
function thermo() {
  const el = $("#cu-thermo"); if (!el) return;
  const w = W(el), narrow = w < 560, L = ["Œuf", "Viande", "Eau", "Sucres"], rh = narrow ? 58 : 64, m = { t: 10, r: 16, b: 34, l: narrow ? 56 : 74 }, h = m.t + m.b + L.length * rh;
  const x = d3.scaleLinear([40, 190], [m.l, w - m.r]), y = l => m.t + L.indexOf(l) * rh + rh / 2;
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  // fond : du tiède au très chaud
  const g = svg.append("defs").append("linearGradient").attr("id", "cu-grad");
  [["#dbeafe", 0], ["#fef3c7", .45], ["#fecaca", 1]].forEach(([c, o]) => g.append("stop").attr("offset", o).attr("stop-color", c));
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("rx", 8).attr("fill", "url(#cu-grad)").attr("opacity", .55);
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(narrow ? 5 : 8).tickFormat(v => v + " °C"));
  L.forEach(l => {
    svg.append("text").attr("x", m.l - 8).attr("y", y(l)).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", 12.5).attr("font-weight", 650).text(l);
    svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(l)).attr("y2", y(l)).attr("stroke", css("--line"));
  });
  const rang = {};
  [...THERMO].sort((a, b) => a[0] - b[0]).forEach(r => { rang[r[2]] = (rang[r[1]] = (rang[r[1]] ?? -1) + 1); });
  THERMO.forEach(([t, l, court, det, src]) => {
    const px = x(t), py = y(l), n = rang[court];
    const gp = svg.append("g").style("cursor", "help").on("pointermove", e => tip(`<b>${t} °C · ${l}</b><br>${det}`, e)).on("pointerleave", untip);
    gp.append("circle").attr("cx", px).attr("cy", py).attr("r", 7).attr("fill", src ? css("--ink") : css("--surface") || "#fff").attr("stroke", css("--ink")).attr("stroke-width", 1.8).attr("stroke-dasharray", src ? null : "2 2");
    if (!narrow) gp.append("text").attr("x", px).attr("y", py + (n % 2 ? 22 : -13)).attr("text-anchor", "middle").attr("font-size", 10.5).style("fill", css("--muted")).text(court);
  });
  el.replaceChildren(svg.node());
}

/* ---------------------------------------------------------------- 3. la carte des cuissons */
// [mode, température du milieu (min, max) °C, humidité 0 (sec) à 1 (dans l'eau), ce que ça fait]
const MODES = [["Sous vide", 55, 70, .86, "Température exacte, longue durée : tendreté, pas de croûte"], ["Pocher", 70, 95, 1, "Dans un liquide sous l'ébullition : œufs, poissons, volaille"],
  ["Bouillir", 98, 100, 1, "Rapide pour les légumes et les pâtes ; dur pour les protéines"], ["Vapeur", 100, 100, .8, "Doux, garde la forme et la couleur des légumes"],
  ["Braiser, mijoter", 90, 100, .65, "Saisir puis cuire longtemps à couvert : le collagène fond en gélatine"],
  ["Rôtir au four", 160, 230, .25, "Air chaud et sec : croûte dehors, cuisson lente dedans"], ["Sauter, poêler", 160, 220, .15, "Contact du métal chaud et d'un peu de gras : croûte rapide"],
  ["Frire", 160, 190, .05, "Bain d'huile : l'eau de surface s'évapore d'un coup, croûte croustillante"], ["Griller", 200, 300, 0, "Rayonnement intense : croûte marquée, cœur parfois cru"]];
function modes() {
  const el = $("#cu-modes"); if (!el) return;
  const w = Math.min(W(el), 860), narrow = w < 560, h = narrow ? 380 : 420, m = { t: 16, r: 16, b: 46, l: 74 };
  const x = d3.scaleLinear([40, 300], [m.l, w - m.r]), y = d3.scaleLinear([-.08, 1.2], [h - m.b, m.t]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("rect").attr("x", x(40)).attr("width", x(100) - x(40)).attr("y", m.t).attr("height", h - m.t - m.b).attr("fill", "#dbeafe").attr("opacity", .45);
  svg.append("rect").attr("x", x(140)).attr("width", x(300) - x(140)).attr("y", m.t).attr("height", h - m.t - m.b).attr("fill", "#fde68a").attr("opacity", .35);
  svg.append("text").attr("x", x(70)).attr("y", h - m.b - 8).attr("text-anchor", "middle").attr("font-size", 11).style("fill", "#1d4ed8").text("pas de croûte");
  svg.append("text").attr("x", x(220)).attr("y", m.t + 14).attr("text-anchor", "middle").attr("font-size", 11).style("fill", "#92400e").text("croûte, arômes grillés");
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(narrow ? 5 : 9).tickFormat(v => v + " °C"));
  svg.append("text").attr("x", (m.l + w - m.r) / 2).attr("y", h - 8).attr("text-anchor", "middle").attr("font-size", 12).style("fill", css("--muted")).text("température du milieu de cuisson");
  [[0, "sec"], [1, "dans l'eau"]].forEach(([v, t]) => svg.append("text").attr("x", m.l - 6).attr("y", y(v)).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", 11).style("fill", css("--muted")).text(t));
  MODES.forEach(([n, a, b, hu, d]) => {
    const g = svg.append("g").style("cursor", "help").on("pointermove", e => tip(`<b>${n}</b> : ${a === b ? a : a + " à " + b} °C<br>${d}`, e)).on("pointerleave", untip);
    g.append("line").attr("x1", x(a)).attr("x2", x(b)).attr("y1", y(hu)).attr("y2", y(hu)).attr("stroke", "#b45309").attr("stroke-width", 8).attr("stroke-linecap", "round").attr("opacity", .75);
    g.append("text").attr("x", x((a + b) / 2)).attr("y", y(hu) - 10).attr("text-anchor", "middle").attr("font-size", narrow ? 10.5 : 12).attr("font-weight", 600).attr("paint-order", "stroke").attr("stroke", css("--bg") || "#fff").attr("stroke-width", 3).text(n);
  });
  el.replaceChildren(svg.node());
}

/* ---------------------------------------------------------------- 5. l'arbre des sauces */
const SAUCES = [["Béchamel", "lait + roux blanc (beurre et farine)", ["Mornay (+ fromage)", "Soubise (+ oignons)", "Nantua (+ écrevisses)"]],
  ["Velouté", "fond blanc + roux blond", ["Suprême (+ crème)", "Allemande (+ jaunes d'œuf)", "Poulette (+ champignons, citron)"]],
  ["Espagnole", "fond brun + roux brun", ["Demi-glace (réduite)", "Bordelaise (+ vin rouge, échalote)", "Chasseur (+ champignons)"]],
  ["Tomate", "tomates + aromates", ["Provençale", "Portugaise"]],
  ["Hollandaise", "émulsion chaude : jaunes d'œuf + beurre", ["Béarnaise (+ estragon, échalote)", "Mousseline (+ crème fouettée)", "Choron (béarnaise + tomate)"]]];
function sauces() {
  const el = $("#cu-sauces"); if (!el) return;
  const w = W(el);
  if (w < 640) { el.innerHTML = SAUCES.map(([n, b, d]) => `<p style="margin:8px 0"><b>${n}</b> <span class="muted">(${b})</span><br>→ ${d.join(" · ")}</p>`).join(""); return; }
  const rows = SAUCES.reduce((a, s) => a + s[2].length, 0), rh = 26, h = rows * rh + (SAUCES.length - 1) * 10 + 20;
  const x0 = 10, x1 = Math.round(w * 0.44), svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  let yy = 10;
  SAUCES.forEach(([n, b, d], i) => {
    const top = yy, mid = top + d.length * rh / 2, c = ["#a16207", "#ca8a04", "#7c2d12", "#dc2626", "#d97706"][i];
    svg.append("rect").attr("x", x0).attr("y", mid - 22).attr("width", x1 - x0 - 40).attr("height", 44).attr("rx", 10).attr("fill", c).attr("opacity", .13);
    svg.append("text").attr("x", x0 + 12).attr("y", mid - 4).attr("font-size", 13.5).attr("font-weight", 700).style("fill", c).text(n);
    svg.append("text").attr("x", x0 + 12).attr("y", mid + 13).attr("font-size", 11).style("fill", css("--muted")).text(b);
    d.forEach((s, k) => {
      const yk = top + k * rh + rh / 2;
      svg.append("path").attr("d", `M${x1 - 40},${mid} C${x1 - 10},${mid} ${x1 - 20},${yk} ${x1 + 10},${yk}`).attr("fill", "none").attr("stroke", c).attr("stroke-width", 1.5).attr("opacity", .6);
      svg.append("text").attr("x", x1 + 16).attr("y", yk).attr("dy", ".35em").attr("font-size", 12.5).text(s);
    });
    yy += d.length * rh + 10;
  });
  el.replaceChildren(svg.node());
}

/* ---------------------------------------------------------------- 8. le parcours (progression gardée sur cet appareil) */
function parcours() {
  const el = $("#cu-parcours"); if (!el) return;
  let fait = {}; try { fait = JSON.parse(localStorage.getItem("cu-parcours") || "{}"); } catch (e) { fait = {}; }
  el.querySelectorAll("input[type=checkbox][data-k]").forEach(c => {
    c.checked = !!fait[c.dataset.k];
    c.onchange = () => { fait[c.dataset.k] = c.checked; try { localStorage.setItem("cu-parcours", JSON.stringify(fait)); } catch (e) { /* stockage indisponible */ } compte(); };
  });
  const compte = () => { const n = el.querySelectorAll("input[data-k]:checked").length, t = el.querySelectorAll("input[data-k]").length; const s = $("#cu-parcours-compte"); if (s) s.textContent = `${n} sur ${t} exercices faits`; };
  compte();
}

document.addEventListener("click", e => {   // sommaire
  const a = e.target.closest?.("a[data-cu]"); if (!a) return;
  const t = document.getElementById(a.dataset.cu); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: "smooth", block: "start" });
});
function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#cuisine")) return;
  const draw = () => { [thermo, modes, sauces].forEach(f => { try { f(); } catch (e) { console.error(e); } }); };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw(); parcours();
}
init();
})();
