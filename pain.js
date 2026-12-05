/* Article « Le pain expliqué à un ingénieur » (brouillon) : étapes de la panification et calculateur du boulanger */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const f0 = v => Math.round(v).toLocaleString("fr-FR");

function flux() {
  const el = $("#pa-flux"); if (!el) return;
  const E = [["Pétrissage", "l'eau et le travail forment le réseau de gluten", "#ca8a04"], ["Pointage", "1re fermentation : le goût se développe", "#16a34a"],
    ["Façonnage", "on donne la forme, on tend la surface", "#d97706"], ["Apprêt", "2e fermentation : la pâte gonfle", "#16a34a"],
    ["Cuisson", "le gaz dilate, l'amidon prend, la croûte brunit", "#b91c1c"], ["Ressuage", "la vapeur s'échappe, la mie se stabilise", "#64748b"]];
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

// calculateur : tout en « pourcentage du boulanger », rapporté au poids de farine (repères courants, à ajuster)
function calcul() {
  const el = $("#pa-calc"); if (!el) return;
  const farine = +$("#pa-farine").value, hyd = +$("#pa-hyd").value, ferm = $("#pa-ferm").value;
  $("#pa-farine-v").textContent = f0(farine) + " g"; $("#pa-hyd-v").textContent = hyd + " %";
  const sel = farine * 0.018;
  let lignes, note;
  if (ferm === "levure") {
    const lev = farine * 0.015;
    lignes = [["Farine", farine], ["Eau", farine * hyd / 100], ["Sel (1,8 %)", sel], ["Levure fraîche (1,5 %)", lev]];
    note = "Levure : pointage d'environ 1 h 30, apprêt d'environ 1 h à température ambiante. Goût doux, mie régulière.";
  } else {
    // levain liquide à 100 % d'hydratation : il apporte autant de farine que d'eau, qu'on retire du reste
    const lev = farine * 0.30, fl = lev / 2;
    lignes = [["Farine (en plus de celle du levain)", farine - fl], ["Eau (en plus de celle du levain)", farine * hyd / 100 - fl], ["Levain liquide actif (30 %)", lev], ["Sel (1,8 %)", sel]];
    note = "Levain : pointage de 3 à 4 h, apprêt de 2 à 3 h, ou une nuit au froid. Goût acidulé, croûte épaisse, meilleure conservation.";
  }
  const total = d3.sum(lignes, l => l[1]);
  const texture = hyd < 62 ? "pâte ferme, facile à façonner, mie serrée (pain de mie, baguette ordinaire)" : hyd < 70 ? "pâte souple, mie alvéolée régulière (baguette de tradition)" : hyd < 78 ? "pâte collante, grands alvéoles irréguliers (pain de campagne, ciabatta)" : "pâte très collante, presque liquide : réservée aux mains entraînées";
  el.innerHTML = `<table class="cmp-t ro-t" style="max-width:520px"><tbody>${lignes.map(([l, v]) => `<tr><td>${l}</td><td style="text-align:right !important"><b>${f0(v)} g</b></td></tr>`).join("")}
    <tr><td class="muted">Poids de pâte</td><td class="muted" style="text-align:right !important">${f0(total)} g, soit ${f0(total * 0.85)} g de pain environ</td></tr></tbody></table>
    <p style="margin:8px 0 0;font-size:.9rem"><b>Hydratation ${hyd} %</b> : ${texture}.</p><p class="muted" style="margin:4px 0 0;font-size:.85rem">${note}</p>`;
}

function init() {
  if (!window.d3) { setTimeout(init, 100); return; }
  if (!$("#pain")) return;
  ["#pa-farine", "#pa-hyd", "#pa-ferm"].forEach(s => $(s)?.addEventListener("input", calcul));
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(flux, 200); });
  flux(); calcul();
}
init();
})();
