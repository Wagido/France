/* Article Forêt, parties « pour l'ingénieur » : bilan du bois (production − mortalité − récolte, converti en CO2)
   et croissance d'un peuplement (courbes types de Chapman-Richards). Coefficients : INRA et IGN (2017), SDES (2026). */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();
const f0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => (+v).toLocaleString("fr-FR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const ctlVal = (id, fmt) => { const el = $(id), v = +el.value; const b = $(id + "-v"); if (b) b.textContent = fmt(v); return v; };
const svgBase = (el, w, h) => { el.innerHTML = ""; return d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("width", "100%").style("display", "block").style("overflow", "visible"); };
const bouton = on => `border:1px solid ${on ? "var(--ink)" : "var(--line)"};background:${on ? "var(--ink)" : "transparent"};color:${on ? "var(--bg)" : "inherit"};border-radius:999px;padding:5px 11px;min-height:32px;cursor:pointer;font:inherit;font-size:.8rem`;

// t de CO2 par m³ de tronc (bois fort tige) : infradensité × branches × racines × carbone × 44/12,
// coefficients intégrés publiés par l'INRA et l'IGN (2017, annexes)
const CO2_M3 = { feuillus: 1.91, resineux: 1.18 };
const PART_FEUILLUS = .65;                                   // part des feuillus dans le volume sur pied (SDES, 2026)
const CO2_MOY = PART_FEUILLUS * CO2_M3.feuillus + (1 - PART_FEUILLUS) * CO2_M3.resineux;
const SUBST = { oeuvre: 1.6, energie: .5 }, PART_ENERGIE = .49;   // t de CO2 évitées par m³ ; part du bois énergie dans la récolte 2022

/* ---------------------------------------------------------------- 2. bilan du bois */
function bilan() {
  const el = $("#fo-bilan"); if (!el) return;
  const m3 = v => f1(v) + " Mm³/an";
  const P = ctlVal("#fo-prod", m3), M = ctlVal("#fo-mort", m3), R = ctlVal("#fo-rec", m3);
  document.querySelectorAll("[data-fo-mort]").forEach(b => b.style.cssText = bouton(Math.abs(+b.dataset.foMort - M) < .05));
  const net = P - M - R, co2 = net * CO2_MOY;
  const w = W(el), lw = w < 560 ? 92 : 130, h = w < 560 ? 140 : 124, max = Math.max(P, M + R + Math.max(net, 0)) * 1.02, x = d3.scaleLinear([0, max], [0, w - lw - 16]);
  const svg = svgBase(el, w, h), ink = css("--ink");
  const barre = (y, lab, segs) => {
    svg.append("text").attr("x", lw - 10).attr("y", y + 19).attr("text-anchor", "end").attr("font-size", 12.5).attr("font-weight", 600).attr("fill", ink).text(lab);
    let x0 = 0;
    segs.filter(s => s[1] > 0).forEach(([t, v, c, clair]) => {
      svg.append("rect").attr("x", lw + x(x0) + (x0 ? 1 : 0)).attr("y", y + 4).attr("height", 24).attr("rx", 3).attr("width", Math.max(1, x(v) - (x0 ? 2 : 0))).attr("fill", c)
        .on("pointermove", e => tip(`<b>${t}</b><br>${m3(v)}<br>${f0(v * CO2_MOY)} Mt de CO₂`, e)).on("pointerleave", untip);
      if (x(v) > 70) svg.append("text").attr("x", lw + x(x0) + x(v) / 2).attr("y", y + 20).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", clair ? "#14532d" : "#fff").attr("pointer-events", "none").text(`${t} ${f0(v)}`);
      x0 += v;
    });
  };
  barre(4, "Entrées", [["Production", P, "#16a34a"]]);
  barre(46, "Sorties", [["Mortalité", M, "#7f1d1d"], ["Récolte", R, "#a16207"], ["Stock en plus", Math.max(net, 0), "#86efac", 1]]);
  (w < 560 ? ["Millions de m³ de bois de tronc par an.", "Touchez une barre pour l'équivalent en CO₂."] : ["Millions de m³ de bois de tronc par an. Survolez pour l'équivalent en CO₂."])
    .forEach((t, i) => svg.append("text").attr("x", w < 560 ? 0 : lw).attr("y", 104 + 15 * i).attr("font-size", 11.5).attr("fill", ink).attr("fill-opacity", .75).text(t));
  const recolteCO2 = R * CO2_MOY, evite = R * ((1 - PART_ENERGIE) * SUBST.oeuvre + PART_ENERGIE * SUBST.energie);
  $("#fo-bilan-r").innerHTML = `<div class="callout small" style="margin-top:6px">${net >= 0 ? `Le stock de bois augmente de <b>${f1(net)} millions de m³ par an</b>. Avec ${f1(CO2_MOY)} t de CO₂ par m³ (moyenne de 65 % de feuillus et 35 % de résineux), les arbres retirent <b>${f0(co2)} Mt de CO₂</b> de l'air chaque année.`
    : `Le stock de bois <b>diminue</b> de ${f1(-net)} millions de m³ par an : la forêt devient une <b>source</b> de ${f0(-co2)} Mt de CO₂ par an.`}
    <br>La mortalité seule représente ${f0(M * CO2_MOY)} Mt de CO₂ par an, qui retournent à l'air à mesure que le bois mort se décompose.
    <br>La récolte emporte ${f0(recolteCO2)} Mt de CO₂ ; utilisée comme aujourd'hui (49 % en bois énergie), elle éviterait environ ${f0(evite)} Mt d'émissions ailleurs, selon les coefficients de substitution de l'INRA et de l'IGN.</div>`;
}

/* ---------------------------------------------------------------- 3. croissance */
const ESS = { douglas: ["Douglas", 1150, .036, "#15803d", 55], chene: ["Chêne sessile", 900, .012, "#a16207", 160] };
let ess = "douglas";
const V = (e, t) => { const [, A, k] = ESS[e]; return A * Math.pow(1 - Math.exp(-k * t), 3); };
function croissance() {
  const el = $("#fo-crois"); if (!el) return;
  const E = ESS[ess], age = ctlVal("#fo-age", v => f0(v) + " ans");
  const box = $("#fo-ess");
  if (box) { box.innerHTML = Object.entries(ESS).map(([k, e]) => `<button type="button" data-fo-ess="${k}" style="${bouton(k === ess)}">${e[0]}</button>`).join("");
    box.querySelectorAll("[data-fo-ess]").forEach(b => b.onclick = () => { ess = b.dataset.foEss; $("#fo-age").value = ESS[ess][4]; croissance(); }); }
  const T = 250, ts = d3.range(1, T + 1);
  const cour = t => V(ess, t) - V(ess, t - 1), moy = t => V(ess, t) / t;
  const opt = ts.reduce((a, t) => moy(t) > moy(a) ? t : a, 1);
  const w = W(el), h = 260, m = { l: 40, r: 14, t: 26, b: 30 };
  const x = d3.scaleLinear([0, T], [m.l, w - m.r]), y = d3.scaleLinear([0, Math.max(d3.max(ts, cour), d3.max(Object.keys(ESS), e => d3.max(ts, t => V(e, t) - V(e, t - 1))))], [h - m.b, m.t]).nice();
  const svg = svgBase(el, w, h), ink = css("--ink");
  y.ticks(5).forEach(t => { svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(t)).attr("y2", y(t)).attr("stroke", ink).attr("stroke-opacity", .08);
    svg.append("text").attr("x", m.l - 6).attr("y", y(t) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", ink).attr("fill-opacity", .7).text(t); });
  x.ticks(5).forEach(t => svg.append("text").attr("x", x(t)).attr("y", h - m.b + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", ink).attr("fill-opacity", .7).text(t + " ans"));
  svg.append("text").attr("x", m.l).attr("y", 12).attr("font-size", 11).attr("fill", ink).attr("fill-opacity", .7).text("m³ de bois par hectare et par an");
  svg.append("path").attr("d", d3.line().x(x).y(t => y(cour(t)))(ts)).attr("fill", "none").attr("stroke", E[3]).attr("stroke-width", 2);
  svg.append("path").attr("d", d3.line().x(x).y(t => y(moy(t)))(ts)).attr("fill", "none").attr("stroke", E[3]).attr("stroke-width", 2).attr("stroke-dasharray", "5 3");
  svg.append("line").attr("x1", x(opt)).attr("x2", x(opt)).attr("y1", m.t).attr("y2", h - m.b).attr("stroke", ink).attr("stroke-opacity", .35).attr("stroke-dasharray", "2 3");
  svg.append("text").attr("x", x(opt) + 5).attr("y", m.t + 10).attr("font-size", 11).attr("fill", ink).text(`âge d'exploitabilité : ${opt} ans`);
  svg.append("line").attr("x1", x(age)).attr("x2", x(age)).attr("y1", m.t).attr("y2", h - m.b).attr("stroke", "#dc2626").attr("stroke-width", 1.5);
  const cur = svg.append("line").attr("y1", m.t).attr("y2", h - m.b).attr("stroke", ink).attr("stroke-opacity", 0);
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", e => { const t = Math.max(1, Math.min(T, Math.round(x.invert(d3.pointer(e)[0])))); cur.attr("x1", x(t)).attr("x2", x(t)).attr("stroke-opacity", .3);
      tip(`<b>${E[0]}, ${t} ans</b><br>Accroissement courant : ${f1(cour(t))} m³/ha/an<br>Accroissement moyen : ${f1(moy(t))} m³/ha/an<br>Volume sur pied : ${f0(V(ess, t))} m³/ha`, e); })
    .on("pointerleave", () => { cur.attr("stroke-opacity", 0); untip(); });
  d3.select(el).append("div").style("display", "flex").style("flex-wrap", "wrap").style("gap", "4px 14px").style("font-size", ".78rem").style("margin-top", "4px")
    .html(`<span><i style="display:inline-block;width:16px;height:0;border-top:2px solid ${E[3]};vertical-align:middle;margin-right:5px"></i>accroissement courant</span><span><i style="display:inline-block;width:16px;height:0;border-top:2px dashed ${E[3]};vertical-align:middle;margin-right:5px"></i>accroissement moyen</span><span><i style="display:inline-block;width:2px;height:11px;background:#dc2626;vertical-align:middle;margin-right:5px"></i>votre âge de coupe</span>`);
  const vol = V(ess, age), rec = vol / age, recOpt = moy(opt), co2 = vol * (ess === "chene" ? CO2_M3.feuillus : CO2_M3.resineux);
  $("#fo-crois-r").innerHTML = `<div class="callout small" style="margin-top:6px">${E[0]} coupé à <b>${age} ans</b> : ${f0(vol)} m³ par hectare, soit <b>${f1(rec)} m³ par hectare et par an</b> en moyenne
    (${f0(100 * rec / recOpt)} % du maximum, obtenu en coupant à ${opt} ans). Au moment de la coupe, la parcelle porte environ <b>${f0(co2)} t de CO₂</b> par hectare dans ses arbres, racines et branches comprises.</div>`;
}

/* ---------------------------------------------------------------- démarrage */
function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#fo-bilan")) return;
  ["#fo-prod", "#fo-mort", "#fo-rec"].forEach(s => $(s)?.addEventListener("input", bilan));
  document.querySelectorAll("[data-fo-mort]").forEach(b => b.onclick = () => { $("#fo-mort").value = b.dataset.foMort; bilan(); });
  $("#fo-age")?.addEventListener("input", croissance);
  const draw = () => { try { bilan(); croissance(); } catch (e) { console.error(e); } };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
