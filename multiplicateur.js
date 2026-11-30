/* Couper la dépense ? : le petit m, la chaîne des dépenses (multiplicateur keynésien simple) */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const f2 = v => v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function draw() {
  const el = $("#m-chain"); if (!el || !window.TH || !el.clientWidth) return;
  const t = +$("#m-t").value / 100, c = +$("#m-c").value / 100, i = +$("#m-i").value / 100;
  $("#m-o-t").textContent = Math.round(t * 100) + " %"; $("#m-o-c").textContent = Math.round(c * 100) + " %"; $("#m-o-i").textContent = Math.round(i * 100) + " %";
  const r = (1 - t) * c * (1 - i), N = 6, R = [];
  let v = 1; for (let k = 0; k < N; k++) { R.push({ k, v, imp: v * t, ep: v * (1 - t) * (1 - c), im: v * (1 - t) * c * i, next: v * r }); v *= r; }
  const m = 1 / (1 - r);
  const w = Math.max(300, el.clientWidth), h = 210, ml = 92, mr = 10, mt = 8, mb = 22;
  const x = d3.scaleLinear([0, 1], [ml, w - mr]), y = d3.scaleBand(R.map(d => d.k), [mt, h - mb]).padding(.2);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  const C = [["next", "#2563eb", "Dépensé en France : le tour suivant"], ["imp", "#94a3b8", "Impôts et cotisations"], ["ep", "#f59e0b", "Épargné"], ["im", "#16a34a", "Importations"]];
  R.forEach(d => { let x0 = 0;
    C.forEach(([k, col]) => { const val = d[k]; svg.append("rect").attr("x", x(x0)).attr("y", y(d.k)).attr("width", Math.max(0, x(x0 + val) - x(x0))).attr("height", y.bandwidth()).attr("fill", col).attr("opacity", .9); x0 += val; });
    svg.append("text").attr("x", ml - 6).attr("y", y(d.k) + y.bandwidth() / 2 + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "var(--ink)").text(`${d.k === 0 ? "1er tour" : (d.k + 1) + "e tour"} : ${f2(d.v)} €`); });
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - mb})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => f2(v) + " €"));
  el.replaceChildren(svg.node());
  if (!$("#m-chain-leg")) { const l = document.createElement("div"); l.className = "legend-row"; l.id = "m-chain-leg"; el.after(l); window.TH.legend("#m-chain-leg", C.map(([, col, lab]) => [lab, col])); }
  $("#m-res").innerHTML = `À chaque tour, seuls <b>${f2(r)} €</b> par euro perdu sont redépensés en France. Total des pertes de revenu : 1 + ${f2(r)} + ${f2(r * r)} + … = <b>m ≈ ${f2(m)}</b>. Avec des fuites plus grosses (plus d'épargne, d'impôts ou d'importations), la chaîne s'arrête plus vite et <i>m</i> baisse.`;
}
function init() {
  if (!$("#m-calc")) return;
  ["#m-t", "#m-c", "#m-i"].forEach(s => $(s).addEventListener("input", draw));
  const tryDraw = () => { if (window.TH && window.d3 && $("#m-chain").clientWidth) draw(); else setTimeout(tryDraw, 300); };
  tryDraw();
  window.addEventListener("hashchange", () => setTimeout(draw, 200));
  window.addEventListener("resize", () => setTimeout(draw, 200));
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
