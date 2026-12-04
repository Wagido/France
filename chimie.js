/* Article Chimie : graphiques et simulateurs */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const fr = (v, d = 0) => v == null ? "–" : v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const R = 8.314;
const erf = x => { const t = 1 / (1 + 0.3275911 * x); return 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); };
const svgAxes = (W, H, m, x, y, xt, yt, xf, yf) => { let s = ""; yt.forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#eef2f7"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${yf(v)}</text>`); xt.forEach(v => s += `<text x="${x(v)}" y="${H - m.b + 16}" text-anchor="middle" style="fill:#64748b">${xf(v)}</text>`); return s; };

function ionique() {
  const el = $("#ch-ionique"); if (!el) return;
  const W = 440, H = 260, m = { l: 44, r: 10, t: 10, b: 34 }, x = d3.scaleLinear([0, 3.4], [m.l, W - m.r]), y = d3.scaleLinear([0, 100], [H - m.b, m.t]);
  const f = d => 100 * (1 - Math.exp(-d * d / 4));
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">` + svgAxes(W, H, m, x, y, [0, 1, 2, 3], [0, 25, 50, 75, 100], v => "Δχ = " + v, v => v + " %");
  s += `<rect x="${x(0)}" y="${m.t}" width="${x(0.4) - x(0)}" height="${H - m.t - m.b}" fill="#dbeafe" opacity=".6"/><rect x="${x(0.4)}" y="${m.t}" width="${x(1.7) - x(0.4)}" height="${H - m.t - m.b}" fill="#ede9fe" opacity=".6"/><rect x="${x(1.7)}" y="${m.t}" width="${x(3.4) - x(1.7)}" height="${H - m.t - m.b}" fill="#fee2e2" opacity=".6"/>`;
  s += `<text x="${x(0.2)}" y="${m.t + 12}" text-anchor="middle" style="fill:#1d4ed8">covalente</text><text x="${x(1.05)}" y="${m.t + 12}" text-anchor="middle" style="fill:#6d28d9">covalente polaire</text><text x="${x(2.55)}" y="${m.t + 12}" text-anchor="middle" style="fill:#b91c1c">ionique</text>`;
  s += `<polyline points="${d3.range(0, 3.41, .05).map(d => `${x(d)},${y(f(d))}`).join(" ")}" fill="none" stroke="currentColor" stroke-width="2"/>`;
  [["H–H", 0], ["C–H", 0.35], ["H–Cl", 0.96], ["O–H", 1.24], ["Na–Cl", 2.23], ["K–F", 3.16]].forEach(([n, d], i) => s += `<circle cx="${x(d)}" cy="${y(f(d))}" r="4.5" fill="#dc2626"/><text x="${x(d) + 6}" y="${y(f(d)) + (i % 2 ? 14 : -6)}" style="fill:#dc2626" font-weight="700">${n}</text>`);
  el.innerHTML = s + "</svg>";
}
function liaisons() {
  const el = $("#ch-liaisons"); if (!el) return;
  window.TH.bars(el, [["N≡N (azote de l'air)", 945, "#7c3aed"], ["C≡C", 839, "#2563eb"], ["C=O (dans le CO₂)", 805, "#dc2626"], ["C=C", 614, "#2563eb"], ["O=O (oxygène)", 498, "#dc2626"], ["O–H", 463, "#0ea5e9"], ["H–H", 436, "#64748b"], ["C–H", 413, "#f59e0b"], ["C–C", 348, "#f59e0b"], ["Liaison hydrogène (entre molécules d'eau)", 20, "#94a3b8"]].map(([l, v, c]) => ({ l, v, t: fr(v) + " kJ/mol", c })));
}
function ebullition() {
  const el = $("#ch-ebullition"); if (!el) return;
  const S = [["Colonne 14 : CH₄, SiH₄, GeH₄, SnH₄", [-161, -112, -88, -52], "#64748b"], ["Colonne 15 : NH₃, PH₃, AsH₃, SbH₃", [-33, -88, -62, -17], "#2563eb"], ["Colonne 16 : H₂O, H₂S, H₂Se, H₂Te", [100, -60, -41, -2], "#dc2626"], ["Colonne 17 : HF, HCl, HBr, HI", [20, -85, -67, -35], "#16a34a"]];
  const W = 900, H = 300, m = { l: 50, r: 250, t: 12, b: 34 }, x = d3.scaleLinear([2, 5], [m.l, W - m.r]), y = d3.scaleLinear([-180, 110], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">` + svgAxes(W, H, m, x, y, [2, 3, 4, 5], [-150, -100, -50, 0, 50, 100], v => "ligne " + v, v => v + " °C");
  S.forEach(([l, v, c], k) => { s += `<polyline points="${v.map((t, i) => `${x(i + 2)},${y(t)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2.2"/>` + v.map((t, i) => `<circle cx="${x(i + 2)}" cy="${y(t)}" r="4" fill="${c}"/>`).join("") + `<text x="${W - m.r + 10}" y="${m.t + 20 + k * 18}" style="fill:${c}" font-weight="700">${l}</text>`; });
  s += `<line x1="${x(2)}" y1="${y(-80)}" x2="${x(3)}" y2="${y(-60)}" stroke="#dc2626" stroke-dasharray="4 3"/><circle cx="${x(2)}" cy="${y(-80)}" r="4" fill="none" stroke="#dc2626"/><text x="${x(2) + 8}" y="${y(-80) + 14}" style="fill:#dc2626">eau « attendue » sans liaison hydrogène : ≈ −80 °C</text>`;
  s += `<text x="${W - m.r + 10}" y="${m.t + 110}" style="fill:#475569" font-size="10.5"><tspan x="${W - m.r + 10}">Les premiers de chaque colonne</tspan><tspan x="${W - m.r + 10}" dy="14">(NH₃, H₂O, HF) bouillent bien plus haut</tspan><tspan x="${W - m.r + 10}" dy="14">que prévu : liaisons hydrogène.</tspan><tspan x="${W - m.r + 10}" dy="14">CH₄ n'en forme pas : il suit la règle.</tspan></text>`;
  el.innerHTML = s + "</svg>";
}
const PH = {
  eau: { tp: [0.01, 0.00611], cp: [374, 220.6], txt: "Eau : point triple à 0,01 °C et 6,1 mbar, point critique à 374 °C et 221 bar. La ligne solide-liquide penche vers la gauche (anomalie de l'eau) : comprimer la glace la fait fondre. Au-dessus du point critique, l'eau est « supercritique » (centrales thermiques modernes, à plus de 221 bar)." },
  co2: { tp: [-56.6, 5.18], cp: [31, 73.8], txt: "CO₂ : point triple à −56,6 °C et 5,2 bar. À la pression atmosphérique, il passe directement du solide au gaz (la « glace carbonique » se sublime à −78,5 °C). Point critique à 31 °C et 74 bar : le CO₂ supercritique sert de solvant (décaféination) et c'est l'état visé pour le stocker sous terre." } };
function phases(k) {
  const el = $("#ch-phases"); if (!el) return;
  const P = PH[k], W = 900, H = 300, m = { l: 60, r: 20, t: 12, b: 34 }, x = d3.scaleLinear(k === "eau" ? [-40, 420] : [-120, 80], [m.l, W - m.r]), y = d3.scaleLog([0.001, 1000], [H - m.b, m.t]);
  const [Tt, Pt] = P.tp, [Tc, Pc] = P.cp;
  // courbe de vaporisation (Clausius-Clapeyron entre point triple et critique), sublimation, fusion
  const vap = d3.range(0, 1.0001, .02).map(u => { const T = Tt + u * (Tc - Tt); const a = Math.log(Pc / Pt) / (1 / (Tt + 273.15) - 1 / (Tc + 273.15)); return [T, Pt * Math.exp(a * (1 / (Tt + 273.15) - 1 / (T + 273.15)))]; });
  const Ts = k === "eau" ? -40 : -120, sub = d3.range(0, 1.0001, .05).map(u => { const T = Ts + u * (Tt - Ts); const a = 1.35 * Math.log(Pc / Pt) / (1 / (Tt + 273.15) - 1 / (Tc + 273.15)); return [T, Pt * Math.exp(a * (1 / (Tt + 273.15) - 1 / (T + 273.15)))]; });
  const fus = k === "eau" ? [[Tt, Pt], [-1, 1000]] : [[Tt, Pt], [-40, 1000]];
  const L = pts => pts.filter(p => p[1] >= 0.001 && p[1] <= 1000).map(([T, p]) => `${x(T)},${y(p)}`).join(" ");
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">` + svgAxes(W, H, m, x, y, x.ticks(8), [0.001, 0.01, 0.1, 1, 10, 100, 1000], v => v + " °C", v => fr(v, v < 1 ? 3 : 0) + " bar");
  s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(1.013)}" y2="${y(1.013)}" stroke="#94a3b8" stroke-dasharray="4 4"/><text x="${W - m.r - 4}" y="${y(1.013) - 4}" text-anchor="end" style="fill:#64748b">pression atmosphérique</text>`;
  s += `<polyline points="${L(vap)}" fill="none" stroke="#2563eb" stroke-width="2.4"/><polyline points="${L(sub)}" fill="none" stroke="#7c3aed" stroke-width="2.4"/><polyline points="${L(fus)}" fill="none" stroke="#0ea5e9" stroke-width="2.4"/>`;
  s += `<circle cx="${x(Tt)}" cy="${y(Pt)}" r="5" fill="currentColor"/><text x="${x(Tt) + 8}" y="${y(Pt) + 14}" font-weight="700">point triple</text><circle cx="${x(Tc)}" cy="${y(Pc)}" r="5" fill="#dc2626"/><text x="${x(Tc) - 8}" y="${y(Pc) - 8}" text-anchor="end" style="fill:#dc2626" font-weight="700">point critique</text>`;
  const lab = k === "eau" ? [[-25, 100, "SOLIDE"], [150, 100, "LIQUIDE"], [250, 0.05, "GAZ"]] : [[-100, 100, "SOLIDE"], [10, 300, "LIQUIDE"], [0, 0.05, "GAZ"]];
  lab.forEach(([T, p, t]) => s += `<text x="${x(T)}" y="${y(p)}" font-size="14" font-weight="800" style="fill:#94a3b8">${t}</text>`);
  el.innerHTML = s + "</svg>"; $("#ch-phases-txt").textContent = P.txt + " Courbes tracées par un modèle simplifié (Clausius-Clapeyron).";
}
function bilanCH4() {
  const el = $("#ch-bilan-ch4"); if (!el) return;
  const W = 900, H = 250, y = d3.scaleLinear([0, 3600], [220, 20]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px">`;
  const lvl = (x1, x2, v, t, c) => `<line x1="${x1}" x2="${x2}" y1="${y(v)}" y2="${y(v)}" stroke="${c}" stroke-width="3"/><text x="${(x1 + x2) / 2}" y="${y(v) - 6}" text-anchor="middle" style="fill:${c}" font-weight="700">${t}</text>`;
  s += lvl(40, 240, 814, "CH₄ + 2 O₂ (départ)", "currentColor") + lvl(340, 560, 3462, "atomes séparés : C + 4 H + 4 O", "#64748b") + lvl(660, 860, 0, "CO₂ + 2 H₂O (arrivée)", "#16a34a");
  s += `<line x1="250" y1="${y(814)}" x2="330" y2="${y(3462)}" stroke="#dc2626" stroke-width="2" marker-end="url(#ca)"/><text x="230" y="${y(2300)}" style="fill:#dc2626" font-weight="700">on rompt : +2 648 kJ</text><line x1="570" y1="${y(3462)}" x2="650" y2="${y(0)}" stroke="#16a34a" stroke-width="2" marker-end="url(#cb)"/><text x="620" y="${y(2000)}" style="fill:#16a34a" font-weight="700">on forme : −3 462 kJ</text>`;
  s += `<line x1="140" y1="${y(814)}" x2="140" y2="${y(0)}" stroke="#f59e0b" stroke-width="3" marker-end="url(#cc)"/><text x="150" y="${y(400)}" style="fill:#b45309" font-weight="700">bilan : −814 kJ/mol libérés</text>`;
  s += `<defs><marker id="ca" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#dc2626"/></marker><marker id="cb" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#16a34a"/></marker><marker id="cc" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#f59e0b"/></marker></defs>`;
  el.innerHTML = s + "</svg>";
}
function densite() {
  const el = $("#ch-densite"); if (!el) return;
  const D = [["Hydrogène", 120, "#0ea5e9"], ["Méthane (gaz naturel)", 50, "#2563eb"], ["Essence", 43, "#dc2626"], ["Gazole", 43, "#b91c1c"], ["Charbon", 25, "currentColor"], ["Éthanol", 27, "#f59e0b"], ["Bois sec", 16, "#a16207"], ["Sucre (glucose)", 15.6, "#65a30d"], ["TNT (explosif)", 4.6, "#7c3aed"], ["Batterie lithium-ion", 0.8, "#16a34a"], ["Batterie au plomb", 0.13, "#64748b"]];
  const lo = -1, hi = 2.3, p = v => (Math.log10(v) - lo) / (hi - lo) * 100;
  el.innerHTML = `<div class="bars">${D.map(([l, v, c]) => `<div class="bar-row"><span class="lab">${l}</span><span class="val">${fr(v, v < 1 ? 2 : v < 10 ? 1 : 0)} MJ/kg</span><span class="track"><span class="fill" style="width:${p(v).toFixed(1)}%;background:${c}"></span></span></div>`).join("")}</div><div style="position:relative;height:16px;font-size:.72rem;color:#64748b">${[0.1, 1, 10, 100].map(v => `<span style="position:absolute;left:${p(v)}%;transform:translateX(-50%)">${fr(v, v < 1 ? 1 : 0)} MJ/kg</span>`).join("")}</div>`;
}
function gibbs() {
  const el = $("#ch-gibbs"); if (!el) return;
  const dH = 178, dS = 0.160, W = 900, H = 260, m = { l: 60, r: 20, t: 12, b: 34 }, x = d3.scaleLinear([0, 1400], [m.l, W - m.r]), y = d3.scaleLinear([-60, 180], [H - m.b, m.t]);
  const Ti = dH / dS - 273.15;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">` + svgAxes(W, H, m, x, y, [0, 200, 400, 600, 800, 1000, 1200, 1400], [-50, 0, 50, 100, 150], v => v + " °C", v => v + " kJ/mol");
  s += `<rect x="${x(Ti)}" y="${m.t}" width="${x(1400) - x(Ti)}" height="${H - m.t - m.b}" fill="#dcfce7" opacity=".6"/><text x="${x(1150)}" y="${m.t + 16}" text-anchor="middle" style="fill:#166534" font-weight="700">ΔG &lt; 0 : la réaction se fait</text><text x="${x(350)}" y="${m.t + 16}" text-anchor="middle" style="fill:#991b1b" font-weight="700">ΔG &gt; 0 : le calcaire est stable</text>`;
  s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="#94a3b8"/><polyline points="${[0, 1400].map(T => `${x(T)},${y(dH - (T + 273.15) * dS)}`).join(" ")}" fill="none" stroke="#dc2626" stroke-width="2.5"/>`;
  s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(dH)}" y2="${y(dH)}" stroke="#f59e0b" stroke-dasharray="5 4"/><text x="${W - m.r - 4}" y="${y(dH) - 5}" text-anchor="end" style="fill:#b45309">ΔH = +178 kJ/mol (chaleur à fournir)</text>`;
  s += `<circle cx="${x(Ti)}" cy="${y(0)}" r="5" fill="currentColor"/><text x="${x(Ti) + 8}" y="${y(0) + 16}" font-weight="700">≈ ${fr(Ti)} °C</text><text x="${x(250)}" y="${y(130)}" style="fill:#dc2626" font-weight="700">ΔG = ΔH − TΔS</text>`;
  el.innerHTML = s + "</svg>";
}
function haberY(Tc, P) { const T = Tc + 273.15, K = Math.exp(-(-92200 - T * -198.7) / (R * T)); let lo = 0, hi = 0.99999; for (let i = 0; i < 70; i++) { const x = (lo + hi) / 2, n = 4 - 2 * x, q = (2 * x / n) ** 2 / (((1 - x) / n) * ((3 - 3 * x) / n) ** 3) / (P * P); q < K ? lo = x : hi = x; } return 2 * lo / (4 - 2 * lo); }
function haber() {
  const el = $("#ch-haber"); if (!el) return;
  const T0 = +$("#ch-hT").value, P0 = +$("#ch-hP").value; $("#ch-hT-v").textContent = T0 + " °C"; $("#ch-hP-v").textContent = P0 + " bar";
  const W = 900, H = 300, m = { l: 50, r: 120, t: 12, b: 34 }, x = d3.scaleLinear([200, 700], [m.l, W - m.r]), y = d3.scaleLinear([0, 100], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">` + svgAxes(W, H, m, x, y, [200, 300, 400, 500, 600, 700], [0, 20, 40, 60, 80, 100], v => v + " °C", v => v + " %");
  s += `<rect x="${x(400)}" y="${m.t}" width="${x(500) - x(400)}" height="${H - m.t - m.b}" fill="#fef3c7" opacity=".7"/><text x="${x(450)}" y="${m.t + 12}" text-anchor="middle" style="fill:#92400e">zone industrielle</text>`;
  [[1, "#94a3b8"], [50, "#93c5fd"], [100, "#60a5fa"], [200, "#2563eb"], [300, "#1e3a8a"]].forEach(([P, c]) => { const pts = d3.range(200, 701, 10).map(T => [T, 100 * haberY(T, P)]); s += `<polyline points="${pts.map(([T, v]) => `${x(T)},${y(v)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2"/><text x="${W - m.r + 6}" y="${y(pts[pts.length - 1][1]) + (P === 1 ? 0 : 4)}" style="fill:${c}" font-weight="700">${P} bar</text>`; });
  const v0 = 100 * haberY(T0, P0); s += `<circle cx="${x(T0)}" cy="${y(v0)}" r="7" fill="#dc2626"/><text x="${x(T0) + 10}" y="${y(v0) - 8}" style="fill:#dc2626" font-weight="700">${fr(v0, 1)} % d'ammoniac</text>`;
  el.innerHTML = s + "</svg>";
  const k = Math.exp(-120000 / (R * (T0 + 273.15))) / Math.exp(-120000 / (R * 723.15));
  $("#ch-haber-txt").innerHTML = `Part d'ammoniac dans le gaz à l'équilibre (mélange N₂ + 3 H₂, gaz parfaits, ΔH et ΔS constants : modèle simplifié). À ${T0} °C et ${P0} bar : ${fr(v0, 1)} %. Vitesse de réaction relative à 450 °C (énergie d'activation catalysée ≈ 120 kJ/mol, ordre de grandeur) : ${k < 0.01 ? fr(k, 5) : fr(k, 2)} ×. ${T0 < 380 ? "Plus froid : meilleur rendement à l'équilibre, mais réaction beaucoup trop lente." : T0 > 520 ? "Plus chaud : réaction rapide, mais l'équilibre recule." : "C'est le compromis industriel."}`;
}
function cinetique() {
  const ea0 = +$("#ch-ea").value, Tc = +$("#ch-kT").value, cat = $("#ch-cat").checked, ea = cat ? ea0 * 0.6 : ea0, T = Tc + 273.15;
  $("#ch-ea-v").textContent = ea0 + " kJ/mol"; $("#ch-kT-v").textContent = Tc + " °C";
  // profil
  { const W = 440, H = 260, m = { l: 40, r: 10, t: 14, b: 26 }, x = d3.scaleLinear([0, 1], [m.l, W - m.r]), y = d3.scaleLinear([-60, 160], [H - m.b, m.t]);
    const prof = e => d3.range(0, 1.001, .01).map(u => [u, -50 * (3 * u * u - 2 * u ** 3) + (e + 25) * Math.sin(Math.PI * u) ** 2]);
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
    const line = (e, c, d) => `<polyline points="${prof(e).map(([u, v]) => `${x(u)},${y(Math.max(-55, v))}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2.4" stroke-dasharray="${d}"/>`;
    s += line(ea0, "#dc2626", "") + (cat ? line(ea, "#16a34a", "6 4") : "");
    s += `<line x1="${x(.02)}" x2="${x(.5)}" y1="${y(0)}" y2="${y(0)}" stroke="#94a3b8" stroke-dasharray="3 3"/><line x1="${x(.5)}" y1="${y(0)}" x2="${x(.5)}" y2="${y(ea)}" stroke="currentColor" stroke-width="1.5"/><text x="${x(.5) + 6}" y="${y(ea / 2)}" font-weight="700">Eₐ = ${fr(ea)} kJ/mol</text>`;
    s += `<text x="${x(.04)}" y="${y(0) + 16}">réactifs</text><text x="${x(.96)}" y="${y(-50) + 16}" text-anchor="end">produits</text><text x="${x(.5)}" y="${H - 6}" text-anchor="middle" style="fill:#64748b">avancement de la réaction →</text>${cat ? `<text x="${x(.72)}" y="${y(ea0 * .7)}" style="fill:#16a34a" font-weight="700">avec catalyseur</text>` : ""}`;
    $("#ch-profil").innerHTML = s + "</svg>"; }
  // Maxwell-Boltzmann : f(E) ∝ √E exp(−E/RT), échelle logarithmique pour voir la queue
  { const W = 440, H = 260, m = { l: 46, r: 10, t: 14, b: 26 }, Emax = Math.max(40, ea0 * 1.25), x = d3.scaleLinear([0, Emax], [m.l, W - m.r]);
    const f = (E, TT) => 2 * Math.sqrt(E / Math.PI) * (1000 / (R * TT)) ** 1.5 * Math.exp(-E * 1000 / (R * TT));
    const y = d3.scaleLog([1e-16, 2], [H - m.b, m.t]).clamp(true);
    const frac = (E, TT) => { const a = E * 1000 / (R * TT); return 2 * Math.sqrt(a / Math.PI) * Math.exp(-a) + (1 - erf(Math.sqrt(a))); };
    let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
    [1, 1e-4, 1e-8, 1e-12, 1e-16].forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#eef2f7"/><text x="${m.l - 4}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${v === 1 ? "1" : "10⁻" + String(-Math.log10(v)).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("")}</text>`);
    const pts = TT => d3.range(0.05, Emax, Emax / 300).map(E => [E, f(E, TT)]);
    s += `<path d="M${x(ea)},${y(1e-16)} ${pts(T).filter(p => p[0] >= ea).map(([E, v]) => `L${x(E)},${y(v)}`).join(" ")} L${x(Emax)},${y(1e-16)} Z" style="fill:#fca5a5" opacity=".7"/>`;
    s += `<polyline points="${pts(298.15).map(([E, v]) => `${x(E)},${y(v)}`).join(" ")}" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="5 4"/><polyline points="${pts(T).map(([E, v]) => `${x(E)},${y(v)}`).join(" ")}" fill="none" stroke="#dc2626" stroke-width="2.4"/>`;
    s += `<line x1="${x(ea)}" x2="${x(ea)}" y1="${m.t}" y2="${H - m.b}" stroke="currentColor" stroke-dasharray="4 3"/><text x="${x(ea) - 4}" y="${m.t + 10}" text-anchor="end" font-weight="700">seuil Eₐ</text>`;
    s += `<text x="${x(Emax / 2)}" y="${H - 6}" text-anchor="middle" style="fill:#64748b">énergie (kJ/mol) →</text><text x="${W - m.r}" y="${m.t + 28}" text-anchor="end" style="fill:#dc2626">${Tc} °C : ${frac(ea, T).toExponential(1).replace(".", ",")} des molécules au-dessus du seuil</text><text x="${W - m.r}" y="${m.t + 42}" text-anchor="end" style="fill:#94a3b8">25 °C (pointillés)</text>`;
    $("#ch-maxwell").innerHTML = s + "</svg>"; }
  const k = (e, t) => Math.exp(-e * 1000 / (R * t)), r10 = k(ea, T + 10) / k(ea, T), rcat = k(ea, T) / k(ea0, T), r25 = k(ea, T) / k(ea0, 298.15);
  $("#ch-arrh").innerHTML = `<ul><li>Une hausse de 10 °C autour de ${Tc} °C multiplie la vitesse par <b>${fr(r10, 2)}</b>.</li><li>Par rapport à la réaction sans catalyseur à 25 °C, la vitesse est multipliée par <b>${r25 >= 1e6 ? r25.toExponential(1).replace(".", ",") : fr(r25, r25 < 10 ? 2 : 0)}</b>.</li>${cat ? `<li>Le catalyseur seul (à ${Tc} °C) accélère la réaction d'un facteur <b>${rcat >= 1e6 ? rcat.toExponential(1).replace(".", ",") : fr(rcat)}</b>, sans rien changer à l'équilibre.</li>` : ""}</ul><p class="muted" style="font-size:.78rem;margin:4px 0 0">Loi d'Arrhenius avec le même facteur préexponentiel A. Distribution des énergies : échelle verticale logarithmique (chaque graduation divise par 10 000) ; la zone rouge est la fraction de molécules qui peuvent réagir.</p>`;
}
function phEchelle() {
  const el = $("#ch-ph"); if (!el) return;
  const S = [[1.5, "suc gastrique"], [2.2, "citron"], [2.5, "soda au cola"], [2.9, "vinaigre"], [4.5, "tomate"], [5, "café"], [5.6, "pluie naturelle (CO₂)"], [7, "eau pure"], [7.4, "sang"], [8.1, "eau de mer"], [8.3, "bicarbonate"], [10, "savon"], [11.6, "ammoniaque"], [12.5, "eau de Javel"], [14, "soude 1 mol/L"]];
  const W = 900, H = 150, x = d3.scaleLinear([0, 14], [20, W - 20]), col = d3.scaleSequential([0, 14], t => d3.interpolateRdYlBu(t));
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
  for (let v = 0; v < 14; v += .1) s += `<rect x="${x(v)}" y="60" width="${x(.1) - x(0) + .5}" height="26" fill="${col(v)}"/>`;
  for (let v = 0; v <= 14; v++) s += `<text x="${x(v)}" y="100" text-anchor="middle" style="fill:#475569" font-weight="700">${v}</text>`;
  S.forEach(([v, t], i) => { const up = i % 2 === 0; s += `<line x1="${x(v)}" x2="${x(v)}" y1="${up ? 56 : 104}" y2="${up ? 40 - (i % 4 === 0 ? 0 : 16) : 118 + (i % 4 === 1 ? 0 : 14)}" stroke="#94a3b8"/><text x="${x(v)}" y="${up ? 36 - (i % 4 === 0 ? 0 : 16) : 128 + (i % 4 === 1 ? 0 : 14)}" text-anchor="middle" style="fill:currentColor">${t}</text>`; });
  s += `<text x="20" y="12" style="fill:#b91c1c" font-weight="700">← acide</text><text x="${W - 20}" y="12" text-anchor="end" style="fill:#1d4ed8" font-weight="700">basique →</text>`;
  el.innerHTML = s + "</svg>";
}
function dosage() {
  const el = $("#ch-dosage"); if (!el) return;
  const pKa = +$("#ch-acide").value, Ka = 10 ** -pKa, Kw = 1e-14, Ca = 0.1, Va = 20, Cb = 0.1;
  const pH = Vb => { const V = Va + Vb, Ct = Ca * Va / V, Na = Cb * Vb / V; let lo = 0, hi = 14; for (let i = 0; i < 60; i++) { const p = (lo + hi) / 2, h = 10 ** -p, A = Ct * Ka / (Ka + h), q = h + Na - Kw / h - A; q > 0 ? lo = p : hi = p; } return (lo + hi) / 2; };
  const W = 900, H = 300, m = { l: 44, r: 20, t: 12, b: 34 }, x = d3.scaleLinear([0, 40], [m.l, W - m.r]), y = d3.scaleLinear([0, 14], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">` + svgAxes(W, H, m, x, y, [0, 5, 10, 15, 20, 25, 30, 35, 40], [0, 2, 4, 6, 7, 8, 10, 12, 14], v => v + " mL", v => "pH " + v);
  s += `<line x1="${x(20)}" x2="${x(20)}" y1="${m.t}" y2="${H - m.b}" stroke="#94a3b8" stroke-dasharray="4 3"/><text x="${x(20) + 4}" y="${m.t + 12}" style="fill:#64748b">équivalence</text>`;
  if (pKa > 0) s += `<rect x="${x(6)}" y="${y(pKa + 1)}" width="${x(14) - x(6)}" height="${y(pKa - 1) - y(pKa + 1)}" fill="#dbeafe" opacity=".7"/><text x="${x(10)}" y="${y(pKa + 1) - 4}" text-anchor="middle" style="fill:#1d4ed8" font-weight="700">zone tampon (pH ≈ pKa = ${fr(pKa, 2)})</text>`;
  s += `<polyline points="${d3.range(0, 40.01, .1).map(v => `${x(v)},${y(pH(v))}`).join(" ")}" fill="none" stroke="#dc2626" stroke-width="2.5"/>`;
  s += `<circle cx="${x(20)}" cy="${y(pH(20))}" r="5" fill="currentColor"/><text x="${x(20) + 8}" y="${y(pH(20)) + 4}" font-weight="700">pH à l'équivalence : ${fr(pH(20), 1)}</text>`;
  el.innerHTML = s + "</svg>";
}
const REDOX = [["Li⁺/Li", -3.04], ["K⁺/K", -2.93], ["Na⁺/Na", -2.71], ["Mg²⁺/Mg", -2.37], ["Al³⁺/Al", -1.66], ["Zn²⁺/Zn", -0.76], ["Fe²⁺/Fe", -0.44], ["Ni²⁺/Ni", -0.25], ["Pb²⁺/Pb", -0.13], ["H⁺/H₂", 0], ["Cu²⁺/Cu", 0.34], ["Ag⁺/Ag", 0.80], ["O₂/H₂O", 1.23], ["Cl₂/Cl⁻", 1.36], ["Au³⁺/Au", 1.50], ["F₂/F⁻", 2.87]];
let SEL = [5, 10];
function redox() {
  const el = $("#ch-redox"); if (!el) return;
  const W = 440, H = 420, m = { t: 14, b: 14 }, y = d3.scaleLinear([-3.2, 3.0], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px;cursor:pointer"><defs><linearGradient id="rg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#dc2626"/></linearGradient></defs><rect x="200" y="${m.t}" width="14" height="${H - m.t - m.b}" fill="url(#rg)" rx="7"/>`;
  s += `<text x="207" y="${H - 2}" text-anchor="middle" style="fill:#1d4ed8" font-size="10">réducteurs forts</text><text x="207" y="10" text-anchor="middle" style="fill:#b91c1c" font-size="10">oxydants forts</text>`;
  REDOX.forEach(([n, E], i) => { const sel = SEL.includes(i), yy = y(E), left = i % 2 === 0; s += `<g data-i="${i}" class="rx-pt"><line x1="${left ? 190 : 224}" x2="${left ? 175 : 239}" y1="${yy}" y2="${yy}" stroke="${sel ? "currentColor" : "#94a3b8"}"/><circle cx="207" cy="${yy}" r="${sel ? 7 : 4.5}" fill="${sel ? "currentColor" : "#fff"}" stroke="currentColor"/><text x="${left ? 170 : 244}" y="${yy + 4}" text-anchor="${left ? "end" : "start"}" font-weight="${sel ? 800 : 400}">${n} ${E > 0 ? "+" : ""}${fr(E, 2)} V</text><rect x="${left ? 40 : 207}" y="${yy - 9}" width="160" height="18" fill="transparent"/></g>`; });
  el.innerHTML = s + "</svg>";
  el.querySelectorAll(".rx-pt").forEach(g => g.addEventListener("click", () => { const i = +g.dataset.i; if (SEL.includes(i)) return; SEL = [SEL[1], i]; redox(); }));
  const [a, b] = SEL.map(i => REDOX[i]).sort((p, q) => p[1] - q[1]);
  $("#ch-pile").innerHTML = `<p>Pile <b>${a[0].split("/")[1]} | ${b[0]}</b> : le ${a[0]} (potentiel le plus bas) cède ses électrons à l'anode, le ${b[0]} les capte à la cathode. Tension à vide : ${fr(b[1], 2)} − (${fr(a[1], 2)}) = <b>${fr(b[1] - a[1], 2)} V</b>.${b[1] - a[1] > 2.5 ? " Au-delà d'environ 1,5 V, l'eau se décompose : il faut un électrolyte non aqueux (cas des batteries au lithium)." : ""}</p>`;
}
function batteries() {
  const el = $("#ch-batt"); if (!el) return;
  const B = [["Plomb-acide (voiture thermique)", 30, 40, "#64748b"], ["Nickel-métal hydrure", 60, 120, "#a855f7"], ["Sodium-ion", 100, 160, "#f59e0b"], ["Lithium fer phosphate (LFP)", 120, 180, "#16a34a"], ["Lithium NMC (nickel, manganèse, cobalt)", 200, 280, "#2563eb"]];
  const W = 440, H = 230, m = { l: 175, r: 20, t: 10, b: 28 }, x = d3.scaleLinear([0, 300], [m.l, W - m.r]), rh = (H - m.t - m.b) / B.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
  [0, 100, 200, 300].forEach(v => s += `<line x1="${x(v)}" x2="${x(v)}" y1="${m.t}" y2="${H - m.b}" stroke="#eef2f7"/><text x="${x(v)}" y="${H - 10}" text-anchor="middle" style="fill:#64748b">${v}</text>`);
  B.forEach(([l, a, b, c], i) => { const yy = m.t + i * rh + rh / 2; s += `<text x="${m.l - 6}" y="${yy + 4}" text-anchor="end">${l}</text><rect x="${x(a)}" y="${yy - 8}" width="${x(b) - x(a)}" height="16" rx="4" fill="${c}"/><text x="${x(b) + 4}" y="${yy + 4}" style="fill:${c}" font-weight="700">${a}-${b}</text>`; });
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">Ordres de grandeur des cellules commercialisées. À comparer : l'essence contient environ 12 000 Wh/kg d'énergie chimique (un moteur en restitue 25 à 35 %).</p>`;
}
function distillation() {
  const el = $("#ch-distill"); if (!el) return;
  const F = [["Gaz (méthane à butane)", "C1-C4", -160, 20, "#94a3b8"], ["Essence", "C5-C10", 20, 200, "#f59e0b"], ["Kérosène (carburant d'avion)", "C10-C16", 150, 275, "#0ea5e9"], ["Gazole, fioul domestique", "C14-C20", 250, 350, "#2563eb"], ["Fioul lourd, huiles", "C20-C40", 350, 550, "#7c3aed"], ["Bitume, résidus", "C40 et plus", 550, 700, "currentColor"]];
  const W = 900, H = 260, m = { l: 230, r: 20, t: 12, b: 30 }, x = d3.scaleLinear([-180, 700], [m.l, W - m.r]), rh = (H - m.t - m.b) / F.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px">`;
  [-100, 0, 100, 200, 300, 400, 500, 600, 700].forEach(v => s += `<line x1="${x(v)}" x2="${x(v)}" y1="${m.t}" y2="${H - m.b}" stroke="#eef2f7"/><text x="${x(v)}" y="${H - 10}" text-anchor="middle" style="fill:#64748b">${v} °C</text>`);
  F.forEach(([l, c, a, b, col], i) => { const yy = m.t + i * rh + rh / 2; s += `<text x="${m.l - 8}" y="${yy}" text-anchor="end" font-weight="700">${l}</text><text x="${m.l - 8}" y="${yy + 13}" text-anchor="end" style="fill:#64748b">${c}</text><rect x="${x(a)}" y="${yy - 9}" width="${x(b) - x(a)}" height="18" rx="5" fill="${col}" opacity=".85"/>`; });
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">Plages d'ébullition indicatives ; elles se chevauchent selon les raffineries et les spécifications.</p>`;
}
function production() {
  const el = $("#ch-prod"); if (!el) return;
  const P = [["Ciment", 4000, "#78716c"], ["Acier brut", 1900, "#475569"], ["Chaux", 420, "#a8a29e"], ["Plastiques (ordre de grandeur)", 400, "#7c3aed"], ["Sel", 280, "#0ea5e9"], ["Ammoniac (≈ 150 Mt d'azote)", 182, "#16a34a"], ["Soufre", 85, "#eab308"], ["Carbonate de sodium (verre)", 73, "#06b6d4"], ["Aluminium", 72, "#94a3b8"]];
  const lo = 1, hi = 3.7, p = v => (Math.log10(v) - lo) / (hi - lo) * 100;
  el.innerHTML = `<div class="bars">${P.map(([l, v, c]) => `<div class="bar-row"><span class="lab">${l}</span><span class="val">${fr(v)} Mt</span><span class="track"><span class="fill" style="width:${p(v).toFixed(1)}%;background:${c}"></span></span></div>`).join("")}</div><div style="position:relative;height:16px;font-size:.72rem;color:#64748b">${[10, 100, 1000].map(v => `<span style="position:absolute;left:${p(v)}%;transform:translateX(-50%)">${fr(v)} Mt</span>`).join("")}</div>`;
  window.TH.kpis("#chim-kpis", [["4 000 Mt", ["de ciment par an", "le produit le plus fabriqué au monde"], "Ciment"], ["1 900 Mt", ["d'acier brut par an"], "Acier"], ["≈ 150 Mt", ["d'azote fixé en ammoniac", "la base des engrais"], "Ammoniac"], ["945 kJ/mol", ["la triple liaison N≡N", "l'une des plus fortes"], "Azote de l'air"]]);
}

/* tables standard (25 °C, 1 bar) : ΔfH° (kJ/mol), S° (J/mol/K) */
const TD = { "CH₄(g)": [-74.8, 186.3], "O₂(g)": [0, 205.2], "CO₂(g)": [-393.5, 213.8], "H₂O(l)": [-285.8, 69.9], "H₂O(g)": [-241.8, 188.8], "C₃H₈(g)": [-103.8, 270.3], "C₈H₁₈(l)": [-250.1, 361.0], "C₂H₅OH(l)": [-277.7, 160.7], "C₆H₁₂O₆(s)": [-1273.3, 212.1], "Fe(s)": [0, 27.3], "Fe₂O₃(s)": [-824.2, 87.4], "Al(s)": [0, 28.3], "Al₂O₃(s)": [-1675.7, 50.9], "CaO(s)": [-635.1, 38.1], "Ca(OH)₂(s)": [-986.1, 83.4], "CaCO₃(s)": [-1206.9, 91.7], "N₂(g)": [0, 191.6], "H₂(g)": [0, 130.7], "NH₃(g)": [-45.9, 192.8], "H₂O(s)": [-291.8, 41.0], "C(diamant)": [1.9, 2.4], "C(graphite)": [0, 5.7] };
const RX = [
  ["Gaz de la cuisinière : combustion du méthane (eau en vapeur)", [["CH₄(g)", 1], ["O₂(g)", 2]], [["CO₂(g)", 1], ["H₂O(g)", 2]], "La flamme bleue de la gazinière ; le chauffage au gaz."],
  ["Chaudière à condensation : méthane, eau condensée", [["CH₄(g)", 1], ["O₂(g)", 2]], [["CO₂(g)", 1], ["H₂O(l)", 2]], "Même réaction, mais la vapeur d'eau des fumées est condensée : on récupère 88 kJ/mol de plus."],
  ["Bouteille de camping : combustion du propane", [["C₃H₈(g)", 1], ["O₂(g)", 5]], [["CO₂(g)", 3], ["H₂O(g)", 4]], "Le réchaud, le barbecue au gaz."],
  ["Moteur à essence : combustion de l'octane", [["C₈H₁₈(l)", 1], ["O₂(g)", 12.5]], [["CO₂(g)", 8], ["H₂O(g)", 9]], "Environ 44 kJ par gramme d'essence."],
  ["Bioéthanol : combustion de l'éthanol", [["C₂H₅OH(l)", 1], ["O₂(g)", 3]], [["CO₂(g)", 2], ["H₂O(g)", 3]], "Le carburant E85, une lampe à alcool."],
  ["Notre corps : « combustion » du glucose (respiration)", [["C₆H₁₂O₆(s)", 1], ["O₂(g)", 6]], [["CO₂(g)", 6], ["H₂O(l)", 6]], "La même énergie que si le sucre brûlait, libérée lentement par les enzymes : 15,6 kJ (3,7 kcal) par gramme."],
  ["Chauffe-mains jetable : la rouille du fer", [["Fe(s)", 4], ["O₂(g)", 3]], [["Fe₂O₃(s)", 2]], "De la poudre de fer qui s'oxyde en quelques minutes au lieu de quelques années."],
  ["Soudure des rails : la thermite", [["Al(s)", 2], ["Fe₂O₃(s)", 1]], [["Al₂O₃(s)", 1], ["Fe(s)", 2]], "L'aluminium arrache l'oxygène à l'oxyde de fer ; le fer sort fondu, à plus de 2 500 °C."],
  ["Chaux vive dans l'eau (extinction de la chaux)", [["CaO(s)", 1], ["H₂O(l)", 1]], [["Ca(OH)₂(s)", 1]], "Le mélange peut bouillir ; utilisé pour les plats auto-chauffants."],
  ["Four à chaux et à ciment : cuisson du calcaire", [["CaCO₃(s)", 1]], [["CaO(s)", 1], ["CO₂(g)", 1]], "Endothermique : il faut chauffer au-delà de 840 °C, et le CO₂ sort du calcaire lui-même."],
  ["Engrais : synthèse de l'ammoniac (Haber-Bosch)", [["N₂(g)", 1], ["H₂(g)", 3]], [["NH₃(g)", 2]], "Exothermique mais favorisée par le froid : d'où le compromis industriel (partie 8)."],
  ["Électrolyse de l'eau (hydrogène)", [["H₂O(l)", 1]], [["H₂(g)", 1], ["O₂(g)", 0.5]], "Jamais spontanée : il faut fournir au moins 237 kJ/mol d'électricité (1,23 V)."],
  ["Fonte de la glace", [["H₂O(s)", 1]], [["H₂O(l)", 1]], "Endothermique, mais le désordre l'emporte au-dessus de 0 °C."],
  ["Le diamant devient graphite", [["C(diamant)", 1]], [["C(graphite)", 1]], "Possible, mais infiniment lent à température ordinaire."]];
const fmtEq = l => l.map(([sp, n]) => `${n === 1 ? "" : String(n).replace(".", ",") + " "}${sp.replace(/\(.*\)/, "")}`).join(" + ");
function reaction() {
  const r = RX[+$("#ch-rx").value], Tc = +$("#ch-rxT").value, T = Tc + 273.15; $("#ch-rxT-v").textContent = Tc + " °C";
  const sum = (l, k) => l.reduce((a, [sp, n]) => a + n * TD[sp][k], 0);
  const Hr = sum(r[1], 0), Hp = sum(r[2], 0), dH = Hp - Hr, dS = sum(r[2], 1) - sum(r[1], 1), dG = dH - T * dS / 1000, Tinv = dS !== 0 ? dH * 1000 / dS - 273.15 : null;
  const W = 900, H = 230, lo = Math.min(Hr, Hp, 0) - 60, hi = Math.max(Hr, Hp, 0) + 60, y = v => 30 + (hi - v) / (hi - lo) * (H - 60);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11.5px">`;
  s += `<line x1="40" x2="${W - 20}" y1="${y(0)}" y2="${y(0)}" stroke="#cbd5e1" stroke-dasharray="4 4"/><text x="${W - 22}" y="${y(0) - 4}" text-anchor="end" style="fill:#94a3b8">éléments simples (référence 0)</text>`;
  s += `<line x1="80" x2="330" y1="${y(Hr)}" y2="${y(Hr)}" stroke="currentColor" stroke-width="4"/><text x="205" y="${y(Hr) - 8}" text-anchor="middle" font-weight="700" style="fill:currentColor">${fmtEq(r[1])}</text><text x="205" y="${y(Hr) + 16}" text-anchor="middle" style="fill:#64748b">Σ ΔfH° réactifs = ${fr(Hr, 1)} kJ</text>`;
  s += `<line x1="570" x2="820" y1="${y(Hp)}" y2="${y(Hp)}" stroke="${dH < 0 ? "#16a34a" : "#dc2626"}" stroke-width="4"/><text x="695" y="${y(Hp) - 8}" text-anchor="middle" font-weight="700" style="fill:${dH < 0 ? "#16a34a" : "#dc2626"}">${fmtEq(r[2])}</text><text x="695" y="${y(Hp) + 16}" text-anchor="middle" style="fill:#64748b">Σ ΔfH° produits = ${fr(Hp, 1)} kJ</text>`;
  s += `<line x1="340" y1="${y(Hr)}" x2="560" y2="${y(Hp)}" stroke="${dH < 0 ? "#16a34a" : "#dc2626"}" stroke-width="2.5" marker-end="url(#rxa)"/><text x="450" y="${(y(Hr) + y(Hp)) / 2 - 8}" text-anchor="middle" font-weight="800" style="fill:${dH < 0 ? "#16a34a" : "#dc2626"}">ΔH° = ${dH > 0 ? "+" : ""}${fr(dH, 1)} kJ</text>`;
  s += `<defs><marker id="rxa" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="${dH < 0 ? "#16a34a" : "#dc2626"}"/></marker></defs>`;
  $("#ch-rx-out").innerHTML = s + "</svg>";
  const verdict = dG < 0 ? `<b style="color:#16a34a">spontanée</b> à ${Tc} °C` : `<b style="color:#dc2626">non spontanée</b> à ${Tc} °C (il faut fournir au moins ${fr(dG, 0)} kJ d'énergie utile)`;
  const inv = Tinv != null && Tinv > 3000 && dH < 0 ? " Le désordre joue très peu ici : la réaction est spontanée à toutes les températures usuelles." : Tinv != null && Tinv > -273 && Math.sign(dH) === Math.sign(dS) ? ` Elle change de sens vers <b>${fr(Tinv, 0)} °C</b> (T = ΔH / ΔS) : ${dH > 0 ? "spontanée au-dessus" : "spontanée en dessous"}.` : (dH < 0 && dS > 0 ? " Elle est spontanée à toute température." : dH > 0 && dS < 0 ? " Elle n'est spontanée à aucune température." : "");
  const K = Math.exp(-dG * 1000 / (R * T));
  $("#ch-rx-txt").innerHTML = `<ul><li><b>${fmtEq(r[1])} → ${fmtEq(r[2])}</b> : ${r[3]}</li><li><b>ΔH°</b> = ${fr(dH, 1)} kJ/mol (${dH < 0 ? "exothermique : la réaction chauffe" : "endothermique : il faut chauffer"}) ; <b>ΔS°</b> = ${fr(dS, 1)} J/mol/K (${dS > 0 ? "plus de désordre, souvent parce qu'il se forme du gaz" : "moins de désordre"}).</li><li><b>ΔG = ΔH − TΔS</b> = ${fr(dH, 1)} − ${fr(T, 0)} × ${fr(dS / 1000, 4)} = <b>${fr(dG, 1)} kJ/mol</b> : réaction ${verdict}.${inv}</li><li>Constante d'équilibre K = exp(−ΔG/RT) ≈ ${K > 1e6 || K < 1e-6 ? K.toExponential(1).replace(".", ",") : fr(K, 3)} ${K > 1e6 ? "(réaction pratiquement totale)" : K < 1e-6 ? "(presque rien ne réagit)" : "(équilibre partagé)"}.</li></ul><p class="muted" style="font-size:.78rem;margin:4px 0 0">Approximation d'Ellingham : ΔH et ΔS supposés constants avec la température ; tables standard à 25 °C (valeurs de référence usuelles).</p>`;
}
function quadrants() {
  const el = $("#ch-quadrants"); if (!el) return;
  const W = 900, H = 330, cx = 450, cy = 165;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11.5px">`;
  const Q = [[cx, 10, "#dcfce7", "ΔH < 0, ΔS > 0", "Toujours spontanée", "combustion du gaz, du bois ; poudre noire ; chauffe-mains", 0, 1], [10, 10, "#fef3c7", "ΔH > 0, ΔS > 0", "Spontanée à haute température", "fonte de la glace (> 0 °C) ; four à chaux (> 840 °C) ; poche de froid", 0, 0], [cx, cy, "#e0f2fe", "ΔH < 0, ΔS < 0", "Spontanée à basse température", "congélation (< 0 °C) ; rosée ; synthèse de l'ammoniac", 1, 1], [10, cy, "#fee2e2", "ΔH > 0, ΔS < 0", "Jamais spontanée", "photosynthèse (il faut la lumière) ; électrolyse ; recharge d'une batterie", 1, 0]];
  Q.forEach(([x, y, c, t1, t2, t3]) => s += `<rect x="${x}" y="${y}" width="${cx - 20}" height="${cy - 20}" rx="10" fill="${c}"/><text x="${x + (cx - 20) / 2}" y="${y + 40}" text-anchor="middle" font-weight="800" style="fill:currentColor">${t1}</text><text x="${x + (cx - 20) / 2}" y="${y + 64}" text-anchor="middle" font-weight="700" style="fill:#334155">${t2}</text><text x="${x + (cx - 20) / 2}" y="${y + 92}" text-anchor="middle" style="fill:#475569">${t3}</text>`);
  s += `<line x1="${cx - 5}" y1="5" x2="${cx - 5}" y2="${H - 5}" stroke="#94a3b8"/><line x1="5" y1="${cy - 5}" x2="${W - 5}" y2="${cy - 5}" stroke="#94a3b8"/>`;
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">ΔG = ΔH − TΔS : le signe de ΔH dit si la réaction dégage de la chaleur, celui de ΔS si elle crée du désordre ; la température arbitre quand les deux s'opposent.</p>`;
}
function evScale() {
  const el = $("#ch-ev"); if (!el) return;
  const E = [["Agitation thermique à 25 °C (kT)", 0.026, "#94a3b8"], ["Liaison hydrogène", 0.2, "#7dd3fc"], ["Photon infrarouge (chaleur)", 0.5, "#fca5a5"], ["Photon de lumière visible (rouge à violet)", 2.5, "#f59e0b"], ["Liaison covalente C–H", 4.3, "#2563eb"], ["Liaison triple de l'azote N≡N", 9.8, "#7c3aed"], ["Photon ultraviolet (coups de soleil)", 4.5, "#a855f7"], ["Rayons X (radiographie)", 5e4, "#64748b"], ["Fission d'un noyau d'uranium", 2e8, "#dc2626"]];
  const lo = -2, hi = 9, p = v => (Math.log10(v) - lo) / (hi - lo) * 100;
  el.innerHTML = `<div class="bars">${E.sort((a, b) => a[1] - b[1]).map(([l, v, c]) => `<div class="bar-row"><span class="lab">${l}</span><span class="val">${v >= 1e4 ? v.toExponential(0).replace("e+", " × 10^") : fr(v, v < 1 ? 3 : 1)} eV</span><span class="track"><span class="fill" style="width:${p(v).toFixed(1)}%;background:${c}"></span></span></div>`).join("")}</div><p class="muted" style="font-size:.8rem;margin:2px 0 0">La chimie se joue entre 0,1 et 10 eV : l'échelle des électrons externes et de la lumière visible. 1 eV par molécule ≈ 96 kJ/mol.</p>`;
}

/* chapitre 1 : masse → moles → molécules */
const MOL = [["eau (H₂O)", 18.02], ["sel (NaCl)", 58.44], ["sucre (saccharose)", 342.3], ["glucose", 180.16], ["CO₂", 44.01], ["méthane", 16.04], ["éthanol", 46.07], ["paracétamol", 151.16], ["fer", 55.85], ["or", 196.97], ["carbone (graphite, diamant)", 12.01]];
function mole() {
  const m = +$("#ch-m").value || 0, M = MOL[+$("#ch-mol").value][1], n = m / M, N = n * 6.022e23;
  window.TH.kpis("#ch-mole", [[fr(M, 2) + " g/mol", ["masse d'une mole"], "Masse molaire"], [n < 0.01 ? n.toExponential(2).replace(".", ",") : fr(n, 3) + " mol", ["n = m / M"], "Quantité de matière"], [N.toExponential(2).replace(".", ",").replace("e+", " × 10^"), ["n × 6,022·10²³"], "Nombre de molécules (ou d'atomes)"]]);
}
/* chapitre 2 : formes VSEPR */
function vsepr() {
  const el = $("#ch-vsepr"); if (!el) return;
  const F = [["Linéaire", "CO₂", "180°", 2, 0, "deux doubles liaisons, aucune paire libre sur le carbone"], ["Triangle plat", "BF₃, formaldéhyde", "120°", 3, 0, "trois paires autour de l'atome central"], ["Tétraèdre", "CH₄ (méthane)", "109,5°", 4, 0, "quatre liaisons : la forme de base du carbone"], ["Pyramide", "NH₃ (ammoniac)", "107°", 3, 1, "une paire libre referme un peu les angles"], ["Coudée", "H₂O (eau)", "104,5°", 2, 2, "deux paires libres : molécule polaire"]];
  const W = 900, H = 220, cw = W / F.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px">`;
  F.forEach(([n, ex, ang, b, lp], i) => {
    const cx = cw * i + cw / 2, cy = 85; let dirs = [];
    if (b + lp === 2) dirs = [180, 0]; else if (b + lp === 3) dirs = [90, 210, 330]; else dirs = [90, 200, 340, 270];
    if (n === "Pyramide") dirs = [90, 210, 330, 270]; if (n === "Coudée") dirs = [215, 325, 60, 120];
    dirs.forEach((a, k) => { const r = a * Math.PI / 180, x = cx + 48 * Math.cos(r), y = cy - 48 * Math.sin(r), lone = k >= b; s += lone ? `<ellipse cx="${cx + 30 * Math.cos(r)}" cy="${cy - 30 * Math.sin(r)}" rx="13" ry="8" transform="rotate(${-a} ${cx + 30 * Math.cos(r)} ${cy - 30 * Math.sin(r)})" fill="#fde68a" stroke="#f59e0b"/>` : `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#475569" stroke-width="4"${n === "Tétraèdre" && k === 3 ? ' stroke-dasharray="4 3"' : ""}/><circle cx="${x}" cy="${y}" r="11" fill="#e2e8f0" stroke="#64748b"/>`; });
    s += `<circle cx="${cx}" cy="${cy}" r="15" fill="#2563eb"/><text x="${cx}" y="${H - 56}" text-anchor="middle" font-weight="800" style="fill:currentColor">${n}</text><text x="${cx}" y="${H - 40}" text-anchor="middle" style="fill:#2563eb">${ex}</text><text x="${cx}" y="${H - 24}" text-anchor="middle" style="fill:#475569">angle ${ang}</text>`;
  });
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">Bleu : atome central ; gris : atomes liés ; jaune : paires d'électrons libres. Le tétraèdre est en trois dimensions (une liaison pointe vers l'arrière).</p>`;
}
/* chapitre 4 : masse volumique d'un métal */
const MET = [["Cuivre", "cubique à faces centrées", 4, 63.55, 361.5, 8.96], ["Aluminium", "cubique à faces centrées", 4, 26.98, 404.9, 2.70], ["Or", "cubique à faces centrées", 4, 196.97, 407.8, 19.3], ["Fer (α)", "cubique centré", 2, 55.85, 286.7, 7.87], ["Tungstène", "cubique centré", 2, 183.84, 316.5, 19.3]];
function maille() {
  const el = $("#ch-maille"); if (!el) return;
  const [n, st, Z, M, a, rho] = MET[+$("#ch-metal").value], calc = Z * M / 6.022e23 / Math.pow(a * 1e-10, 3);
  const comp = Z === 4 ? 74 : 68;
  const W = 900, H = 230, s0 = 120, ox = 120, oy = 50, d = 45;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:12px">`;
  const P = (x, y, z) => [ox + x * s0 + z * d, oy + (1 - y) * s0 + 20 - z * d * .6];
  const cube = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  E.forEach(([a1, b1]) => { const p = P(...cube[a1]), q = P(...cube[b1]); s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#94a3b8"/>`; });
  let at = cube.map(c => [c, 9, "#64748b"]);
  if (Z === 4) at = at.concat([[.5, .5, 0], [.5, .5, 1], [.5, 0, .5], [.5, 1, .5], [0, .5, .5], [1, .5, .5]].map(c => [c, 11, "#d97706"])); else at.push([[.5, .5, .5], 12, "#d97706"]);
  at.sort((u, v) => u[0][2] - v[0][2]).reverse().forEach(([c, r, col]) => { const p = P(...c); s += `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${col}" stroke="#fff"/>`; });
  s += `<text x="420" y="50" font-weight="800">${n} : ${st}</text><text x="420" y="78">Atomes par maille : ${Z === 4 ? "8 sommets × 1/8 + 6 faces × 1/2 = 4" : "8 sommets × 1/8 + 1 au centre = 2"}</text><text x="420" y="104">Côté de la maille : a = ${fr(a, 1)} pm (mesuré par diffraction des rayons X)</text><text x="420" y="130">Masse molaire : ${fr(M, 2)} g/mol</text><text x="420" y="160" font-weight="800" style="fill:#2563eb">ρ = ${Z} × ${fr(M, 2)} / (6,022·10²³ × a³) = ${fr(calc, 2)} g/cm³</text><text x="420" y="184" style="fill:#16a34a">valeur mesurée : ${fr(rho, 2)} g/cm³</text><text x="420" y="208" style="fill:#64748b">compacité : ${comp} % de l'espace occupé</text>`;
  el.innerHTML = s + "</svg>";
}
/* chapitre 5 : tableau d'avancement */
function avancement() {
  const el = $("#ch-avancement"); if (!el) return;
  const n1 = +$("#ch-n1").value, n2 = +$("#ch-n2").value, xm = Math.min(n1, n2 / 2), x = xm * +$("#ch-x").value / 100;
  $("#ch-n1-v").textContent = fr(n1, 1) + " mol"; $("#ch-n2-v").textContent = fr(n2, 1) + " mol"; $("#ch-x-v").textContent = "x = " + fr(x, 2) + " mol";
  const lim = n1 === n2 / 2 ? "les deux réactifs sont épuisés en même temps (mélange stœchiométrique)" : n1 < n2 / 2 ? "le méthane est le réactif limitant : il reste de l'oxygène" : "l'oxygène est le réactif limitant : il reste du méthane (dans une chaudière, combustion incomplète et risque de monoxyde de carbone)";
  const row = (t, a, b, c, d) => `<tr><td><b>${t}</b></td><td>${a}</td><td>${b}</td><td>${c}</td><td>${d}</td></tr>`;
  const v = e => fr(Math.max(0, e), 2);
  const sp = [["CH₄", n1 - x, "#64748b"], ["O₂", n2 - 2 * x, "#0ea5e9"], ["CO₂", x, "currentColor"], ["H₂O", 2 * x, "#2563eb"]], mx = Math.max(n1, n2, 2 * xm, 1);
  el.innerHTML = `<div class="table-scroll"><table class="cmp-t ro-t"><thead><tr><th>État</th><th>CH₄</th><th>2 O₂</th><th>CO₂</th><th>2 H₂O</th></tr></thead><tbody>${row("Au départ", v(n1), v(n2), 0, 0)}${row("En cours (avancement x)", "n₁ − x = " + v(n1 - x), "n₂ − 2x = " + v(n2 - 2 * x), "x = " + v(x), "2x = " + v(2 * x))}${row("À la fin (x max = " + v(xm) + ")", v(n1 - xm), v(n2 - 2 * xm), v(xm), v(2 * xm))}</tbody></table></div><div class="bars" style="margin-top:8px">${sp.map(([l, q, c]) => `<div class="bar-row"><span class="lab">${l}</span><span class="val">${v(q)} mol</span><span class="track"><span class="fill" style="width:${(100 * Math.max(0, q) / mx).toFixed(1)}%;background:${c}"></span></span></div>`).join("")}</div><p class="muted" style="font-size:.85rem;margin:6px 0 0">Avancement maximal x max = min(n₁ ; n₂ / 2) = ${v(xm)} mol : ${lim}.</p>`;
}
/* chapitre 9 : pharmacocinétique d'ordre 1 */
function pharma() {
  const el = $("#ch-pharma"); if (!el) return;
  const t12 = +$("#ch-t12").value, tau = +$("#ch-tau").value; $("#ch-t12-v").textContent = fr(t12, 1) + " h"; $("#ch-tau-v").textContent = tau + " h";
  const k = Math.log(2) / t12, T = 48, pts = []; let c = 0;
  for (let t = 0; t <= T; t += 0.1) { if (Math.abs(t % tau) < 0.05 || t < 0.05) c += 1; pts.push([t, c]); c *= Math.exp(-k * 0.1); }
  const W = 900, H = 260, m = { l: 44, r: 14, t: 12, b: 28 }, x = d3.scaleLinear([0, T], [m.l, W - m.r]), ymax = Math.max(...pts.map(p => p[1])) * 1.1, y = d3.scaleLinear([0, ymax], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
  y.ticks(5).forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#eef2f7"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${fr(v, 1)}</text>`);
  for (let t = 0; t <= T; t += 6) s += `<text x="${x(t)}" y="${H - 8}" text-anchor="middle" style="fill:#64748b">${t} h</text>`;
  s += `<polyline points="${pts.map(([t, v]) => `${x(t)},${y(v)}`).join(" ")}" fill="none" stroke="#7c3aed" stroke-width="2.2"/>`;
  const css = 1 / (1 - Math.exp(-k * tau)); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(css)}" y2="${y(css)}" stroke="#dc2626" stroke-dasharray="5 4"/><text x="${W - m.r}" y="${y(css) - 4}" text-anchor="end" style="fill:#dc2626">pic à l'équilibre : ${fr(css, 2)} × la dose</text>`;
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">Concentration en unités de « dose » ; absorption supposée instantanée. Si l'intervalle est court par rapport à la demi-vie, le médicament s'accumule (plateau élevé) ; s'il est long, la concentration retombe presque à zéro entre deux prises.</p>`;
}
/* chapitre 12 : diagramme potentiel-pH du fer (simplifié) */
function pourbaix() {
  const el = $("#ch-pourbaix"); if (!el) return;
  const W = 900, H = 360, m = { l: 50, r: 20, t: 12, b: 32 }, x = d3.scaleLinear([0, 14], [m.l, W - m.r]), y = d3.scaleLinear([-1.2, 1.6], [H - m.b, m.t]);
  const L = (pts, c, w = 2.2, d = "") => `<polyline points="${pts.map(([p, e]) => `${x(p)},${y(e)}`).join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px">`;
  // zones (polygones approchés, concentration 10⁻⁶ mol/L)
  const poly = (pts, c) => `<polygon points="${pts.map(([p, e]) => `${x(p)},${y(e)}`).join(" ")}" fill="${c}"/>`;
  s += poly([[0, -1.2], [14, -1.2], [14, -0.88], [9.4, -0.6], [0, -0.62]], "#cbd5e1");          // immunité
  s += poly([[0, -0.62], [9.4, -0.6], [6.4, 0.06], [1.6, 0.77], [0, 0.77]], "#fecaca");                     // corrosion Fe2+
  s += poly([[0, 0.77], [0, 1.6], [1.6, 1.6], [1.6, 0.77]], "#fca5a5");                         // Fe3+
  s += poly([[1.6, 0.77], [1.6, 1.6], [14, 1.6], [14, -0.88], [9.4, -0.6], [6.4, 0.06]], "#bbf7d0"); // passivation oxydes
  s += L([[0, 1.23], [14, 1.23 - 0.059 * 14]], "#2563eb", 1.6, "6 4") + L([[0, 0], [14, -0.059 * 14]], "#2563eb", 1.6, "6 4");
  s += `<text x="${x(13.5)}" y="${y(1.23 - 0.059 * 13.5) - 6}" text-anchor="end" style="fill:#2563eb">O₂ / H₂O</text><text x="${x(13.5)}" y="${y(-0.059 * 13.5) - 6}" text-anchor="end" style="fill:#2563eb">H₂O / H₂</text><text x="${x(7.4)}" y="${y(0.05)}" style="fill:#1d4ed8" font-style="italic">eau stable entre les deux pointillés</text>`;
  [[3, -0.9, "IMMUNITÉ : le fer reste métal", "#334155"], [2.5, 0.05, "CORROSION : le fer se dissout (Fe²⁺)", "#b91c1c"], [0.3, 1.2, "Fe³⁺", "#991b1b"], [6.2, 1.35, "PASSIVATION : couche d'oxyde (rouille, Fe₂O₃)", "#166534"]].forEach(([p, e, t, c]) => s += `<text x="${x(p)}" y="${y(e)}" font-weight="800" style="fill:${c}">${t}</text>`);
  [0, 2, 4, 6, 7, 8, 10, 12, 14].forEach(v => s += `<text x="${x(v)}" y="${H - 10}" text-anchor="middle" style="fill:#64748b">pH ${v}</text>`);
  [-1, -0.5, 0, 0.5, 1, 1.5].forEach(v => s += `<text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${fr(v, 1)} V</text>`);
  s += `<line x1="${x(12.5)}" x2="${x(12.5)}" y1="${m.t}" y2="${H - m.b}" stroke="currentColor" stroke-dasharray="3 3"/><text x="${x(12.4)}" y="${m.t + 12}" text-anchor="end" style="fill:currentColor">béton sain</text><line x1="${x(7)}" x2="${x(7)}" y1="${m.t}" y2="${H - m.b}" stroke="#94a3b8" stroke-dasharray="3 3"/><text x="${x(7) - 3}" y="${m.t + 12}" text-anchor="end" style="fill:#475569">eau neutre</text>`;
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">Diagramme simplifié du fer dans l'eau à 25 °C (frontières approchées, ions dissous à 10⁻⁶ mol/L), d'après la méthode de M. Pourbaix. Le domaine d'immunité du fer est entièrement sous la ligne de l'eau : dans l'eau, le fer est toujours attaqué, sauf s'il est protégé par une couche d'oxyde (milieu basique) ou par un métal plus réducteur (zinc).</p>`;
}
/* chapitre 13 : ébullition des alcanes */
function alcanes() {
  const el = $("#ch-alcanes"); if (!el) return;
  const A = [["méthane", -162], ["éthane", -89], ["propane", -42], ["butane", -0.5], ["pentane", 36], ["hexane", 69], ["heptane", 98], ["octane", 126], ["nonane", 151], ["décane", 174]];
  const W = 900, H = 260, m = { l: 50, r: 14, t: 14, b: 40 }, x = d3.scaleLinear([1, 10], [m.l + 20, W - m.r - 20]), y = d3.scaleLinear([-180, 200], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
  [-150, -100, -50, 0, 50, 100, 150, 200].forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 20 ? "#f59e0b" : "#eef2f7"}"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${v} °C</text>`);
  s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(20)}" y2="${y(20)}" stroke="#f59e0b" stroke-dasharray="5 4"/><text x="${W - m.r}" y="${y(20) - 4}" text-anchor="end" style="fill:#b45309">20 °C : au-dessous, gaz ; au-dessus, liquide</text>`;
  s += `<polyline points="${A.map(([, t], i) => `${x(i + 1)},${y(t)}`).join(" ")}" fill="none" stroke="#2563eb" stroke-width="2.2"/>`;
  A.forEach(([n, t], i) => s += `<circle cx="${x(i + 1)}" cy="${y(t)}" r="5" fill="${t < 20 ? "#0ea5e9" : "#2563eb"}"/><text x="${x(i + 1)}" y="${H - 24}" text-anchor="middle" style="fill:currentColor">${n}</text><text x="${x(i + 1)}" y="${H - 10}" text-anchor="middle" style="fill:#64748b">C${i + 1}</text><text x="${x(i + 1) + 6}" y="${y(t) - 6}" style="fill:#475569">${fr(t, t % 1 ? 1 : 0)}</text>`);
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">Gaz de ville et de briquet (C1 à C4), essence (C5 à C10 environ), kérosène et gazole au-delà. Plus la chaîne est longue, plus les forces de van der Waals entre molécules sont fortes.</p>`;
}

/* chapitre 15 : simulateur « qui réagit avec quoi ? » */
let PT = null, PTsel = [], PTmode = "paire", PTT = 25;
const OX = { H: [1, -1], Xe: [],  Li: [1], Be: [2], B: [3], C: [4, -4], N: [5, -3], O: [-2], F: [-1], Na: [1], Mg: [2], Al: [3], Si: [4, -4], P: [5, -3], S: [6, -2], Cl: [7, -1], K: [1], Ca: [2], Sc: [3], Ti: [4], V: [5], Cr: [3], Mn: [2], Fe: [3], Co: [2], Ni: [2], Cu: [2], Zn: [2], Ga: [3], Ge: [4], As: [3, -3], Se: [4, -2], Br: [5, -1], Rb: [1], Sr: [2], Y: [3], Zr: [4], Nb: [5], Mo: [6], Tc: [7], Ru: [4], Rh: [3], Pd: [2], Ag: [1], Cd: [2], In: [3], Sn: [4], Sb: [3, -3], Te: [4, -2], I: [5, -1], Cs: [1], Ba: [2], Hf: [4], Ta: [5], W: [6], Re: [7], Os: [4], Ir: [3], Pt: [2], Au: [3], Hg: [2], Tl: [1], Pb: [2], Bi: [3], Po: [2, -2], At: [-1], Fr: [1], Ra: [2], Th: [4], U: [6], Pu: [4], Ce: [3] };
const KNOWN = { "NaCl": ["chlorure de sodium, le sel de cuisine", -411], "KCl": ["chlorure de potassium (sylvite, engrais)", -437], "LiCl": ["chlorure de lithium (saumures des salars)", -409], "CsCl": ["chlorure de césium", -443], "HCl": ["chlorure d'hydrogène : dissous dans l'eau, l'acide chlorhydrique (suc gastrique)", -92], "HF": ["fluorure d'hydrogène, qui grave le verre", -273], "H₂O": ["l'eau", -286], "CO₂": ["dioxyde de carbone", -394], "CH₄": ["méthane, le gaz naturel", -75], "NH₃": ["ammoniac, base des engrais", -46], "H₂S": ["sulfure d'hydrogène (odeur d'œuf pourri)", -21], "SiO₂": ["silice : le sable, le quartz, le verre", -911], "Al₂O₃": ["alumine : corindon, rubis, saphir ; couche qui protège l'aluminium", -1676], "Fe₂O₃": ["oxyde de fer : la rouille, l'hématite", -824], "MgO": ["oxyde de magnésium (éclair des anciens flashs photo)", -601], "CaO": ["chaux vive", -635], "Na₂O": ["oxyde de sodium", -414], "K₂O": ["oxyde de potassium", -363], "CuO": ["oxyde de cuivre (noir)", -157], "ZnO": ["oxyde de zinc, crème solaire", -350], "TiO₂": ["dioxyde de titane, pigment blanc des peintures", -944], "SO₃": ["trioxyde de soufre : dans l'eau, l'acide sulfurique", -396], "P₂O₅": ["oxyde de phosphore, très avide d'eau", -1505], "N₂O₅": ["pentoxyde d'azote (l'azote et l'oxygène ne réagissent qu'à très haute température : oxydes d'azote des moteurs)", 11], "CaF₂": ["fluorure de calcium, la fluorine", -1220], "NaF": ["fluorure de sodium (dentifrices)", -576], "AgCl": ["chlorure d'argent, sensible à la lumière (photographie)", -127], "AgBr": ["bromure d'argent, base de la photo argentique", -100], "NaH": ["hydrure de sodium", -56], "LiH": ["hydrure de lithium", -91], "CaH₂": ["hydrure de calcium", -181], "SiH₄": ["silane (fabrication des puces)", 34], "ZnS": ["sulfure de zinc, la blende", -206], "PbS": ["sulfure de plomb, la galène", -100], "FeCl₃": ["chlorure de fer (traitement de l'eau, gravure des circuits)", -399], "AlCl₃": ["chlorure d'aluminium", -704], "CuCl₂": ["chlorure de cuivre", -220], "MgCl₂": ["chlorure de magnésium (eau de mer)", -641], "CaCl₂": ["chlorure de calcium (sel de déneigement)", -796], "CCl₄": ["tétrachlorure de carbone", -128], "PCl₅": ["pentachlorure de phosphore", -444], "SiC": ["carbure de silicium, abrasif et électronique de puissance", -73], "WC": ["carbure de tungstène, outils de coupe", -40], "Fe₃C": ["cémentite (dans l'acier)", 25], "UO₃": ["oxyde d'uranium", -1224], "BN": ["nitrure de bore", -254], "Li₂O": ["oxyde de lithium", -598], "SnO₂": ["oxyde d'étain, la cassitérite", -578], "PbO": ["oxyde de plomb", -219], "KF": ["fluorure de potassium", -568], "LiF": ["fluorure de lithium", -616], "NaBr": ["bromure de sodium", -361], "NaI": ["iodure de sodium (sel iodé)", -288], "KBr": ["bromure de potassium (ancien sédatif)", -394], "KI": ["iodure de potassium (comprimés distribués autour des centrales nucléaires)", -328], "BaO": ["oxyde de baryum", -548], "SrO": ["oxyde de strontium", -592], "BeO": ["oxyde de béryllium, céramique", -609], "B₂O₃": ["oxyde de bore, verre borosilicaté (Pyrex)", -1273], "BCl₃": ["trichlorure de bore", -427], "SiCl₄": ["tétrachlorure de silicium (purification du silicium)", -687], "GeO₂": ["oxyde de germanium (fibres optiques)", -580], "Al₂S₃": ["sulfure d'aluminium", -724], "Na₂S": ["sulfure de sodium", -365], "K₂S": ["sulfure de potassium", -380], "CaS": ["sulfure de calcium", -482], "CuS": ["sulfure de cuivre (covellite)", -53], "Ag₂S": ["sulfure d'argent : le noircissement de l'argenterie", -32], "Li₃N": ["nitrure de lithium (le lithium réagit même avec l'azote de l'air)", -164], "Mg₃N₂": ["nitrure de magnésium", -461], "AlN": ["nitrure d'aluminium, céramique de l'électronique", -318], "Ca₃N₂": ["nitrure de calcium", -431], "TiCl₄": ["tétrachlorure de titane (fabrication du titane et du pigment blanc)", -804], "TiN": ["nitrure de titane, revêtement doré des forets", -338], "Al₄C₃": ["carbure d'aluminium", -209], "Be₂C": ["carbure de béryllium", -117], "ZnCl₂": ["chlorure de zinc (soudure)", -415], "CdS": ["sulfure de cadmium, pigment jaune", -162], "HgS": ["sulfure de mercure, le cinabre (vermillon)", -58], "HBr": ["bromure d'hydrogène", -36], "HI": ["iodure d'hydrogène", 26.5], "PH₃": ["phosphine, gaz toxique", 5], "AsH₃": ["arsine, gaz très toxique", 66], "MnO": ["oxyde de manganèse", -385], "NiO": ["oxyde de nickel", -240], "CoO": ["oxyde de cobalt (bleu de cobalt des céramiques)", -238], "Cr₂O₃": ["oxyde de chrome, pigment vert ; couche qui rend l'inox inoxydable", -1140], "Ag₂O": ["oxyde d'argent (piles bouton)", -31], "HgO": ["oxyde de mercure : en le chauffant, Priestley et Lavoisier découvrent l'oxygène", -91], "MgF₂": ["fluorure de magnésium (traitement antireflet des lentilles)", -1124], "AlF₃": ["fluorure d'aluminium (électrolyse de l'aluminium)", -1510], "SF₆": ["hexafluorure de soufre, isolant électrique et puissant gaz à effet de serre", -1220], "CS₂": ["disulfure de carbone, solvant", 89], "SnCl₄": ["chlorure d'étain", -511], "PbCl₂": ["chlorure de plomb", -359], "BaCl₂": ["chlorure de baryum (couleur verte des feux d'artifice)", -856], "SrCl₂": ["chlorure de strontium (rouge des feux d'artifice)", -829], "CuCl₂": ["chlorure de cuivre (bleu-vert des feux d'artifice)", -220] };
const sub = n => n === 1 ? "" : String(n).split("").map(c => "₀₁₂₃₄₅₆₇₈₉"[c]).join("");
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const isMetal = e => ["alcalin", "alcalino", "transition", "pauvre", "lanthanide", "actinide"].includes(e.f);
function compose(A, B) {
  if (A.z === B.z) { const di = ["H", "N", "O", "F", "Cl", "Br", "I"].includes(A.s); return { t: "meme", f: di ? A.s + "₂" : A.s, txt: di ? `molécule diatomique ${A.s}₂ (les atomes se lient entre eux)` : isMetal(A) ? "le métal pur (liaison métallique)" : A.f === "gaznoble" ? "gaz monoatomique : ne se lie pas" : "solide covalent ou molécules de l'élément pur" }; }
  if (A.f === "gaznoble" || B.f === "gaznoble") { const g = A.f === "gaznoble" ? A : B, o = A.f === "gaznoble" ? B : A; if (["Xe", "Kr"].includes(g.s) && ["F", "O"].includes(o.s)) return { t: "covalent", f: g.s === "Xe" ? (o.s === "F" ? "XeF₂, XeF₄, XeF₆" : "XeO₃ (explosif)") : "KrF₂", txt: "les gaz nobles lourds réagissent seulement avec le fluor (et l'oxygène pour le xénon), découverte de 1962" }; return { t: "rien", txt: `pas de réaction : ${g.n.toLowerCase()} est un gaz noble, sa couche électronique est complète` }; }
  if (A.en == null || B.en == null) return { t: "inconnu", txt: "élément superlourd (Z ≥ 104), fabriqué artificiellement : pas impossible à étudier, mais très difficile. Ces éléments sont produits quelques atomes à la fois, en bombardant des noyaux lourds dans un accélérateur, et ils se désintègrent en quelques secondes ou millisecondes. Leur chimie s'étudie donc « atome par atome », par exemple en mesurant la vitesse à laquelle un composé volatil traverse une colonne. Les rares expériences montrent que le rutherfordium se comporte comme le zirconium et le hafnium (sa colonne), que le hassium forme un tétroxyde volatil comme l'osmium (2001), et que le copernicium et le flérovium sont plus volatils et moins réactifs que prévu, à cause des effets de la relativité sur leurs électrons, qui tournent à une vitesse proche de celle de la lumière. Pour les autres, on ne sait presque rien." };
  if (isMetal(A) && isMetal(B)) return { t: "alliage", txt: `deux métaux : pas de composé ionique, mais un <b>alliage</b> ou un composé intermétallique (comme le laiton cuivre-zinc, le bronze cuivre-étain, l'acier fer-carbone)` };
  const [c, a] = A.en <= B.en ? [A, B] : [B, A];
  const pos = (OX[c.s] || [3]).find(o => o > 0), neg = (OX[a.s] || []).find(o => o < 0);
  const d = Math.abs(A.en - B.en);
  if (!pos || !neg) return { t: d < 0.4 ? "covalent" : "polaire", f: "?", txt: "composé possible, mais la règle simple ne prévoit pas sa formule" };
  const g = gcd(pos, -neg), nc = -neg / g, na = pos / g;
  let f = c.s + sub(nc) + a.s + sub(na);
  if (c.s === "H" && a.s === "C") f = "CH₄"; if (c.s === "H" && ["N", "P", "As"].includes(a.s)) f = a.s + "H₃"; if (c.s === "H" && a.s === "Si") f = "SiH₄";
  const t = d > 1.7 ? "ionique" : d > 0.4 ? "polaire" : "covalent";
  return { t, f, d, c, a, pos, neg, nc, na, known: KNOWN[f] };
}
const COLT = { ionique: "#f59e0b", polaire: "#a78bfa", covalent: "#38bdf8", alliage: "#94a3b8", rien: "#f1f5f9", meme: "#e2e8f0", inconnu: "#fafafa" };
const LABT = { ionique: "liaison ionique (sel)", polaire: "covalente polaire", covalent: "covalente", alliage: "alliage (deux métaux)", rien: "pas de réaction (gaz noble)", inconnu: "inconnu" };
const POT = { Li: -3.04, K: -2.93, Rb: -2.98, Cs: -3.03, Ba: -2.91, Sr: -2.89, Ca: -2.87, Na: -2.71, Mg: -2.37, Be: -1.85, Al: -1.66, Ti: -1.63, Mn: -1.18, Zn: -0.76, Cr: -0.74, Fe: -0.44, Cd: -0.40, Co: -0.28, Ni: -0.25, Sn: -0.14, Pb: -0.13, Cu: 0.34, Ag: 0.80, Hg: 0.85, Pd: 0.95, Pt: 1.18, Au: 1.50, Ga: -0.53, In: -0.34, Tl: -0.34, Bi: 0.31, V: -1.18, Zr: -1.45, Y: -2.37, Sc: -2.03, La: -2.38, U: -1.80 };
const NOBLEM = ["Au", "Pt", "Ir", "Pd", "Rh", "Ru", "Os", "Ag"];
function reactif(e, m) {   // retourne [niveau 0-3, texte]
  if (e.f === "gaznoble") return [0, "gaz noble : ne réagit pas"];
  if (e.en == null) return [-1, "élément superlourd (Z ≥ 104), fabriqué artificiellement : pas impossible à étudier, mais très difficile. Ces éléments sont produits quelques atomes à la fois, en bombardant des noyaux lourds dans un accélérateur, et ils se désintègrent en quelques secondes ou millisecondes. Leur chimie s'étudie donc « atome par atome », par exemple en mesurant la vitesse à laquelle un composé volatil traverse une colonne. Les rares expériences montrent que le rutherfordium se comporte comme le zirconium et le hafnium (sa colonne), que le hassium forme un tétroxyde volatil comme l'osmium (2001), et que le copernicium et le flérovium sont plus volatils et moins réactifs que prévu, à cause des effets de la relativité sur leurs électrons, qui tournent à une vitesse proche de celle de la lumière. Pour les autres, on ne sait presque rien"];
  const p = POT[e.s], s = e.s, fam = e.f;
  if (m === "O") {
    if (NOBLEM.includes(s)) return [0, "métal noble : ne s'oxyde pas à l'air (d'où les bijoux)"];
    if (fam === "alcalin") return [3, `s'oxyde instantanément à l'air (conservé sous huile) → ${compose(e, PT.O).f}, oxyde basique`];
    if (fam === "alcalino") return [s === "Be" ? 1 : 2, `${s === "Mg" ? "brûle avec une flamme blanche aveuglante" : "se ternit à l'air"} → ${compose(e, PT.O).f}, oxyde basique`];
    if (["Al", "Zn", "Cr", "Ti", "Sn", "Ni"].includes(s)) return [1, `s'oxyde en surface, mais la couche d'oxyde ${compose(e, PT.O).f} protège le reste (passivation)`];
    if (s === "Fe") return [1, "rouille lentement en présence d'humidité → Fe₂O₃ (rouille), qui ne protège pas"];
    if (s === "Cu") return [1, "se couvre lentement d'une patine (vert-de-gris sur les toits)"];
    if (["C", "S", "H"].includes(s)) return [2, `brûle une fois allumé → ${s === "C" ? "CO₂ (et CO si l'oxygène manque)" : s === "S" ? "SO₂, gaz irritant, puis SO₃" : "H₂O, avec une flamme presque invisible"}`];
    if (s === "P") return [3, "le phosphore blanc s'enflamme spontanément à l'air → P₂O₅"];
    if (s === "N") return [1, "ne réagit qu'à très haute température (moteurs, éclairs) → oxydes d'azote NOx"];
    if (["F", "Cl", "Br", "I"].includes(s)) return [0, "pas de réaction directe (les oxydes d'halogène existent mais sont instables)"];
    if (s === "O") return [0, "c'est l'oxygène lui-même"];
    if (fam === "lanthanide" || fam === "actinide") return [2, `s'oxyde facilement à l'air → oxyde ${compose(e, PT.O).f}`];
    return [1, `forme l'oxyde ${compose(e, PT.O).f}, en général lentement ou à chaud`];
  }
  if (m === "eau") {
    if (fam === "alcalin") return [3, `réagit violemment avec l'eau${["K", "Rb", "Cs"].includes(s) ? " (explosion, l'hydrogène s'enflamme)" : s === "Li" ? " (calmement pour le lithium)" : ""} : 2 ${s} + 2 H₂O → 2 ${s}OH + H₂`];
    if (["Ca", "Sr", "Ba", "Ra"].includes(s)) return [2, `réagit avec l'eau froide, en dégageant de l'hydrogène → ${s}(OH)₂`];
    if (s === "Mg") return [1, "réagit avec l'eau chaude ou la vapeur (feux de magnésium : ne pas les éteindre à l'eau)"];
    if (s === "F") return [3, "décompose l'eau violemment, en libérant de l'oxygène"];
    if (s === "Cl") return [1, "se dissout et réagit en partie : acide hypochloreux, le désinfectant de l'eau des piscines"];
    if (["Al", "Zn", "Fe"].includes(s)) return [s === "Fe" ? 1 : 0, s === "Fe" ? "rouille en présence d'eau et d'oxygène" : "protégé par sa couche d'oxyde : pas de réaction visible"];
    if (fam === "lanthanide") return [1, "réagit lentement avec l'eau, plus vite à chaud"];
    return [0, "pas de réaction notable avec l'eau"];
  }
  if (m === "acide") {
    if (p != null) return p < -1.5 ? [3, `réaction très vive : dégage de l'hydrogène (potentiel ${fr(p, 2)} V)`] : p < -0.2 ? [2, `est attaqué en dégageant de l'hydrogène : ${s} + acide → sel + H₂ (potentiel ${fr(p, 2)} V)`] : p < 0 ? [1, `attaque lente (potentiel ${fr(p, 2)} V, proche de celui de l'hydrogène)`] : [0, `n'est pas attaqué par un acide dilué non oxydant (potentiel ${fr(p, 2)} V, au-dessus de l'hydrogène)${s === "Cu" || s === "Ag" ? " ; l'acide nitrique, oxydant, l'attaque" : s === "Au" || s === "Pt" ? " ; seule l'« eau régale » (acides nitrique + chlorhydrique) le dissout" : ""}`];
    if (isMetal(e)) return [1, "métal attaqué par les acides (valeur indicative)"];
    return [0, "non-métal : pas de réaction acide-métal"];
  }
  if (m === "Cl") {
    if (s === "Cl") return [0, "c'est le chlore lui-même"];
    if (["O", "N", "C"].includes(s)) return [0, "pas de réaction directe notable"];
    if (s === "H") return [3, "explose à la lumière : H₂ + Cl₂ → 2 HCl"];
    if (fam === "alcalin") return [3, `réaction très violente, flamme : → ${compose(e, PT.Cl).f}`];
    if (NOBLEM.includes(s) && s !== "Ag") return [1, `réagit seulement à chaud → ${compose(e, PT.Cl).f}`];
    if (isMetal(e)) return [2, `brûle dans le chlore → ${compose(e, PT.Cl).f}`];
    if (s === "F") return [2, "forme des fluorures de chlore (ClF, ClF₃), très réactifs"];
    return [2, `réagit → ${compose(e, PT.Cl).f}`];
  }
  if (m === "H") {
    if (s === "F") return [3, "explose même dans le noir et au froid : H₂ + F₂ → 2 HF"];
    if (s === "Cl") return [3, "explose à la lumière → HCl"];
    if (s === "O") return [3, "mélange explosif, déclenché par une étincelle → H₂O (moteurs de fusée)"];
    if (s === "N") return [1, "seulement avec un catalyseur, sous pression → NH₃ (procédé Haber-Bosch, partie 8)"];
    if (["Br", "I", "S"].includes(s)) return [1, `à chaud → ${compose(e, PT.H).f}`];
    if (s === "C") return [0, "presque aucune réaction directe ; le méthane se fabrique autrement"];
    if (fam === "alcalin" || ["Ca", "Sr", "Ba"].includes(s)) return [1, `à chaud → hydrure ${compose(e, PT.H).f}, où l'hydrogène est un ion H⁻`];
    if (s === "Pd") return [1, "absorbe l'hydrogène comme une éponge (jusqu'à 900 fois son volume)"];
    return [0, "pas de réaction notable"];
  }
  return [0, ""];
}
const LV = [["#f1f5f9", "ne réagit pas"], ["#fde68a", "lentement ou dans certaines conditions"], ["#fb923c", "vivement"], ["#dc2626", "violemment"]];
function drawPT() {
  const el = $("#ch-pt"); if (!el || !PT) return;
  const cw = 46, ch = 44, W = 18 * cw + 10, H = 10 * ch + 10;
  const A = PTsel[0] ? PT[PTsel[0]] : null;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px;cursor:pointer;user-select:none"><defs><pattern id="hach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#f8fafc"/><line x1="0" y1="0" x2="0" y2="6" stroke="#cbd5e1" stroke-width="2"/></pattern></defs>`;
  Object.values(PT).forEach(e => {
    let col = "#fff", stroke = "#cbd5e1", txt = "";
    if (PTmode === "paire" && A) { const c = compose(A, e); col = COLT[c.t] || "#fff"; txt = c.f && c.f !== "?" && e.z !== A.z ? c.f : ""; }
    if (PTmode !== "paire") { const [lv] = reactif(e, PTmode); col = lv < 0 ? "url(#hach)" : LV[lv][0]; }
    if (e.en == null && e.f !== "gaznoble") col = "url(#hach)";
    const sel = PTsel.includes(e.s), x = 5 + (e.x - 1) * cw, y = 5 + (e.y - 1) * ch - (e.y >= 9 ? -6 : 0);
    s += `<g data-s="${e.s}"><rect x="${x}" y="${y}" width="${cw - 3}" height="${ch - 3}" rx="4" fill="${col}" stroke="${sel ? "currentColor" : stroke}" stroke-width="${sel ? 2.5 : 1}"/><text x="${x + 3}" y="${y + 10}" font-size="8" style="fill:#64748b">${e.z}</text><text x="${x + (cw - 3) / 2}" y="${y + 24}" text-anchor="middle" font-weight="800" font-size="14" style="fill:currentColor">${e.s}</text>${txt ? `<text x="${x + (cw - 3) / 2}" y="${y + 37}" text-anchor="middle" font-size="8.5" style="fill:currentColor">${txt.length > 9 ? "" : txt}</text>` : ""}</g>`;
  });
  el.innerHTML = s + "</svg>";
  el.querySelectorAll("g[data-s]").forEach(g => g.addEventListener("click", () => clickPT(g.dataset.s)));
  $("#ch-pt-legend").innerHTML = PTmode === "paire" ? (A ? Object.entries(LABT).map(([k, l]) => `<span><i style="border-top-color:${COLT[k]};opacity:1;width:14px;border-top-width:12px;outline:1px solid #cbd5e1"></i>${l}</span>`).join("") : "") : LV.map(([c, l]) => `<span><i style="border-top-color:${c};opacity:1;width:14px;border-top-width:12px;outline:1px solid #cbd5e1"></i>${l}</span>`).join("") + `<span><i style="border-top-color:#cbd5e1;border-top-style:dotted;opacity:1;width:14px;border-top-width:12px"></i>hachuré : éléments superlourds, chimie presque inconnue</span>`;
}
function clickPT(sym) {
  const e = PT[sym];
  if (PTmode !== "paire") { const [lv, t] = reactif(e, PTmode); const R = { O: "l'oxygène de l'air", eau: "l'eau", acide: "un acide dilué (acide chlorhydrique)", Cl: "le chlore", H: "l'hydrogène" }[PTmode]; PTsel = [sym]; drawPT();
    let detail = "";
    if (["O", "Cl", "H"].includes(PTmode) && lv > 0 && e.s !== PTmode) { const c = compose(e, PT[PTmode]); detail = fiche(e, PT[PTmode], c); }
    else if (PTmode === "eau" && lv > 0) detail = ficheEau(e, lv);
    else if (PTmode === "acide" && lv > 0) detail = ficheAcide(e, lv);
    else if (lv === 0 && ["O", "Cl", "H"].includes(PTmode) && e.s !== PTmode) detail = `<p class="muted">Pas de réaction notable dans les conditions ordinaires. Cliquez sur « Deux éléments » pour voir ce que la règle simple prévoit quand même.</p>`;
    $("#ch-pt-res").innerHTML = `<p style="font-size:1.05rem"><b>${e.n} (${e.s}) avec ${R}</b> : ${lv < 0 ? "<b>chimie presque inconnue</b>. " : "<b>" + LV[lv][1] + "</b>. "}${t}.</p>` + detail + `<p class="muted" style="font-size:.8rem;margin:2px 0 0">Famille : ${e.f} ; électronégativité ${e.en ?? "–"}${POT[e.s] != null ? ` ; potentiel standard ${fr(POT[e.s], 2)} V` : ""}.</p>`; return; }
  if (PTsel.length !== 1) PTsel = [sym]; else PTsel = [PTsel[0], sym];
  drawPT();
  const A = PT[PTsel[0]];
  if (PTsel.length === 1) { $("#ch-pt-res").innerHTML = `<p><b>${A.n} (${A.s})</b> : électronégativité ${A.en ?? "–"}, ${OX[A.s] ? "degrés d'oxydation usuels " + OX[A.s].map(o => (o > 0 ? "+" : "") + o).join(", ") : "degrés d'oxydation non renseignés"}. Les couleurs montrent le type de composé formé avec chaque autre élément ; cliquez un second élément.</p>`; return; }
  const B = PT[PTsel[1]], c = compose(A, B);
  $("#ch-pt-res").innerHTML = fiche(A, B, c);
}
const DIAT = ["H", "N", "O", "F", "Cl", "Br", "I"];
const VAL = e => e.g === 1 ? 1 : e.g === 2 ? 2 : e.g >= 13 && e.g <= 18 ? e.g - 10 : 2;
const ETAT = e => e.e === "gaz" ? "(g)" : e.e === "liquide" ? "(l)" : "(s)";
function equation(c) {
  const X = c.c, Y = c.a; const nx = c.nc ?? 1, ny = c.na ?? 1;
  let k = 1; if ((DIAT.includes(X.s) && nx % 2) || (DIAT.includes(Y.s) && ny % 2)) k = 2;
  let a = DIAT.includes(X.s) ? nx * k / 2 : nx * k, b = DIAT.includes(Y.s) ? ny * k / 2 : ny * k, p = k;
  const g = [a, b, p].reduce((u, v) => gcd(u, v)); a /= g; b /= g; p /= g;
  const term = (n, t) => (n === 1 ? "" : n + " ") + t;
  const fx = DIAT.includes(X.s) ? X.s + "₂" : X.s, fy = DIAT.includes(Y.s) ? Y.s + "₂" : Y.s;
  const st = c.t === "ionique" || isMetal(c.c) ? "(s)" : (c.known && /gaz/.test(c.known[0]) ? "(g)" : "");
  return { txt: `${term(a, fx + ETAT(X))} + ${term(b, fy + ETAT(Y))} → ${term(p, c.f + st)}`, p };
}
function typeReaction(c) {
  const a = c.a.s, m = isMetal(c.c);
  if (a === "O") return m ? ["Oxydation d'un métal (formation d'un oxyde)", "le métal cède ses électrons à l'oxygène : c'est une oxydoréduction, comme la rouille ou la flamme d'un métal qui brûle"] : ["Combustion (oxydation d'un non-métal)", "l'élément se lie à l'oxygène en dégageant de la chaleur, comme le carbone qui brûle en CO₂"];
  if (["F", "Cl", "Br", "I"].includes(a)) return m ? ["Synthèse d'un sel (halogénure) : oxydoréduction", "le métal cède des électrons à l'halogène, qui devient un ion négatif ; les ions forment un cristal"] : ["Halogénation (synthèse covalente)", "les deux non-métaux partagent des électrons"];
  if (a === "H" || c.c.s === "H") return c.a.s === "H" ? ["Formation d'un hydrure métallique", "le métal cède un électron à l'hydrogène, qui devient l'ion hydrure H⁻ (cas rare : l'hydrogène est d'habitude positif)"] : ["Formation d'un hydrure covalent (molécule hydrogénée)", "l'hydrogène partage son électron ; selon le partenaire, on obtient une molécule (H₂O, NH₃, CH₄) ou un acide (HCl)"];
  if (a === "S") return ["Formation d'un sulfure", "la plupart des minerais métalliques (galène, blende, pyrite) sont des sulfures"];
  if (a === "N") return ["Formation d'un nitrure", "l'azote, très stable, ne réagit qu'avec les métaux les plus réactifs ou à haute température"];
  if (a === "C") return ["Formation d'un carbure", "composés très durs, souvent préparés au four électrique"];
  return c.t === "ionique" ? ["Synthèse d'un composé ionique : oxydoréduction", "transfert d'électrons du moins électronégatif vers le plus électronégatif"] : ["Synthèse d'un composé covalent", "partage d'électrons entre les deux atomes"];
}
function schemaElectrons(c) {
  const X = c.c, Y = c.a, ion = c.t === "ionique" || isMetal(X), vx = isMetal(X) && X.f !== "alcalin" && X.f !== "alcalino" ? c.pos : VAL(X), vy = VAL(Y), W = 860, H = 170;
  const dots = (cx, cy, n, col) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(n, 1); return `<circle cx="${cx + 34 * Math.cos(a)}" cy="${cy + 34 * Math.sin(a)}" r="4.5" fill="${col}"/>`; }).join("");
  const atom = (cx, cy, e, n, col, lab) => `<circle cx="${cx}" cy="${cy}" r="24" fill="#f8fafc" stroke="${col}" stroke-width="2"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="800" style="fill:currentColor">${e.s}</text>${dots(cx, cy, n, col)}<text x="${cx}" y="${cy + 58}" text-anchor="middle" font-size="11" style="fill:#475569">${lab}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:12px"><defs><marker id="ea" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#dc2626"/></marker></defs>`;
  s += atom(90, 70, X, vx, "#2563eb", `${vx} électron${vx > 1 ? "s" : ""} ${isMetal(X) && X.f !== "alcalin" && X.f !== "alcalino" ? "cédé" + (vx > 1 ? "s" : "") : "externe" + (vx > 1 ? "s" : "")}`) + atom(250, 70, Y, vy, "#16a34a", `${vy} électrons externes`);
  if (ion) {
    s += `<path d="M118,50 Q170,10 222,50" fill="none" stroke="#dc2626" stroke-width="2.2" marker-end="url(#ea)"/><text x="170" y="18" text-anchor="middle" style="fill:#dc2626" font-weight="700">cède ${c.pos} e⁻</text>`;
    s += `<text x="340" y="76" font-size="26" style="fill:#64748b">→</text>`;
    s += `<circle cx="450" cy="70" r="24" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="450" y="76" text-anchor="middle" font-size="17" font-weight="800" style="fill:currentColor">${X.s}</text><text x="478" y="48" font-weight="800" style="fill:#2563eb">${c.pos > 1 ? c.pos : ""}+</text><text x="450" y="128" text-anchor="middle" font-size="11" style="fill:#475569">ion positif</text>`;
    s += `<circle cx="580" cy="70" r="24" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="580" y="76" text-anchor="middle" font-size="17" font-weight="800" style="fill:currentColor">${Y.s}</text>${dots(580, 70, 8, "#16a34a")}<text x="612" y="44" font-weight="800" style="fill:#16a34a">${-c.neg > 1 ? -c.neg : ""}−</text><text x="590" y="146" text-anchor="middle" font-size="11" style="fill:#475569">ion négatif : couche complète (8)</text>`;
    s += `<text x="650" y="64" style="fill:currentColor" font-weight="700">${c.t === "ionique" ? "attraction électrique" : "liaison à fort caractère ionique"}</text><text x="650" y="82" style="fill:#475569">${c.nc} ${X.s} pour ${c.na} ${Y.s} :</text><text x="650" y="100" style="fill:#475569">les charges s'annulent</text>`;
  } else {
    s += `<text x="340" y="76" font-size="26" style="fill:#64748b">→</text>`;
    s += `<circle cx="470" cy="70" r="24" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="470" y="76" text-anchor="middle" font-size="17" font-weight="800" style="fill:currentColor">${X.s}</text><circle cx="560" cy="70" r="24" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="560" y="76" text-anchor="middle" font-size="17" font-weight="800" style="fill:currentColor">${Y.s}</text><circle cx="512" cy="62" r="4.5" fill="#2563eb"/><circle cx="518" cy="78" r="4.5" fill="#16a34a"/><ellipse cx="515" cy="70" rx="22" ry="18" fill="none" stroke="#a78bfa" stroke-dasharray="3 2"/>`;
    s += `<text x="515" y="128" text-anchor="middle" font-size="11" style="fill:#475569">paire d'électrons partagée ${c.d > 0.4 ? `(attirée vers ${Y.s}, plus électronégatif)` : "(à égalité)"}</text><text x="630" y="64" style="fill:currentColor" font-weight="700">liaison covalente</text><text x="630" y="82" style="fill:#475569">chaque atome complète sa couche</text><text x="630" y="100" style="fill:#475569">en partageant des électrons</text>`;
  }
  return s + "</svg>";
}
const CARD = (t, col, body, g = "", wide) => `<div class="fi-card" style="border-top-color:${col}${wide ? ";grid-column:1/-1" : ""}"><b class="fi-t">${t}</b>${g ? `<div style="margin:6px 0 4px">${g}</div>` : ""}<div>${body}</div></div>`;
function fiche(A, B, c) {
  if (["rien", "alliage", "meme", "inconnu"].includes(c.t) || !c.f || c.f === "?") return `<p><b>${A.n} + ${B.n}</b> → ${c.f && c.f !== "?" ? `<b>${c.f}</b> : ` : ""}${c.txt}</p>` + schemaSpecial(A, B, c);
  const [tn, td] = typeReaction(c), eq = equation(c), K = c.known;
  let o = `<div class="fi-head"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span class="fi-badge" style="background:#ede9fe;color:#5b21b6">${tn}</span><span class="fi-badge" style="background:${COLT[c.t]};color:#1f2937">${LABT[c.t]}</span></div>`;
  o += `<p class="fi-eq">${eq.txt}</p><p class="muted" style="margin:0">${td}.</p></div>`;
  // 1. électrons, liaison, composé
  const pct = Math.round(100 * (1 - Math.exp(-c.d * c.d / 4)));
  const liaison = `<p style="margin:0 0 6px">Écart d'électronégativité : ${c.a.s} ${fr(c.a.en, 2)} − ${c.c.s} ${fr(c.c.en, 2)} = <b>${fr(c.d, 2)}</b>, soit environ <b>${pct} %</b> de caractère ionique (formule de Pauling).</p><div style="position:relative;height:12px;background:linear-gradient(90deg,#38bdf8 0%,#a78bfa 30%,#f59e0b 60%,#f59e0b 100%);border-radius:6px"><span style="position:absolute;left:calc(${Math.min(100, c.d / 3.3 * 100)}% - 2px);top:-4px;width:4px;height:20px;background:var(--ink);border-radius:2px"></span></div><div style="display:flex;justify-content:space-between;font-size:.72rem" class="muted"><span>covalente</span><span>polaire</span><span>ionique</span></div><p style="margin:8px 0 0">` + (c.t === "ionique" ? "Solide cristallin dur et cassant, fondant à haute température, souvent soluble dans l'eau, conducteur une fois fondu ou dissous." : c.t === "polaire" ? "Molécule polaire ou solide covalent ; les petites molécules sont souvent des gaz ou des liquides (H₂O, NH₃, HCl)." : "Liaisons peu polaires : molécules (CH₄) ou réseaux solides très durs (SiC).") + "</p>";
  const viv = ["O", "Cl", "H"].includes(c.a.s) ? reactif(c.c, c.a.s) : ["O", "Cl", "H"].includes(c.c.s) ? reactif(c.a, c.c.s) : null;
  const compo = (K ? `<p style="margin:0 0 6px"><b>${c.f}</b> : ${K[0]}.</p><p style="margin:0 0 6px">Enthalpie de formation ΔfH° = ${fr(K[1])} kJ/mol.</p>` : `<p style="margin:0 0 6px">Composé non répertorié dans la table du site : la formule est une prévision de la règle simple, l'énergie n'est pas calculée.</p>`) + (viv && viv[0] >= 0 && viv[1] ? `<p style="margin:0"><b>En pratique</b> : ${LV[viv[0]][1]} ; ${viv[1]}.</p>` : "") + `<p class="muted" style="margin:6px 0 0;font-size:.76rem">Formule prévue par les degrés d'oxydation usuels (${c.c.s} : +${c.pos} ; ${c.a.s} : ${c.neg}).</p>`;
  o += `<p class="fi-sec">1. Ce qui se passe entre les atomes</p><div class="fi-grid">${CARD("Les électrons", "#7c3aed", schemaElectrons(c), "", true)}${CARD("La liaison", "#f59e0b", liaison)}${CARD("Le composé", "#0ea5e9", compo)}</div>`;
  // 2. énergie et bilan
  let ener = "";
  if (K) {
    const dH = eq.p * K[1], litres = Math.abs(dH) / (4.18 * 80), col = dH < 0 ? "#16a34a" : "#dc2626";
    const W = 300, H = 150, lo = Math.min(0, dH) * 1.15 - 10, hi = Math.max(0, dH) * 1.15 + 10, y = v => 22 + (hi - v) / (hi - lo) * (H - 46);
    ener = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10px"><line x1="10" x2="110" y1="${y(0)}" y2="${y(0)}" stroke="#334155" stroke-width="4"/><text x="60" y="${y(0) - 6}" text-anchor="middle" font-weight="700" style="fill:#334155">éléments (0)</text><line x1="190" x2="290" y1="${y(dH)}" y2="${y(dH)}" stroke="${col}" stroke-width="4"/><text x="240" y="${y(dH) + (dH < 0 ? 16 : -6)}" text-anchor="middle" font-weight="700" style="fill:${col}">${eq.p > 1 ? eq.p + " " : ""}${c.f}</text><line x1="115" y1="${y(0)}" x2="185" y2="${y(dH)}" stroke="${col}" stroke-width="2" stroke-dasharray="5 4"/><text x="150" y="${(y(0) + y(dH)) / 2 - 10}" text-anchor="middle" font-weight="800" style="fill:${col}">ΔH = ${dH > 0 ? "+" : ""}${fr(dH)} kJ</text></svg><p style="margin:4px 0 0">` + (dH < 0 ? `<b>Exothermique</b> : libère ${fr(-dH)} kJ pour l'équation écrite, de quoi porter ${fr(litres, 1)} litre${litres >= 2 ? "s" : ""} d'eau de 20 à 100 °C.` : `<b>Endothermique</b> : il faut fournir ${fr(dH)} kJ ; on prépare ce composé autrement.`) + "</p>";
  }
  const [bil, note] = bilanReaction(c, eq);
  o += `<p class="fi-sec">2. Énergie, stabilité, équilibre, vitesse${PTT !== 25 ? ` (à ${fr(PTT)} °C)` : ""}</p><div class="fi-grid">${ener ? CARD("Énergie en jeu (enthalpie)", "#ea580c", ener) : ""}${bil}</div>${note}`;
  return o;
}
const CLASSIQUES = [["Na", "Cl", "Le sel de cuisine : sodium + chlore"], ["H", "O", "L'eau : hydrogène + oxygène (moteur de fusée, pile à combustible)"], ["C", "O", "La combustion du charbon : carbone + oxygène"], ["Fe", "O", "La rouille : fer + oxygène"], ["Mg", "O", "Le flash au magnésium : magnésium + oxygène"], ["Al", "O", "L'alumine qui protège l'aluminium"], ["Ca", "O", "La chaux vive : calcium + oxygène"], ["Si", "O", "La silice (sable, verre) : silicium + oxygène"], ["N", "H", "L'ammoniac des engrais : azote + hydrogène"], ["H", "Cl", "L'acide chlorhydrique : hydrogène + chlore"], ["C", "H", "Le méthane : carbone + hydrogène"], ["Ag", "S", "L'argenterie qui noircit : argent + soufre"], ["Pb", "S", "La galène, minerai de plomb"], ["Li", "N", "Le lithium qui réagit avec l'azote de l'air"], ["Ag", "Br", "La photographie argentique : bromure d'argent"], ["Ca", "F", "La fluorine : calcium + fluor"], ["Ti", "O", "Le pigment blanc des peintures : dioxyde de titane"], ["Si", "C", "Le carbure de silicium, abrasif"], ["Cu", "Zn", "Le laiton : un alliage, pas une réaction"], ["Na", "Ne", "Un gaz noble : pas de réaction"]];
async function tableauReactions() {
  if (!$("#ch-pt")) return;
  try { const D = await fetch("data/tableau.json").then(r => r.json()); PT = {}; D.elements.forEach(e => PT[e.s] = e); } catch (e) { return; }
  drawPT();
  document.querySelectorAll(".ch-mode").forEach(b => b.addEventListener("click", () => setMode(b.dataset.m)));
  initCmp(); initInv();
  $("#ch-ptT").addEventListener("input", () => { PTT = +$("#ch-ptT").value; $("#ch-ptT-v").textContent = `${fr(PTT)} °C (${fr(PTT + 273)} K)`; rerender(); try { ellingham(); } catch (e) { console.error(e); } });
  const sel = $("#ch-classique"); sel.innerHTML = `<option value="">—</option>` + CLASSIQUES.map((c, i) => `<option value="${i}">${c[2]}</option>`).join("");
  sel.addEventListener("change", () => { if (sel.value === "") return; const [a, b] = CLASSIQUES[+sel.value]; setMode("paire", true); PTsel = []; clickPT(a); clickPT(b); });
  clickPT("Na"); clickPT("Cl");
}

/* produit cinétique contre produit thermodynamique */
function kcontrol() {
  const el = $("#ch-kcontrol"); if (!el) return;
  const Tc = +$("#ch-kt2").value, T = Tc + 273.15, dur = +$("#ch-kdur").value; $("#ch-kt2-v").textContent = Tc + " °C";
  const A = 1e12, Ea1 = 55e3, Ea2 = 75e3, dG1 = -8e3, dG2 = -25e3;
  const k1 = A * Math.exp(-Ea1 / (R * T)), k2 = A * Math.exp(-Ea2 / (R * T)), km1 = A * Math.exp(-(Ea1 - dG1) / (R * T)), km2 = A * Math.exp(-(Ea2 - dG2) / (R * T));
  let r = 1, p1 = 0, p2 = 0; const N = 2000, pts = [];
  const lt0 = -3, lt1 = Math.log10(dur);
  let tPrev = 0;
  for (let i = 0; i <= N; i++) { const t = Math.pow(10, lt0 + (lt1 - lt0) * i / N); let dt = t - tPrev; tPrev = t; const sub = Math.max(1, Math.ceil(dt * (k1 + k2 + km1 + km2) * 5)); const h = dt / sub;
    for (let j = 0; j < sub; j++) { const d1 = (k1 * r - km1 * p1) * h, d2 = (k2 * r - km2 * p2) * h; r -= d1 + d2; p1 += d1; p2 += d2; }
    pts.push([t, r, p1, p2]); }
  const W = 900, H = 260, m = { l: 50, r: 14, t: 12, b: 30 }, x = d3.scaleLog([1e-3, dur], [m.l, W - m.r]), y = d3.scaleLinear([0, 1], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
  [0, .25, .5, .75, 1].forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#eef2f7"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${v * 100} %</text>`);
  [[1e-3, "1 ms"], [1, "1 s"], [60, "1 min"], [3600, "1 h"], [86400, "1 jour"]].filter(([v]) => v <= dur).forEach(([v, t]) => s += `<text x="${x(v)}" y="${H - 10}" text-anchor="middle" style="fill:#64748b">${t}</text>`);
  [[1, "#94a3b8", "réactif R"], [2, "#f59e0b", "P1 (rapide, peu stable)"], [3, "#2563eb", "P2 (lent, stable)"]].forEach(([k, c]) => s += `<polyline points="${pts.map(p => `${x(Math.max(1e-3, p[0]))},${y(p[k])}`).join(" ")}" fill="none" stroke="${c}" stroke-width="2.4"/>`);
  el.innerHTML = s + `</svg><div class="legend-row"><span><i style="border-top-color:#94a3b8;opacity:1"></i>Réactif R</span><span><i style="border-top-color:#f59e0b;opacity:1"></i>P1 : produit cinétique (barrière 55 kJ/mol, ΔG −8)</span><span><i style="border-top-color:#2563eb;opacity:1"></i>P2 : produit thermodynamique (barrière 75 kJ/mol, ΔG −25)</span></div>`;
  const f = pts[pts.length - 1];
  $("#ch-kcontrol-txt").innerHTML = `Au bout de ${{ 60: "1 minute", 3600: "1 heure", 86400: "1 jour" }[dur]} à ${Tc} °C : ${fr(100 * f[2], 0)} % de P1, ${fr(100 * f[3], 0)} % de P2, ${fr(100 * f[1], 0)} % de réactif restant. ${f[2] > f[3] ? "Le produit le plus rapide domine : <b>contrôle cinétique</b>." : "Le produit le plus stable domine : <b>contrôle thermodynamique</b>."} Échelle de temps logarithmique ; constantes de vitesse d'Arrhenius (facteur préexponentiel 10¹² s⁻¹).`;
}

/* schémas des cas sans composé : alliage, gaz noble, élément seul, superlourd */
function schemaSpecial(A, B, c) {
  const W = 860, H = 215; let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:12px">`;
  const at = (x, y, sym, col, r = 20) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#64748b"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="800" style="fill:currentColor">${sym}</text>`;
  const shell = (cx, cy, e, n) => `<circle cx="${cx}" cy="${cy}" r="24" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="17" font-weight="800" style="fill:currentColor">${e.s}</text>` + Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return `<circle cx="${cx + 34 * Math.cos(a)}" cy="${cy + 34 * Math.sin(a)}" r="4.5" fill="#16a34a"/>`; }).join("");
  let notes = "";
  if (c.t === "alliage") {
    const rA = A.r, rB = B.r, diff = rA && rB ? Math.abs(rA - rB) / Math.max(rA, rB) : null, subst = diff != null && diff < 0.15;
    // réseau : atomes A et B mélangés dans une mer d'électrons
    s += `<rect x="20" y="20" width="360" height="170" rx="12" fill="#e0f2fe"/>`;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const isB = (i + j * 2) % 3 === 0; s += at(55 + i * 58, 55 + j * 50, isB ? B.s : A.s, isB ? "#fde68a" : "#cbd5e1", 18); }
    for (let k = 0; k < 40; k++) { const x = 30 + (k * 97 % 340), y = 28 + (k * 53 % 155); s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#2563eb" opacity=".7"/>`; }
    s += `<text x="25" y="${H - 2}" style="fill:#475569" font-size="11">ions des deux métaux dans une « mer » d'électrons (points bleus)</text>`;
    s += `<text x="410" y="40" font-weight="800" style="fill:currentColor">La liaison métallique</text><text x="410" y="60" style="fill:#475569">Aucun atome ne prend les électrons de l'autre : les deux métaux</text><text x="410" y="76" style="fill:#475569">ont une électronégativité proche (${A.s} ${A.en ?? "–"}, ${B.s} ${B.en ?? "–"}). Leurs électrons externes</text><text x="410" y="92" style="fill:#475569">circulent librement entre tous les atomes : d'où la conduction et l'éclat.</text>`;
    s += `<text x="410" y="122" font-weight="800" style="fill:currentColor">Se mélangent-ils ? La règle des tailles (Hume-Rothery)</text><text x="410" y="142" style="fill:#475569">Rayon atomique : ${A.s} ${rA ?? "–"} pm, ${B.s} ${rB ?? "–"} pm${diff != null ? ` (écart de ${Math.round(100 * diff)} %)` : ""}.</text>`;
    s += `<text x="410" y="162" style="fill:${subst ? "#16a34a" : "#b45309"}" font-weight="700">${diff == null ? "Données manquantes." : subst ? "Écart < 15 % : un atome peut remplacer l'autre" : "Écart > 15 % : mélange limité, souvent des"}</text><text x="410" y="178" style="fill:${subst ? "#16a34a" : "#b45309"}" font-weight="700">${diff == null ? "" : subst ? "dans le cristal (alliage de substitution)." : "composés intermétalliques à proportions fixes."}</text><text x="410" y="198" style="fill:#475569" font-size="11">Exemples : laiton (Cu-Zn), bronze (Cu-Sn), inox (Fe-Cr-Ni).</text>`;
    notes = `<p class="muted" style="font-size:.8rem;margin:4px 0 0">Un petit atome non métallique (carbone, azote, hydrogène) peut aussi se glisser dans les trous du réseau métallique : c'est l'<b>alliage d'insertion</b>, comme l'acier (fer + moins de 2 % de carbone), beaucoup plus dur que le fer pur.</p>`;
  } else if (c.t === "rien") {
    const g = A.f === "gaznoble" ? A : B, o = g === A ? B : A;
    s += shell(150, 100, g, g.s === "He" ? 2 : 8) + `<text x="150" y="160" text-anchor="middle" style="fill:#475569">${g.n} : couche externe complète (${g.s === "He" ? 2 : 8} électrons)</text>`;
    s += `<text x="300" y="106" font-size="24" style="fill:#94a3b8">✕</text>` + shell(420, 100, o, Math.max(1, VAL(o))) + `<text x="420" y="160" text-anchor="middle" style="fill:#475569">${o.n}</text>`;
    s += `<text x="520" y="70" font-weight="800" style="fill:currentColor">Pourquoi rien ne se passe</text><text x="520" y="92" style="fill:#475569">Le gaz noble n'a aucun intérêt énergétique à céder,</text><text x="520" y="110" style="fill:#475569">prendre ou partager des électrons : sa couche est pleine,</text><text x="520" y="128" style="fill:#475569">et il faudrait beaucoup d'énergie pour l'arracher</text><text x="520" y="146" style="fill:#475569">(énergie d'ionisation ${g.ie ? fr(g.ie) + " kJ/mol" : "très élevée"}).</text>`;
  } else if (c.t === "meme") {
    if (isMetal(A)) { s += `<rect x="20" y="20" width="360" height="170" rx="12" fill="#e0f2fe"/>`; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) s += at(55 + i * 58, 55 + j * 50, A.s, "#cbd5e1", 18); for (let k = 0; k < 40; k++) s += `<circle cx="${30 + (k * 97 % 340)}" cy="${28 + (k * 53 % 155)}" r="2.6" fill="#2563eb" opacity=".7"/>`; s += `<text x="410" y="80" font-weight="800">Le métal pur : liaison métallique</text><text x="410" y="102" style="fill:#475569">des ions ${A.s} rangés en cristal, baignés dans les électrons qu'ils partagent tous.</text>`; }
    else { s += `<circle cx="300" cy="100" r="26" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="300" y="106" text-anchor="middle" font-weight="800" font-size="17">${A.s}</text><circle cx="380" cy="100" r="26" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><text x="380" y="106" text-anchor="middle" font-weight="800" font-size="17">${A.s}</text><circle cx="336" cy="92" r="4.5" fill="#16a34a"/><circle cx="344" cy="108" r="4.5" fill="#16a34a"/><text x="340" y="160" text-anchor="middle" style="fill:#475569">${A.f === "gaznoble" ? "les gaz nobles restent des atomes isolés" : "deux atomes identiques partagent des électrons : liaison covalente pure (Δχ = 0)"}</text>`; }
  } else if (c.t === "inconnu") {
    const sh = A.en == null ? A : B;
    s += `<circle cx="150" cy="100" r="30" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="2"/><text x="150" y="106" text-anchor="middle" font-weight="800" font-size="17">${sh.s}</text>`;
    [[200, 60], [210, 100], [200, 140]].forEach(([x, y]) => s += `<line x1="182" y1="${(y + 100) / 2}" x2="${x + 30}" y2="${y}" stroke="#dc2626" stroke-width="2" marker-end="url(#ea2)"/>`);
    s += `<defs><marker id="ea2" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#dc2626"/></marker></defs><text x="150" y="170" text-anchor="middle" style="fill:#475569">se désintègre en quelques secondes</text>`;
    s += `<text x="300" y="80" font-weight="800">Une chimie atome par atome</text><text x="300" y="102" style="fill:#475569">Quelques atomes produits en accélérateur, aussitôt désintégrés : on ne peut ni peser,</text><text x="300" y="120" style="fill:#475569">ni voir le composé ; on déduit sa chimie de sa vitesse dans une colonne de gaz.</text>`;
  } else {
    s += shell(200, 100, A, Math.max(1, VAL(A))) + shell(420, 100, B, Math.max(1, VAL(B))) + `<text x="540" y="96" style="fill:#475569">la règle simple ne prévoit pas de formule pour ce couple</text>`;
  }
  return s + "</svg>" + notes;
}

/* lumière : longueur d'onde → couleur, énergie, effets */
function lambdaRGB(l) { let r = 0, g = 0, b = 0; if (l >= 380 && l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else if (l <= 780) { r = 1; } return `rgb(${Math.round(255 * r)},${Math.round(255 * g)},${Math.round(255 * b)})`; }
function photon() {
  const el = $("#ch-photon"); if (!el) return;
  const l = +$("#ch-lambda").value, E = 1240 / l; $("#ch-lambda-v").textContent = l + " nm";
  const dom = l < 280 ? "ultraviolet C (stérilisation, arrêté par l'ozone)" : l < 315 ? "ultraviolet B (coups de soleil)" : l < 380 ? "ultraviolet A (bronzage, vieillissement de la peau)" : l <= 780 ? "lumière visible" : "infrarouge (chaleur)";
  const B = [["Liaison hydrogène", 0.2], ["Liaison C–C", 3.6], ["Liaison C–H", 4.3], ["Liaison O–H", 4.8], ["Arracher l'électron du sodium", 5.1], ["Arracher l'électron de l'hydrogène", 13.6]];
  const W = 900, H = 120, x0 = 30, x1 = W - 30, x = v => x0 + (v - 200) / 1000 * (x1 - x0);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px"><defs><linearGradient id="spec" x1="0" x2="1">`;
  for (let v = 200; v <= 1200; v += 20) s += `<stop offset="${(v - 200) / 1000}" stop-color="${v < 380 ? "#6d28d9" : v > 780 ? "#7f1d1d" : lambdaRGB(v)}" stop-opacity="${v < 380 || v > 780 ? .25 : 1}"/>`;
  s += `</linearGradient></defs><rect x="${x0}" y="20" width="${x1 - x0}" height="34" rx="6" fill="url(#spec)"/>`;
  [200, 300, 400, 500, 600, 700, 800, 1000, 1200].forEach(v => s += `<text x="${x(v)}" y="70" text-anchor="middle" style="fill:#64748b">${v} nm</text>`);
  s += `<text x="${x(290)}" y="14" text-anchor="middle" style="fill:#6d28d9">ultraviolet</text><text x="${x(580)}" y="14" text-anchor="middle" style="fill:currentColor">visible</text><text x="${x(990)}" y="14" text-anchor="middle" style="fill:#7f1d1d">infrarouge</text>`;
  s += `<line x1="${x(l)}" x2="${x(l)}" y1="16" y2="58" stroke="currentColor" stroke-width="3"/><circle cx="${x(l)}" cy="96" r="16" fill="${l >= 380 && l <= 780 ? lambdaRGB(l) : "#e2e8f0"}" stroke="currentColor"/><text x="${x(l) + 24}" y="100" font-weight="800" style="fill:currentColor">${fr(E, 2)} eV par photon = ${fr(E * 96.485, 0)} kJ/mol</text>`;
  el.innerHTML = s + `</svg><ul style="margin:4px 0 0">${`<li><b>${dom}</b>.</li>`}${B.map(([n, e]) => `<li>${n} (${fr(e, 1)} eV) : ${E >= e ? `<b style="color:#dc2626">le photon peut la rompre</b>` : "le photon n'a pas assez d'énergie"}</li>`).join("")}</ul>`;
}
function flammes() {
  const el = $("#ch-flammes"); if (!el) return;
  const F = [["Lithium", 671, "rouge carmin"], ["Strontium", 650, "rouge (feux d'artifice)"], ["Calcium", 622, "orange-rouge"], ["Sodium", 589, "jaune-orangé (lampadaires)"], ["Baryum", 554, "vert pomme"], ["Cuivre", 520, "bleu-vert"], ["Potassium", 404, "violet pâle"]];
  el.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px">${F.map(([n, l, t]) => `<div style="border-radius:8px;overflow:hidden;border:1px solid #e2e8f0"><div style="height:46px;background:radial-gradient(ellipse at 50% 90%, #fff 0%, ${lambdaRGB(l)} 45%, currentColor 100%)"></div><div style="padding:4px 6px;font-size:.8rem"><b>${n}</b><br>${l} nm<br><span class="muted">${t}</span></div></div>`).join("")}</div><p class="muted" style="font-size:.8rem;margin:4px 0 0">Raies d'émission principales (valeurs usuelles des tables) ; couleurs reconstituées à l'écran, approximatives.</p>`;
}
function morse() {
  const el = $("#ch-morse"); if (!el) return;
  const D = 4.75, a = 1.94, r0 = 0.741, V = r => D * (1 - Math.exp(-a * (r - r0))) ** 2 - D;
  const W = 900, H = 280, m = { l: 50, r: 20, t: 14, b: 34 }, x = d3.scaleLinear([0.3, 3], [m.l, W - m.r]), y = d3.scaleLinear([-5.2, 3], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
  [-5, -4, -3, -2, -1, 0, 1, 2, 3].forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? "#94a3b8" : "#eef2f7"}"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${v} eV</text>`);
  [0.5, 1, 1.5, 2, 2.5, 3].forEach(v => s += `<text x="${x(v)}" y="${H - 14}" text-anchor="middle" style="fill:#64748b">${fr(v * 100)} pm</text>`);
  const pts = d3.range(0.42, 3.001, 0.01).map(r => [r, Math.min(3, V(r))]);
  s += `<polyline points="${pts.map(([r, v]) => `${x(r)},${y(v)}`).join(" ")}" fill="none" stroke="#2563eb" stroke-width="2.6"/>`;
  s += `<circle cx="${x(r0)}" cy="${y(-D)}" r="5" fill="#dc2626"/><text x="${x(r0) + 10}" y="${y(-D) + 4}" style="fill:#dc2626" font-weight="700">distance d'équilibre : 74 pm ; énergie de liaison ≈ 4,5 eV</text>`;
  s += `<text x="${x(0.47)}" y="${y(2.4)}" style="fill:#475569">trop près : les noyaux se repoussent</text><text x="${x(2.2)}" y="${y(-0.6)}" style="fill:#475569">loin : deux atomes séparés</text><text x="${x(1.6)}" y="${y(-3)}" style="fill:#2563eb">la paire d'électrons partagée abaisse l'énergie</text>`;
  s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 1}" text-anchor="middle" style="fill:#64748b">distance entre les deux noyaux d'hydrogène</text>`;
  el.innerHTML = s + `</svg><p class="muted" style="font-size:.8rem;margin:2px 0 0">Énergie de la molécule H₂ selon la distance entre ses noyaux (courbe de Morse, paramètres usuels de H₂). Toutes les liaisons chimiques ont une courbe de ce type ; seules la profondeur et la position du creux changent.</p>`;
}

/* bilan : stabilité, équilibre, vitesse */
/* jauge qui se remplit : frac 0..1 */
function jauge(frac, col, gauche, droite, val) {
  const f = Math.max(0.03, Math.min(1, frac));
  return `<div style="margin:2px 0 6px"><div style="display:flex;justify-content:space-between;font-size:.72rem;color:#64748b"><span>${gauche}</span><b style="color:${col}">${val}</b><span>${droite}</span></div><div style="height:12px;border-radius:6px;background:#eef2f7;overflow:hidden;position:relative"><div style="width:${(f * 100).toFixed(0)}%;height:100%;background:linear-gradient(90deg,${col}55,${col});border-radius:6px"></div>${[.25, .5, .75].map(t => `<span style="position:absolute;left:${t * 100}%;top:0;bottom:0;border-left:1px solid #fff"></span>`).join("")}</div></div>`;
}
const jStab = (dG, lab = "ΔG") => jauge(0.5 - 0.5 * Math.tanh(dG / 300), "#16a34a", "instable", "très stable", `${lab} ≈ ${fr(dG)} kJ`);
const jEqui = lk => jauge(lk == null ? 1 : (lk + 10) / 20, "#2563eb", "rien ne réagit", "totale", lk == null ? "K ≫ 1" : `K ≈ ${supE(lk)}`);
const jVit = bar => jauge([1, .75, .35, .08][bar], "#7c3aed", "bloquée", "instantanée", ["instantanée", "rapide", "lente à froid", "très lente"][bar]);
function bilanReaction(c, eq) {
  const K = c.known, X = c.c, Y = c.a;
  const gas = e => e.e === "gaz";
  const nx = c.nc ?? 1, ny = c.na ?? 1, p = eq.p;
  // moles de gaz consommées par l'équation (éléments gazeux diatomiques ou non)
  const coefX = DIAT.includes(X.s) ? nx * p / 2 : nx * p, coefY = DIAT.includes(Y.s) ? ny * p / 2 : ny * p;
  const prodGaz = K && /gaz|vapeur/.test(K[0]) ? p : 0;
  const dn = prodGaz - (gas(X) ? coefX : 0) - (gas(Y) ? coefY : 0);
  // ΔS exact si les entropies sont dans la table, sinon estimation (≈ 180 J/K par mole de gaz)
  const elKey = e => DIAT.includes(e.s) ? e.s + "₂(g)" : e.s === "C" ? "C(graphite)" : e.s + "(s)";
  const prodKey = (isMetal(X) ? ["(s)", "(l)", "(g)"] : ["(l)", "(g)", "(s)"]).map(k => c.f + k).find(k => TD[k]);
  const exact = prodKey && TD[elKey(X)] && TD[elKey(Y)];
  const dS = exact ? p * TD[prodKey][1] - coefX * TD[elKey(X)][1] - coefY * TD[elKey(Y)][1] : dn * 180;
  const card = CARD;
  let stab, equi, gS = "", gE = "";
  if (K) {
    const TKv = PTT + 273.15, dH = p * K[1], dG = dH - TKv * dS / 1000, lk = -dG * 1000 / (R * TKv * Math.LN10);
    gS = jStab(dG); gE = jEqui(lk);
    const Tinv = dS !== 0 ? dH * 1000 / dS - 273 : null;
    stab = dG < 0 ? `ΔG ≈ ${fr(dG)} kJ &lt; 0 : le composé est <b>plus stable</b> que les éléments séparés à ${fr(PTT)} °C ; il se forme spontanément (si la réaction peut démarrer).` : `ΔG ≈ +${fr(dG)} kJ &gt; 0 : le composé est <b>instable</b> par rapport aux éléments à ${fr(PTT)} °C ; il ne se forme pas spontanément${PTT > 25 ? ", il se décompose" : ""}.`;
    if (Tinv != null && dH < 0 && dS < 0 && Tinv > 0 && Tinv < 4000 && isMetal(X)) stab += ` À très haute température, l'équilibre s'inverse : il se <b>décompose</b> en ses éléments au-delà d'environ ${fr(Math.round(Tinv / 50) * 50)} °C (T = ΔH / ΔS${exact ? "" : ", estimation grossière"}).`;
    else if (dH < 0 && dG < 0) stab += " Il reste stable à toutes les températures usuelles.";
    equi = lk > 6 ? `K ≈ ${supE(lk)} : réaction <b>totale</b>, il ne reste pratiquement rien des réactifs à l'équilibre.` : lk < -6 ? `K ≈ ${supE(lk)} : presque rien ne réagit.` : `K ≈ ${fr(10 ** lk, Math.abs(lk) < 2 ? 2 : 0)} : équilibre partagé entre réactifs et produits.`;
    equi += dn < 0 && dH < 0 ? " La réaction consomme du gaz et dégage de la chaleur : la pression la favorise, la chaleur la fait reculer (principe de Le Chatelier)." : dn > 0 ? " Elle libère du gaz : une basse pression la favorise." : "";
  } else { stab = "Énergie de formation non répertoriée : stabilité non calculée."; equi = "Non calculé faute de données."; }
  // vitesse : règles qualitatives
  const metal = isMetal(X), fam = X.f, ys = Y.s;
  let vit, bar;
  if (ys === "N" || X.s === "N") { vit = "<b>Très lente</b> : la triple liaison de l'azote (945 kJ/mol) doit d'abord être cassée. Il faut chauffer fortement ou utiliser un catalyseur (comme pour l'ammoniac)."; bar = 3; }
  else if (["alcalin", "alcalino"].includes(fam) && ["F", "Cl", "Br", "I", "O"].includes(ys)) { vit = "<b>Rapide</b>, dès la température ambiante : le métal cède très facilement son électron. Souvent violente."; bar = 1; }
  else if (!metal && ys === "O") { vit = "<b>Bloquée à froid</b> : le mélange est stable tant qu'on n'apporte pas une flamme ou une étincelle (barrière d'activation). Une fois démarrée, la chaleur dégagée entretient la réaction : c'est une combustion."; bar = 2; }
  else if (X.s === "H" && ["F"].includes(ys)) { vit = "<b>Explosive</b>, même au froid et dans le noir."; bar = 0; }
  else if (X.s === "H" && ["Cl", "Br"].includes(ys)) { vit = "<b>Déclenchée par la lumière ou la chaleur</b>, puis très rapide (réaction en chaîne)."; bar = 2; }
  else if (NOBLEM.includes(X.s)) { vit = "<b>Très lente ou nulle</b> : métal noble, à la fois peu réactif et protégé."; bar = 3; }
  else if (metal && ys === "O") { vit = "<b>Lente à froid</b> en surface (souvent freinée par une couche d'oxyde protectrice), <b>rapide</b> à chaud ou si le métal est en poudre fine."; bar = 2; }
  else if (metal) { vit = "<b>Lente à froid</b>, rapide à chaud : en pratique, on chauffe le métal dans le gaz ou on fait fondre les deux éléments ensemble."; bar = 2; }
  else { vit = "<b>Variable</b> : la plupart des réactions entre non-métaux demandent de la chaleur ou un catalyseur."; bar = 2; }
  // profil d'énergie qualitatif
  const dHv = K ? p * K[1] : -100, Ea = [15, 40, 90, 160][bar], W = 300, H = 130, lo = Math.min(0, dHv) - 20, hi = Ea + 20, y = v => 10 + (hi - v) / (hi - lo) * (H - 30), x = t => 20 + t * (W - 40);
  const prof = d3.range(0, 1.001, .02).map(t => [t, dHv * (3 * t * t - 2 * t * t * t) + (Ea - dHv / 2) * Math.sin(Math.PI * t) ** 2]);
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:9.5px"><polyline points="${prof.map(([t, v]) => `${x(t)},${y(Math.max(lo, Math.min(hi, v)))}`).join(" ")}" fill="none" stroke="#7c3aed" stroke-width="2.2"/><text x="${x(0)}" y="${y(0) - 4}" style="fill:#475569">éléments</text><text x="${x(1)}" y="${y(dHv) + 12}" text-anchor="end" style="fill:#475569">${c.f}</text><text x="${x(.5)}" y="${y(Ea) - 3}" text-anchor="middle" style="fill:#7c3aed">barrière ${["très faible", "faible", "moyenne", "élevée"][bar]}</text><text x="${x(.5)}" y="${H - 3}" text-anchor="middle" style="fill:#94a3b8">avancement →</text></svg>`;
  return [`${card("Stabilité (thermodynamique)", "#16a34a", stab, gS)}${card("Équilibre", "#2563eb", equi, gE)}${card("Vitesse (cinétique)", "#7c3aed", vit + `<div style="margin-top:8px"><span class="muted" style="font-size:.75rem">Profil d'énergie (schématique)</span>${svg}</div>`, jVit(bar))}`, `<p class="muted" style="font-size:.76rem;margin:4px 0 0">${exact ? "ΔG calculé avec les entropies standard de la table" : "ΔG estimé avec ΔS ≈ 180 J/K par mole de gaz consommée ou produite (ordre de grandeur)"}, à ${fr(PTT)} °C${PTT !== 25 ? " (ΔH et ΔS supposés constants)" : ""} ; vitesse : règles qualitatives (partie 9).</p>`];
}

/* fiches spécifiques : métal + eau, métal + acide */
const HYD = { Li: [1, -484.9], Na: [1, -425.6], K: [1, -424.7], Rb: [1, -418.2], Cs: [1, -416.2], Mg: [2, -924.5], Ca: [2, -986.1], Sr: [2, -959.0], Ba: [2, -944.7] };
function cartes(stab, equi, vit, bar, dH, prodLab, g = dH, gLab = "ΔG", lk = null) {
  const card = CARD;
  const Ea = [15, 40, 90, 160][bar], W = 300, H = 130, lo = Math.min(0, dH) - 20, hi = Ea + 20, y = v => 10 + (hi - v) / (hi - lo) * (H - 30), x = t => 20 + t * (W - 40);
  const prof = d3.range(0, 1.001, .02).map(t => [t, dH * (3 * t * t - 2 * t * t * t) + (Ea - dH / 2) * Math.sin(Math.PI * t) ** 2]);
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:9.5px"><polyline points="${prof.map(([t, v]) => `${x(t)},${y(Math.max(lo, Math.min(hi, v)))}`).join(" ")}" fill="none" stroke="#7c3aed" stroke-width="2.2"/><text x="${x(0)}" y="${y(0) - 4}" style="fill:#475569">réactifs</text><text x="${x(1)}" y="${y(dH) + 12}" text-anchor="end" style="fill:#475569">${prodLab}</text><text x="${x(.5)}" y="${y(Ea) - 3}" text-anchor="middle" style="fill:#7c3aed">barrière ${["très faible", "faible", "moyenne", "élevée"][bar]}</text></svg>`;
  return `<p class="fi-sec">Bilan : stabilité, équilibre, vitesse${PTT !== 25 ? ` (à ${fr(PTT)} °C)` : ""}</p><div class="fi-grid g3">${card("Stabilité (thermodynamique)", "#16a34a", stab, jStab(g, gLab))}${card("Équilibre", "#2563eb", equi, jEqui(lk))}${card("Vitesse (cinétique)", "#7c3aed", vit + `<div style="margin-top:8px"><span class="muted" style="font-size:.75rem">Profil d'énergie (schématique)</span>${svg}</div>`, jVit(bar))}</div>`;
}
function transfert(e, n, cible, prod) {
  const W = 860, H = 150;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:12px"><defs><marker id="eaX" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#dc2626"/></marker></defs>`;
  s += `<circle cx="90" cy="70" r="26" fill="#f8fafc" stroke="#2563eb" stroke-width="2"/><text x="90" y="76" text-anchor="middle" font-size="17" font-weight="800">${e.s}</text><text x="90" y="118" text-anchor="middle" style="fill:#475569">métal</text>`;
  s += `<path d="M120,52 Q190,10 260,52" fill="none" stroke="#dc2626" stroke-width="2.2" marker-end="url(#eaX)"/><text x="190" y="20" text-anchor="middle" font-weight="700" style="fill:#dc2626">cède ${n} e⁻</text>`;
  s += `<rect x="262" y="44" width="110" height="52" rx="10" fill="#e0f2fe" stroke="#0ea5e9"/><text x="317" y="76" text-anchor="middle" font-weight="800">${cible}</text><text x="317" y="118" text-anchor="middle" style="fill:#475569">capte les électrons</text>`;
  s += `<text x="400" y="78" font-size="26" style="fill:#64748b">→</text><circle cx="480" cy="70" r="26" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="480" y="76" text-anchor="middle" font-size="16" font-weight="800">${e.s}</text><text x="508" y="48" font-weight="800" style="fill:#2563eb">${n > 1 ? n : ""}+</text><text x="480" y="118" text-anchor="middle" style="fill:#475569">ion métallique</text>`;
  s += `<text x="530" y="76" font-size="18" style="fill:#64748b">+</text><circle cx="580" cy="70" r="14" fill="#fff" stroke="#64748b"/><circle cx="604" cy="70" r="14" fill="#fff" stroke="#64748b"/><text x="592" y="75" text-anchor="middle" font-weight="800">H₂</text><text x="592" y="118" text-anchor="middle" style="fill:#475569">bulles d'hydrogène</text>`;
  s += `<text x="650" y="62" font-weight="700">${prod}</text><text x="650" y="82" style="fill:#475569">oxydoréduction : le métal s'oxyde,</text><text x="650" y="100" style="fill:#475569">l'hydrogène de ${cible} est réduit</text>`;
  return s + "</svg>";
}
function ficheEau(e, lv) {
  const d = HYD[e.s];
  if (!d) return `<p class="muted">Réaction lente ou de surface ; pas de fiche détaillée pour cet élément.</p>`;
  const [n, dfH] = d, oh = n === 1 ? `${e.s}OH` : `${e.s}(OH)₂`;
  const eq = n === 1 ? `2 ${e.s}(s) + 2 H₂O(l) → 2 ${oh} + H₂(g)` : `${e.s}(s) + 2 H₂O(l) → ${oh} + H₂(g)`;
  const dH = n === 1 ? 2 * dfH - 2 * -285.8 : dfH - 2 * -285.8;
  let o = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px"><span style="background:#ede9fe;color:#5b21b6;border-radius:999px;padding:2px 10px;font-weight:700">Oxydoréduction : le métal réduit l'eau</span><span style="background:#fde68a;border-radius:999px;padding:2px 10px">produit une base (hydroxyde)</span></div>`;
  o += `<p class="fi-eq">${eq}</p><p class="muted" style="margin:0 0 6px">Le métal cède ses électrons à l'eau : il se forme l'ion ${e.s}${n > 1 ? "²" : ""}⁺, des ions hydroxyde OH⁻ (la solution devient basique : la phénolphtaléine vire au rose) et du dihydrogène.</p>`;
  o += `<div class="fi-grid">${CARD("Les électrons", "#7c3aed", transfert(e, n, "H₂O", oh + " + H₂"), "", true)}${CARD("Énergie", "#ea580c", `ΔH ≈ <b>${fr(dH)} kJ</b> pour l'équation écrite (hydroxyde solide) : la chaleur peut fondre le métal ou enflammer l'hydrogène.`, "", true)}</div>`;
  const bar = lv === 3 ? 0 : lv === 2 ? 1 : 2;
  o += cartes(`Le produit (hydroxyde + hydrogène) est beaucoup plus stable que le métal et l'eau : ΔG très négatif.`, `Réaction <b>totale</b> : l'hydrogène s'échappe, l'équilibre ne peut pas revenir en arrière.`, lv === 3 ? "<b>Instantanée</b> : aucune couche protectrice, le métal cède son électron immédiatement." : lv === 2 ? "<b>Rapide</b> à froid, accélérée à chaud." : "<b>Lente</b> à froid (couche d'hydroxyde peu soluble), rapide dans l'eau chaude ou la vapeur.", bar, dH, oh, dH, "ΔH", null);
  return o;
}
function ficheAcide(e, lv) {
  const E = POT[e.s];
  if (E == null || E >= 0) return "";
  const n = (OX[e.s] || [2]).find(x => x > 0) || 2;
  const eq = n === 1 ? `2 ${e.s}(s) + 2 H⁺(aq) → 2 ${e.s}⁺(aq) + H₂(g)` : n === 2 ? `${e.s}(s) + 2 H⁺(aq) → ${e.s}²⁺(aq) + H₂(g)` : `2 ${e.s}(s) + 6 H⁺(aq) → 2 ${e.s}³⁺(aq) + 3 H₂(g)`;
  const dG = n * 96.485 * E, lk = -dG * 1000 / (R * 298 * Math.LN10);
  let o = `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px"><span style="background:#ede9fe;color:#5b21b6;border-radius:999px;padding:2px 10px;font-weight:700">Oxydoréduction : le métal réduit les ions H⁺</span><span style="background:#e0f2fe;border-radius:999px;padding:2px 10px">dégagement d'hydrogène</span></div>`;
  o += `<p class="fi-eq">${eq}</p><p class="muted" style="margin:0 0 6px">L'acide apporte des ions H⁺ ; le métal, plus réducteur que l'hydrogène (potentiel ${fr(E, 2)} V &lt; 0), leur cède ses électrons. Les ions chlorure de l'acide restent spectateurs : on obtient une solution de chlorure de ${e.n.toLowerCase()}.</p>`;
  o += `<div class="fi-grid">${CARD("Les électrons", "#7c3aed", transfert(e, n, "H⁺", `ion ${e.s} + H₂`), "", true)}${CARD("Énergie libre", "#ea580c", `ΔG = n F E° = ${n} × 96 485 × (${fr(E, 2)} V) ≈ <b>${fr(dG)} kJ</b> par mole de métal, à 25 °C (calcul par les potentiels standard, chapitre 12).`, "", true)}</div>`;
  o += cartes(`ΔG ≈ ${fr(dG)} kJ/mol &lt; 0 : le métal dissous est plus stable que le métal au contact de l'acide.`, `K ≈ 10^${fr(lk)} : ${lk > 6 ? "réaction totale ; l'hydrogène s'échappe en bulles." : "réaction limitée ; elle s'arrête vite si l'hydrogène reste sur place."}`, lv === 3 ? "<b>Très vive</b>, parfois violente." : lv === 2 ? "<b>Visible</b> : bulles régulières, accélérées si l'on chauffe ou si l'acide est concentré." : "<b>Lente</b> : le potentiel est proche de celui de l'hydrogène, ou une couche d'oxyde gêne l'attaque.", lv === 3 ? 0 : lv === 2 ? 1 : 2, dG, `${e.s}${n > 1 ? n : ""}⁺ + H₂`, dG, "ΔG", lk);
  return o;
}

/* chapitre 15 : les molécules courantes */
function airGrille() {
  const el = $("#ch-air"); if (!el) return;
  const G = [["N₂ diazote", 7808, "#60a5fa"], ["O₂ dioxygène", 2095, "#f87171"], ["Ar argon", 93, "#a3a3a3"], ["CO₂", 4, "currentColor"]];
  const W = 900, c = 6.4, cols = 125, H = 80 * c + 4;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:12px">`, k = 0;
  const col = []; G.forEach(([, n, cc]) => { for (let i = 0; i < n; i++) col.push(cc); });
  // CO₂ placé au milieu de la grille pour être visible
  const co2 = col.splice(col.length - 4, 4); col.splice(5050, 0, ...co2);
  for (let i = 0; i < 10000; i++) { const x = (i % cols) * c, y = Math.floor(i / cols) * c; s += `<rect x="${x}" y="${y}" width="${c - 1}" height="${c - 1}" fill="${col[i]}"/>`; }
  [5050, 5051, 5052, 5053].forEach(i => { const x = (i % cols) * c, y = Math.floor(i / cols) * c; s += `<rect x="${x - 1.5}" y="${y - 1.5}" width="${c + 2}" height="${c + 2}" fill="none" stroke="#facc15" stroke-width="2"/>`; });
  const lx = cols * c + 14;
  G.forEach(([l, n, cc], i) => { s += `<rect x="${lx}" y="${20 + i * 46}" width="14" height="14" fill="${cc}"/><text x="${lx + 20}" y="${32 + i * 46}" font-weight="700">${l}</text><text x="${lx + 20}" y="${48 + i * 46}" style="fill:#475569">${fr(n)} cases</text>`; });
  s += `<text x="${lx}" y="230" style="fill:#475569">CH₄ : 0,02 case</text><text x="${lx}" y="246" style="fill:#475569">(1 molécule</text><text x="${lx}" y="262" style="fill:#475569">sur 520 000)</text><text x="${lx}" y="300" style="fill:#475569">néon, hélium :</text><text x="${lx}" y="316" style="fill:#475569">0,2 case</text><text x="${lx}" y="360" style="fill:#b45309" font-weight="700">cadre jaune :</text><text x="${lx}" y="376" style="fill:#b45309">les 4 CO₂</text>`;
  el.innerHTML = s.replace(`viewBox="0 0 ${W} ${H}"`, `viewBox="0 0 ${lx + 130} ${H}"`) + "</svg>";
}
const MIL = {
  air: [[["N₂", 78.08, "#60a5fa"], ["O₂", 20.95, "#f87171"], ["Ar", 0.934, "#a3a3a3"], ["CO₂", 0.042, "currentColor"], ["Ne", 0.0018, "#d4d4d4"], ["He", 0.00052, "#d4d4d4"], ["CH₄", 0.00019, "#f59e0b"], ["N₂O", 0.000034, "#a855f7"]], "Air sec, en % des molécules. La vapeur d'eau s'y ajoute : de 0,1 % (air polaire) à 4 % (air tropical)."],
  ocean: [[["H₂O", 96.5, "#0ea5e9"], ["Cl⁻ (chlorure)", 1.94, "#22c55e"], ["Na⁺ (sodium)", 1.08, "#eab308"], ["SO₄²⁻ (sulfate)", 0.27, "#a855f7"], ["Mg²⁺", 0.13, "#64748b"], ["Ca²⁺", 0.041, "#94a3b8"], ["K⁺", 0.040, "#94a3b8"], ["HCO₃⁻ (bicarbonate)", 0.014, "currentColor"]], "Eau de mer, en % de la masse (salinité 35 g/kg). Le sel n'y est pas sous forme de molécules NaCl : il est dissous en ions séparés, entourés de molécules d'eau (chapitre 11)."],
  croute: [[["Feldspaths (silicates d'Al, Na, K, Ca)", 51, "#f472b6"], ["Quartz SiO₂", 12, "#e5e7eb"], ["Pyroxènes (silicates de Fe, Mg)", 11, "#166534"], ["Micas", 5, "#a16207"], ["Amphiboles", 5, "#365314"], ["Argiles", 5, "#d6a77a"], ["Olivine", 3, "#84cc16"], ["Autres (calcaire, oxydes de fer…)", 8, "#78716c"]], "Croûte terrestre, en % du volume (ordre de grandeur). Ce ne sont pas des molécules séparées mais des réseaux d'atomes Si et O, liés à des métaux."],
  bois: [[["Cellulose (C₆H₁₀O₅)ₙ", 45, "#16a34a"], ["Hémicelluloses", 27, "#65a30d"], ["Lignine", 23, "#92400e"], ["Autres (résines, protéines, minéraux)", 5, "#a8a29e"]], "Bois sec, en % de la masse (feuillus et résineux, fourchettes usuelles). Un arbre vivant contient en plus environ 50 % d'eau."],
  corps: [[["Eau H₂O", 61, "#0ea5e9"], ["Protéines (collagène, muscles…)", 17, "#dc2626"], ["Lipides (graisses)", 15, "#f59e0b"], ["Minéraux (os : hydroxyapatite)", 6, "#a8a29e"], ["Glucides (glycogène, glucose)", 1, "#7c3aed"]], "Adulte, en % de la masse (moyennes, varient avec l'âge et la corpulence). Un adulte de 70 kg contient environ 43 litres d'eau."]
};
let MILk = "air";
function milieux() {
  const el = $("#ch-milieux"); if (!el) return;
  const [L, t] = MIL[MILk], log = $("#ch-mi-log").checked, lo = -5, hi = 2;
  const p = v => log ? Math.max(0, (Math.log10(v) - lo) / (hi - lo) * 100) : v / Math.max(...L.map(d => d[1])) * 100;
  el.innerHTML = `<div class="bars">${L.map(([l, v, c]) => `<div class="bar-row"><span class="lab">${l}</span><span class="val">${v < 0.01 ? fr(v, 5).replace(/0+$/, "") : fr(v, v < 1 ? 3 : v < 10 ? 2 : 1)} %</span><span class="track"><span class="fill" style="width:${p(v).toFixed(1)}%;background:${c}"></span></span></div>`).join("")}</div>`;
  $("#ch-milieux-txt").textContent = t + (log ? " Échelle logarithmique : chaque graduation divise par 10." : "");
}
function stocks() {
  const el = $("#ch-stocks"); if (!el) return;
  const P = [["Silicates et silice (croûte terrestre)", 2.6e10, "#f472b6"], ["Eau des océans H₂O", 1.4e9, "#0ea5e9"], ["Calcaire et carbonates (roches)", 5e8, "#a8a29e"], ["Sel dissous dans les océans", 5e7, "#22c55e"], ["Glace des calottes et glaciers", 2.6e7, "#bae6fd"], ["Diazote de l'air N₂", 3.9e6, "#60a5fa"], ["Dioxygène de l'air O₂", 1.2e6, "#f87171"], ["Vapeur d'eau de l'air", 1.3e4, "#7dd3fc"], ["CO₂ de l'air", 3.3e3, "currentColor"], ["Ce que l'homme a construit (béton, métaux…)", 1.1e3, "#64748b"], ["Biomasse sèche (surtout cellulose)", 1.1e3, "#16a34a"], ["Méthane de l'air CH₄", 5.4, "#f59e0b"]];
  const lo = 0, hi = 10.5, p = v => (Math.log10(v) - lo) / (hi - lo) * 100;
  const f = v => v >= 1e6 ? `${fr(v / 1e6, v < 1e7 ? 1 : 0)} millions de Gt` : `${fr(v, v < 10 ? 1 : 0)} Gt`;
  el.innerHTML = `<div class="bars">${P.map(([l, v, c]) => `<div class="bar-row"><span class="lab">${l}</span><span class="val">${f(v)}</span><span class="track"><span class="fill" style="width:${p(v).toFixed(1)}%;background:${c}"></span></span></div>`).join("")}</div><p class="muted" style="font-size:.8rem;margin:4px 0 0">1 Gt = 1 milliard de tonnes. Ordres de grandeur calculés à partir des masses de l'atmosphère (5,1 × 10¹⁸ kg), des océans (1,4 × 10²¹ kg) et de la croûte (environ 2,6 × 10²² kg), et de leurs compositions ; anthropomasse et biomasse : Elhacham et al. (2020).</p>`;
}
function abondances() {
  if (!$("#ch-ab-univers")) return;
  const b = (sel, L) => window.TH.bars($(sel), L.map(([l, v, c]) => ({ l, v, t: fr(v, v < 1 ? 2 : 1) + " %", c })));
  b("#ch-ab-univers", [["H hydrogène", 73.9, "#2563eb"], ["He hélium (inerte)", 24.0, "#cbd5e1"], ["O oxygène", 1.04, "#dc2626"], ["C carbone", 0.46, "currentColor"], ["Ne néon (inerte)", 0.13, "#cbd5e1"], ["Fe fer", 0.11, "#78716c"], ["N azote", 0.10, "#7c3aed"], ["Si silicium", 0.07, "#f472b6"], ["Mg magnésium", 0.06, "#94a3b8"], ["S soufre", 0.04, "#eab308"]]);
  b("#ch-ab-croute", [["O oxygène", 46.1, "#dc2626"], ["Si silicium", 28.2, "#f472b6"], ["Al aluminium", 8.2, "#94a3b8"], ["Fe fer", 5.6, "#78716c"], ["Ca calcium", 4.1, "#a8a29e"], ["Na sodium", 2.4, "#eab308"], ["Mg magnésium", 2.3, "#94a3b8"], ["K potassium", 2.1, "#94a3b8"], ["H hydrogène", 0.14, "#2563eb"], ["C carbone", 0.02, "currentColor"]]);
}
function valence() {
  const el = $("#ch-valence"); if (!el) return;
  const W = 900, H = 230, at = { H: ["#e5e7eb", 13], C: ["#374151", 18], N: ["#3b82f6", 18], O: ["#ef4444", 18] };
  const A = (x, y, e) => `<circle cx="${x}" cy="${y}" r="${at[e][1]}" fill="${at[e][0]}" stroke="#334155"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="800" style="fill:${e === "H" ? "#111" : "#fff"}">${e}</text>`;
  const L = (x1, y1, x2, y2, n) => { const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), ox = -dy / d * 4, oy = dx / d * 4; let r = ""; for (let i = 0; i < n; i++) { const k = i - (n - 1) / 2; r += `<line x1="${x1 + ox * k}" y1="${y1 + oy * k}" x2="${x2 + ox * k}" y2="${y2 + oy * k}" stroke="#334155" stroke-width="2.4"/>`; } return r; };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:12px">`;
  // tête : nombre de liaisons
  [["H", 1], ["O", 2], ["N", 3], ["C", 4]].forEach(([e, n], i) => { const x = 60 + i * 70; s += A(x, 30, e) + `<text x="${x}" y="66" text-anchor="middle" style="fill:#475569">${n} liaison${n > 1 ? "s" : ""}</text>`; });
  s += `<text x="340" y="36" style="fill:#475569">chaque trait = une paire d'électrons partagée</text>`;
  const M = [
    [80, "CH₄ méthane", c => { let r = ""; [[-34, -26], [34, -26], [-34, 26], [34, 26]].forEach(([dx, dy]) => r += L(c[0], c[1], c[0] + dx, c[1] + dy, 1) + A(c[0] + dx, c[1] + dy, "H")); return r + A(...c, "C"); }],
    [220, "NH₃ ammoniac", c => { let r = ""; [[-36, 22], [36, 22], [0, -36]].forEach(([dx, dy]) => r += L(c[0], c[1], c[0] + dx, c[1] + dy, 1) + A(c[0] + dx, c[1] + dy, "H")); return r + A(...c, "N"); }],
    [350, "H₂O eau", c => { let r = ""; [[-34, 22], [34, 22]].forEach(([dx, dy]) => r += L(c[0], c[1], c[0] + dx, c[1] + dy, 1) + A(c[0] + dx, c[1] + dy, "H")); return r + A(...c, "O"); }],
    [500, "CO₂ dioxyde de carbone", c => L(c[0] - 46, c[1], c[0] + 46, c[1], 2) + A(c[0] - 46, c[1], "O") + A(c[0] + 46, c[1], "O") + A(...c, "C")],
    [650, "N₂ diazote", c => L(c[0] - 22, c[1], c[0] + 22, c[1], 3) + A(c[0] - 22, c[1], "N") + A(c[0] + 22, c[1], "N")],
    [800, "O₂ dioxygène", c => L(c[0] - 22, c[1], c[0] + 22, c[1], 2) + A(c[0] - 22, c[1], "O") + A(c[0] + 22, c[1], "O")]
  ];
  M.forEach(([x, l, f]) => { s += f([x, 145]) + `<text x="${x}" y="215" text-anchor="middle" font-weight="700">${l}</text>`; });
  el.innerHTML = s + "</svg>";
}
function puits() {
  const el = $("#ch-puits"); if (!el) return;
  const P = [["O₃ ozone", 163.2], ["N₂O protoxyde d'azote", 104.2], ["NO monoxyde d'azote", 86.6], ["NO₂ dioxyde d'azote", 51.3], ["N₂, O₂, H₂ (référence)", 0], ["NH₃ ammoniac", -16.4], ["CH₄ méthane", -50.5], ["CO monoxyde de carbone", -137.2], ["H₂O vapeur", -228.6], ["H₂O liquide", -237.1], ["CO₂ dioxyde de carbone", -394.4]];
  const W = 900, H = 330, m = { l: 200, r: 90, t: 10, b: 24 }, x = d3.scaleLinear([-420, 180], [m.l, W - m.r]), bh = (H - m.t - m.b) / P.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11.5px">`;
  [-400, -300, -200, -100, 0, 100].forEach(v => s += `<line x1="${x(v)}" x2="${x(v)}" y1="${m.t}" y2="${H - m.b}" stroke="${v === 0 ? "#64748b" : "#eef2f7"}"/><text x="${x(v)}" y="${H - 8}" text-anchor="middle" style="fill:#64748b">${v}</text>`);
  P.forEach(([l, v], i) => { const y = m.t + i * bh, c = v > 0 ? "#f97316" : v < -200 ? "#16a34a" : "#86efac"; s += `<text x="${m.l - 8}" y="${y + bh / 2 + 4}" text-anchor="end">${l}</text><rect x="${Math.min(x(0), x(v))}" y="${y + 3}" width="${Math.max(1.5, Math.abs(x(v) - x(0)))}" height="${bh - 6}" fill="${c}"/><text x="${v < 0 ? x(v) - 4 : x(v) + 4}" y="${y + bh / 2 + 4}" text-anchor="${v < 0 ? "end" : "start"}" font-weight="700">${v > 0 ? "+" : ""}${fr(v, 0)}</text>`; });
  s += `<text x="${x(90)}" y="${m.t + 4.5 * bh + 4}" text-anchor="middle" style="fill:#c2410c" font-weight="700">↑ instables : vie courte</text><text x="${x(-330)}" y="${H - m.b - 70}" text-anchor="middle" style="fill:#15803d" font-weight="700">fonds de puits :</text><text x="${x(-330)}" y="${H - m.b - 55}" text-anchor="middle" style="fill:#15803d">là où tout finit</text>`;
  el.innerHTML = s + "</svg>";
}
function vies() {
  const el = $("#ch-vies"); if (!el) return;
  const s1 = 1, mn = 60, h = 3600, j = 86400, an = 3.156e7;
  const P = [["OH radical hydroxyle", 1, "1 seconde", "#f97316"], ["NO, NO₂ oxydes d'azote", 1 * j, "≈ 1 jour", "#f97316"], ["O₃ ozone (près du sol)", 22 * j, "≈ 3 semaines", "#f97316"], ["CO monoxyde de carbone", 60 * j, "≈ 2 mois", "#fb923c"], ["H₂O vapeur d'eau", 9 * j, "≈ 9 jours (pluie)", "#0ea5e9"], ["CH₄ méthane", 12 * an, "≈ 12 ans", "#f59e0b"], ["N₂O protoxyde d'azote", 110 * an, "≈ 110 ans", "#a855f7"], ["CO₂ (surplus)", 1000 * an, "siècles à millénaires", "currentColor"], ["O₂ dioxygène", 4e6 * an, "≈ quelques millions d'années", "#f87171"], ["N₂ diazote", 3e8 * an, "centaines de millions d'années", "#60a5fa"]];
  P.sort((a, b) => a[1] - b[1]);
  const lo = 0, hi = Math.log10(1e9 * an), p = v => (Math.log10(v) - lo) / (hi - lo) * 100;
  const ticks = [[1, "1 s"], [h, "1 h"], [j * 365 / 365 * 30, "1 mois"], [an, "1 an"], [100 * an, "1 siècle"], [1e4 * an, "10 000 ans"], [1e6 * an, "1 million"], [1e8 * an, "100 millions"]];
  el.innerHTML = `<div class="bars">${P.map(([l, v, t, c]) => `<div class="bar-row"><span class="lab">${l}</span><span class="val">${t}</span><span class="track"><span class="fill" style="width:${Math.max(1, p(v)).toFixed(1)}%;background:${c}"></span></span></div>`).join("")}</div><div style="position:relative;height:16px;font-size:.7rem;color:#64748b;margin-left:auto;width:var(--track-w,auto)">${ticks.map(([v, t]) => `<span style="position:absolute;left:${p(v)}%;transform:translateX(${v === 1 ? 0 : -50}%);white-space:nowrap">${t}</span>`).join("")}</div>`;
}
function courantes() {
  [airGrille, stocks, abondances, valence, puits, vies, milieux].forEach(f => { try { f(); } catch (e) { console.error(f.name, e); } });
  document.querySelectorAll(".ch-mi").forEach(b => b.addEventListener("click", () => { document.querySelectorAll(".ch-mi").forEach(x => x.classList.toggle("on", x === b)); MILk = b.dataset.r; milieux(); }));
  $("#ch-mi-log")?.addEventListener("input", milieux);
}

/* 15.7 échappement atmosphérique (Jeans) */
const ASTRES = { terre: [11.19, "Terre", 1000], mars: [5.03, "Mars", 250], lune: [2.38, "Lune", 390], titan: [2.64, "Titan", 150], jupiter: [59.5, "Jupiter", 1000] };
const GAZ = [["H", 1, "#2563eb"], ["He", 4, "#f59e0b"], ["H₂O", 18, "#0ea5e9"], ["N₂", 28, "#16a34a"], ["O₂", 32, "#dc2626"], ["CO₂", 44, "currentColor"]];
const supE = l => "10" + String(Math.round(l)).replace("-", "⁻").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
const kB = 1.380649e-23, uMass = 1.66054e-27;
const vpk = (T, m) => Math.sqrt(2 * kB * T / (m * uMass)) / 1000; // vitesse la plus probable, km/s
const log10Frac = x => x < 3 ? Math.log10(erfc0(x) + 2 * x / Math.sqrt(Math.PI) * Math.exp(-x * x)) : -x * x * Math.LOG10E + Math.log10((2 * x + 1 / x) / Math.sqrt(Math.PI));
function erfc0(x) { const t = 1 / (1 + 0.5 * x), r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return r; }
function echappement() {
  const el = $("#ch-esc"); if (!el) return;
  const pk = $("#ch-esc-p").value, T = +$("#ch-esc-t").value, [ve, nom] = ASTRES[pk]; $("#ch-esc-t-v").textContent = fr(T) + " K (" + fr(T - 273) + " °C)";
  const vmax = Math.max(ve * 1.25, 12), W = 440, H = 280, m = { l: 30, r: 10, t: 14, b: 30 }, x = d3.scaleLinear([0, vmax], [m.l, W - m.r]);
  const f = (v, mm) => { const a = vpk(T, mm); return 4 / Math.sqrt(Math.PI) * v * v / a ** 3 * Math.exp(-((v / a) ** 2)); };
  const fmax = Math.max(...GAZ.map(([, mm]) => f(vpk(T, mm), mm))), y = d3.scaleLinear([0, fmax * 1.05], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10px">`;
  x.ticks(6).forEach(v => s += `<line x1="${x(v)}" x2="${x(v)}" y1="${m.t}" y2="${H - m.b}" stroke="#eef2f7"/><text x="${x(v)}" y="${H - 12}" text-anchor="middle" style="fill:#64748b">${v} km/s</text>`);
  GAZ.forEach(([g, mm, c]) => { const P = d3.range(0, vmax, vmax / 300); s += `<path d="M${P.map(v => `${x(v).toFixed(1)},${y(f(v, mm)).toFixed(1)}`).join(" L")}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="2"/>`; const vp = vpk(T, mm); s += `<text x="${x(vp)}" y="${y(f(vp, mm)) - 5}" text-anchor="middle" style="fill:${c}" font-weight="700">${g}</text>`; });
  s += `<line x1="${x(ve)}" x2="${x(ve)}" y1="${m.t}" y2="${H - m.b}" stroke="#7c3aed" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${x(ve) - 4}" y="${m.t + 12}" text-anchor="end" style="fill:#7c3aed" font-weight="700">libération ${nom} ${fr(ve, 1)} km/s</text>`;
  el.innerHTML = s + "</svg>";
  // fractions
  const e2 = $("#ch-esc-frac"), lo = -60, yy = d3.scaleLinear([lo, 0], [H - m.b, m.t]), bw = (W - 60) / GAZ.length;
  let t = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10px">`;
  [0, -10, -20, -30, -40, -50, -60].forEach(v => t += `<line x1="40" x2="${W - 10}" y1="${yy(v)}" y2="${yy(v)}" stroke="#eef2f7"/><text x="36" y="${yy(v) + 3}" text-anchor="end" style="fill:#64748b">${v === 0 ? "1" : "10" + String(v).replace("-", "⁻").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d])}</text>`);
  const res = [];
  GAZ.forEach(([g, mm, c], k) => { const xx = ve / vpk(T, mm), lf = log10Frac(xx), X = 46 + k * bw; res.push([g, lf, ve / (vpk(T, mm) * 2 / Math.sqrt(Math.PI))]); const top = yy(Math.max(lo, lf)); t += `<rect x="${X}" y="${top}" width="${bw - 12}" height="${H - m.b - top}" fill="${c}" opacity=".85"/><text x="${X + (bw - 12) / 2}" y="${H - 12}" text-anchor="middle" font-weight="700" style="fill:${c}">${g}</text><text x="${X + (bw - 12) / 2}" y="${top - 4}" text-anchor="middle" style="fill:${c}">${lf < lo ? "&lt; 10⁻⁶⁰" : supE(lf)}</text>`; });
  e2.innerHTML = t + "</svg>";
  const lost = res.filter(r => r[2] < 6).map(r => r[0]), kept = res.filter(r => r[2] >= 6).map(r => r[0]);
  $("#ch-esc-txt").innerHTML = `${nom} à ${fr(T)} K : rapport v<sub>lib</sub> / v<sub>moy</sub> de ${res.map(r => `${r[0]} ${fr(r[2], 1)}`).join(", ")}. ` + (lost.length ? `<b>S'échappent</b> (rapport inférieur à 6) : ${lost.join(", ")}. ` : "Aucun gaz ne s'échappe par agitation thermique. ") + (kept.length ? `<b>Retenus</b> : ${kept.join(", ")}.` : "Aucun gaz n'est retenu durablement.") + ` Pour l'hydrogène, environ ${res[0][1] > -1 ? "une molécule sur " + fr(10 ** -res[0][1]) : supE(res[0][1])} dépasse la vitesse de libération à chaque instant ; celles qui montent vers l'espace s'en vont, et les chocs renouvellent sans cesse la queue de la distribution. Pour l'azote, la fraction (${supE(res[3][1])}) est si faible qu'aucune molécule ne s'échappe en 4,5 milliards d'années.`;
}
function escPlanetes() {
  const el = $("#ch-esc-planetes"); if (!el) return;
  const A = [["Mercure", 4.25, 600, "#a8a29e"], ["Vénus", 10.36, 300, "#eab308"], ["Terre", 11.19, 1000, "#2563eb"], ["Lune", 2.38, 390, "#94a3b8"], ["Mars", 5.03, 250, "#dc2626"], ["Jupiter", 59.5, 1000, "#b45309"], ["Saturne", 35.5, 420, "#ca8a04"], ["Uranus", 21.3, 800, "#06b6d4"], ["Neptune", 23.5, 750, "#3b82f6"], ["Titan", 2.64, 150, "#f97316"], ["Pluton", 1.21, 70, "#78716c"]];
  const W = 900, H = 330, m = { l: 56, r: 80, t: 14, b: 34 }, x = d3.scaleLog([50, 2500], [m.l, W - m.r]), y = d3.scaleLog([0.5, 80], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px">`;
  [1, 2, 5, 10, 20, 50].forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#eef2f7"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${v} km/s</text>`);
  [50, 100, 200, 500, 1000, 2000].forEach(v => s += `<line x1="${x(v)}" x2="${x(v)}" y1="${m.t}" y2="${H - m.b}" stroke="#eef2f7"/><text x="${x(v)}" y="${H - 16}" text-anchor="middle" style="fill:#64748b">${v} K</text>`);
  s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 2}" text-anchor="middle" style="fill:#64748b">température de la haute atmosphère →</text>`;
  GAZ.forEach(([g, mm, c]) => { const P = [50, 2500].map(T => [T, 6 * vpk(T, mm) * 2 / Math.sqrt(Math.PI)]); s += `<line x1="${x(P[0][0])}" y1="${y(Math.max(.5, P[0][1]))}" x2="${x(P[1][0])}" y2="${y(Math.min(80, P[1][1]))}" stroke="${c}" stroke-width="1.6" stroke-dasharray="6 4"/><text x="${W - m.r + 4}" y="${y(Math.min(80, P[1][1])) + 4}" style="fill:${c}" font-weight="700">${g}</text>`; });
  A.forEach(([n, v, T, c]) => s += `<circle cx="${x(T)}" cy="${y(v)}" r="7" fill="${c}" stroke="#fff" stroke-width="1.5"/><text x="${x(T) + 10}" y="${y(v) + (n === "Uranus" ? 14 : n === "Neptune" ? -4 : 4)}" font-weight="700">${n}</text>`);
  el.innerHTML = s + "</svg>";
}

/* 8.1 la vallée d'énergie libre : A ⇌ B */
function vallee() {
  const el = $("#ch-vallee"); if (!el) return;
  const g0 = +$("#ch-dg0").value, xi = +$("#ch-xi").value, RT = 8.314 * 298 / 1000;
  $("#ch-dg0-v").textContent = (g0 > 0 ? "+" : "") + fr(g0, 1) + " kJ/mol"; $("#ch-xi-v").textContent = fr(xi, 2);
  const G = x => x * g0 + RT * (x * Math.log(x) + (1 - x) * Math.log(1 - x));
  const K = Math.exp(-g0 / RT), xeq = K / (1 + K), slope = g0 + RT * Math.log(xi / (1 - xi));
  const W = 900, H = 320, m = { l: 60, r: 30, t: 20, b: 40 }, P = d3.range(0.002, 0.9981, 0.002), gmin = Math.min(...P.map(G)), gmax = Math.max(0, g0, ...P.map(G));
  const x = d3.scaleLinear([0, 1], [m.l, W - m.r]), y = d3.scaleLinear([Math.min(gmin, -0.5) - 1, gmax + 1], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:11px">`;
  y.ticks(6).forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#eef2f7"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${v} kJ</text>`);
  [0, .25, .5, .75, 1].forEach(v => s += `<text x="${x(v)}" y="${H - 22}" text-anchor="middle" style="fill:#64748b">${fr(v, 2)}</text>`);
  s += `<text x="${x(0)}" y="${H - 6}" text-anchor="middle" font-weight="700">tout A</text><text x="${x(1)}" y="${H - 6}" text-anchor="middle" font-weight="700">tout B</text><text x="${x(.5)}" y="${H - 6}" text-anchor="middle" style="fill:#64748b">avancement ξ →</text>`;
  // droite sans mélange
  s += `<line x1="${x(0)}" y1="${y(0)}" x2="${x(1)}" y2="${y(g0)}" stroke="#94a3b8" stroke-dasharray="6 4" stroke-width="1.6"/><text x="${x(.5)}" y="${y(g0 * .5) - 8}" text-anchor="middle" style="fill:#64748b">sans mélange : droite de pente ΔG°</text>`;
  s += `<path d="M${P.map(p => `${x(p).toFixed(1)},${y(G(p)).toFixed(1)}`).join(" L")}" fill="none" stroke="#2563eb" stroke-width="3"/>`;
  // équilibre
  s += `<circle cx="${x(xeq)}" cy="${y(G(xeq))}" r="6" fill="#16a34a"/><text x="${x(xeq)}" y="${y(G(xeq)) + 20}" text-anchor="middle" style="fill:#16a34a" font-weight="700">équilibre : ΔG = 0, Q = K = ${K > 100 || K < .01 ? K.toExponential(1).replace("e", "·10^") : fr(K, 2)}</text>`;
  // point courant + tangente
  const X = x(xi), Y = y(G(xi)), dx = .12, t1 = [x(xi - dx), y(G(xi) - slope * dx)], t2 = [x(xi + dx), y(G(xi) + slope * dx)];
  s += `<line x1="${t1[0]}" y1="${t1[1]}" x2="${t2[0]}" y2="${t2[1]}" stroke="#dc2626" stroke-width="2"/><circle cx="${X}" cy="${Y}" r="7" fill="#dc2626"/><text x="${X + 10}" y="${Y - 10}" style="fill:#dc2626" font-weight="700">pente ΔG = ${slope > 0 ? "+" : ""}${fr(slope, 1)} kJ/mol</text>`;
  s += `<text x="${X}" y="${Y + (slope > 0 ? -28 : 30)}" text-anchor="middle" style="fill:#dc2626" font-size="18">${Math.abs(xi - xeq) < .01 ? "●" : xi < xeq ? "→" : "←"}</text>`;
  el.innerHTML = s + "</svg>";
  const Q = xi / (1 - xi);
  $("#ch-vallee-txt").innerHTML = `À ξ = ${fr(xi, 2)} : Q = [B]/[A] = ${fr(Q, 2)}, ln Q = ${fr(Math.log(Q), 2)}, donc ΔG = ΔG° + RT ln Q = ${fr(g0, 1)} + 2,48 × (${fr(Math.log(Q), 2)}) = <b>${fr(slope, 1)} kJ/mol</b>. ` + (Math.abs(xi - xeq) < .01 ? "On est au fond de la vallée : la réaction ne bouge plus (en réalité, elle continue dans les deux sens à la même vitesse)." : slope < 0 ? "La pente est négative : la réaction <b>avance</b> vers B jusqu'au fond de la vallée." : "La pente est positive : la réaction <b>recule</b>, des B redeviennent A.") + ` À l'équilibre, ${fr(xeq * 100)} % de B et ${fr((1 - xeq) * 100)} % de A, soit K = exp(−ΔG°/RT) = exp(${fr(-g0, 1)} / 2,48) = ${K > 100 || K < .01 ? K.toExponential(2).replace("e", "·10^") : fr(K, 2)}.`;
}

/* ===== simulateur : modes, température, réactions entre composés, recherche inverse, Ellingham ===== */
function setMode(m, silent) {
  PTmode = m; PTsel = [];
  document.querySelectorAll(".ch-mode").forEach(x => x.classList.toggle("on", x.dataset.m === m));
  const tab = !["cmp", "inv"].includes(m);
  $("#ch-pt-wrap").hidden = !tab; $("#ch-cmp-ui").hidden = m !== "cmp"; $("#ch-inv-ui").hidden = m !== "inv";
  if (tab) { drawPT(); if (silent) return; if (m === "paire") { clickPT("Na"); clickPT("Cl"); } else clickPT({ O: "Fe", eau: "Na", acide: "Zn", Cl: "Na", H: "O" }[m]); }
  else if (m === "cmp") renderCmp(); else renderInv();
}
function rerender() {
  if (PTmode === "cmp") return renderCmp();
  if (PTmode === "inv") return renderInv();
  if (PTmode === "paire" && PTsel.length === 2) { const A = PT[PTsel[0]], B = PT[PTsel[1]]; $("#ch-pt-res").innerHTML = fiche(A, B, compose(A, B)); }
  else if (PTmode !== "paire" && PTsel[0]) clickPT(PTsel[0]);
}
/* données thermodynamiques (ΔfH° kJ/mol, S° J/mol/K), ions en solution aqueuse */
const TD2 = { ...TD, "H⁺(aq)": [0, 0], "OH⁻(aq)": [-230.0, -10.8], "Na⁺(aq)": [-240.1, 59.0], "Cl⁻(aq)": [-167.2, 56.5], "CH₃COOH(aq)": [-485.8, 178.7], "CH₃COO⁻(aq)": [-486.0, 86.6], "NaHCO₃(s)": [-950.8, 101.7], "Na₂CO₃(s)": [-1130.7, 135.0], "Ca²⁺(aq)": [-542.8, -53.1], "CaCO₃(s)": [-1206.9, 92.9], "Cu²⁺(aq)": [64.8, -99.6], "Cu(s)": [0, 33.2], "Fe²⁺(aq)": [-89.1, -137.7], "Zn(s)": [0, 41.6], "Zn²⁺(aq)": [-153.9, -112.1], "Ag⁺(aq)": [105.6, 72.7], "Ag(s)": [0, 42.6], "AgCl(s)": [-127.0, 96.3], "Ba²⁺(aq)": [-537.6, 9.6], "SO₄²⁻(aq)": [-909.3, 20.1], "BaSO₄(s)": [-1473.2, 132.2], "Pb²⁺(aq)": [-1.7, 10.5], "I⁻(aq)": [-55.2, 111.3], "PbI₂(s)": [-175.5, 174.9], "ClO⁻(aq)": [-107.1, 42.0], "Cl₂(g)": [0, 223.1], "Mg(s)": [0, 32.7], "Mg²⁺(aq)": [-466.9, -138.1], "H₂O₂(aq)": [-191.2, 143.9], "C₄H₁₀(g)": [-125.6, 310.2], "NH₄NO₃(s)": [-365.6, 151.1], "NH₄⁺(aq)": [-132.5, 113.4], "NO₃⁻(aq)": [-205.0, 146.4], "Al(OH)₄⁻(aq)": [-1502.5, 102.9] };
const REA = { vinaigre: "Vinaigre (acide acétique)", bicar: "Bicarbonate de soude", calcaire: "Calcaire, tartre (carbonate de calcium)", hcl: "Acide chlorhydrique (détartrant WC, suc gastrique)", soude: "Soude (déboucheur)", javel: "Eau de Javel", ammoniac: "Ammoniaque (nettoyant ménager)", fer: "Fer (clou)", cuso4: "Sulfate de cuivre (solution bleue)", zinc: "Zinc", cuivre: "Cuivre (fil)", agno3: "Nitrate d'argent", sel: "Sel de cuisine (chlorure de sodium)", bacl2: "Chlorure de baryum", kI: "Iodure de potassium", pbno3: "Nitrate de plomb", chaux: "Chaux vive", eau: "Eau", alu: "Aluminium (poudre, papier)", rouille: "Rouille (oxyde de fer)", h2o2: "Eau oxygénée", mno2: "Dioxyde de manganèse (catalyseur)", mg: "Magnésium", o2: "Oxygène de l'air", methane: "Méthane (gaz naturel)", propane: "Propane", butane: "Butane (briquet)", octane: "Essence (octane)", ethanol: "Éthanol (alcool)", glucose: "Glucose (sucre)", chaleur: "Chaleur (four)", nh4no3: "Nitrate d'ammonium (engrais, poche de froid)" };
// [a, b, réactifs, produits, type, description, quotidien, danger, vitesse 0-3, texte vitesse]
const CMPR = [
  ["vinaigre", "bicar", [["CH₃COOH(aq)", 1], ["NaHCO₃(s)", 1]], [["CH₃COO⁻(aq)", 1], ["Na⁺(aq)", 1], ["H₂O(l)", 1], ["CO₂(g)", 1]], "Acide-base, dégagement gazeux", "L'acide acétique cède un proton à l'ion bicarbonate, qui devient acide carbonique, aussitôt décomposé en eau et CO₂ : d'où la mousse.", "Le « volcan » des enfants, le nettoyage des canalisations, la levure chimique (qui associe un acide sec et du bicarbonate).", "", 0, "<b>Instantanée</b> : un simple transfert de proton."],
  ["hcl", "calcaire", [["CaCO₃(s)", 1], ["H⁺(aq)", 2]], [["Ca²⁺(aq)", 1], ["H₂O(l)", 1], ["CO₂(g)", 1]], "Acide-base, dissolution", "L'acide attaque le carbonate : le calcaire se dissout en libérant du CO₂ (effervescence). C'est le test des géologues pour reconnaître un calcaire.", "Détartrants pour WC et bouilloires, nettoyage des façades, pluies acides qui rongent les statues.", "Acide corrosif : gants et lunettes.", 1, "<b>Rapide</b> : l'effervescence est immédiate, limitée par la surface du solide."],
  ["vinaigre", "calcaire", [["CaCO₃(s)", 1], ["CH₃COOH(aq)", 2]], [["Ca²⁺(aq)", 1], ["CH₃COO⁻(aq)", 2], ["H₂O(l)", 1], ["CO₂(g)", 1]], "Acide-base, dissolution", "Même réaction qu'avec l'acide chlorhydrique, mais l'acide acétique est un acide faible : la réaction est lente et peu poussée (ΔG° proche de zéro). Le dégagement de CO₂, qui s'échappe, la tire vers l'avant.", "Détartrer une bouilloire ou une pomme de douche au vinaigre blanc (laisser agir plusieurs heures).", "", 2, "<b>Lente</b> : quelques heures pour un dépôt épais ; chauffer le vinaigre accélère."],
  ["hcl", "soude", [["H⁺(aq)", 1], ["OH⁻(aq)", 1]], [["H₂O(l)", 1]], "Acide-base, neutralisation", "Les ions H⁺ et OH⁻ se combinent en eau ; les ions Na⁺ et Cl⁻ restent spectateurs (on obtient de l'eau salée). Toute neutralisation d'un acide fort par une base forte dégage 56 kJ par mole d'eau formée.", "Les pansements gastriques neutralisent l'acidité de l'estomac ; les stations d'épuration corrigent le pH des eaux industrielles.", "Les deux produits sont corrosifs ; le mélange s'échauffe fortement s'ils sont concentrés.", 0, "<b>Instantanée</b> : l'une des réactions les plus rapides connues (limitée par la diffusion des ions)."],
  ["fer", "cuso4", [["Fe(s)", 1], ["Cu²⁺(aq)", 1]], [["Fe²⁺(aq)", 1], ["Cu(s)", 1]], "Oxydoréduction, déplacement de métal", "Le fer, plus réducteur que le cuivre (potentiels −0,44 V contre +0,34 V), lui cède ses électrons : un dépôt rouge de cuivre recouvre le clou, et la solution passe du bleu au vert pâle.", "La cémentation, ancienne méthode pour récupérer le cuivre des eaux de mine ; une expérience classique de collège.", "", 1, "<b>Visible en quelques minutes</b>."],
  ["zinc", "cuso4", [["Zn(s)", 1], ["Cu²⁺(aq)", 1]], [["Zn²⁺(aq)", 1], ["Cu(s)", 1]], "Oxydoréduction, déplacement de métal", "Le zinc cède deux électrons au cuivre : la même réaction que dans la pile Daniell (1836), où on la sépare en deux compartiments pour récupérer le courant (1,10 V).", "Les piles ; la protection des coques de bateaux par des anodes de zinc.", "", 1, "<b>Rapide</b> : dépôt noir puis rouge de cuivre en quelques secondes ; la solution chauffe."],
  ["cuivre", "agno3", [["Cu(s)", 1], ["Ag⁺(aq)", 2]], [["Cu²⁺(aq)", 1], ["Ag(s)", 2]], "Oxydoréduction, déplacement de métal", "Le cuivre réduit les ions argent : de fines aiguilles d'argent brillant poussent sur le fil (« arbre de Diane ») et la solution bleuit.", "Récupération de l'argent des bains photographiques ; argenture.", "Le nitrate d'argent tache la peau en noir.", 1, "<b>Visible en quelques minutes</b>, spectaculaire en une heure."],
  ["mg", "hcl", [["Mg(s)", 1], ["H⁺(aq)", 2]], [["Mg²⁺(aq)", 1], ["H₂(g)", 1]], "Oxydoréduction, attaque d'un métal par un acide", "Le magnésium, très réducteur, réduit les ions H⁺ en dihydrogène : vive effervescence, forte chaleur.", "Production d'hydrogène au laboratoire ; corrosion des métaux par les acides.", "Hydrogène inflammable : pas de flamme à proximité.", 0, "<b>Très vive</b>."],
  ["zinc", "hcl", [["Zn(s)", 1], ["H⁺(aq)", 2]], [["Zn²⁺(aq)", 1], ["H₂(g)", 1]], "Oxydoréduction, attaque d'un métal par un acide", "Le zinc est attaqué par l'acide en dégageant de l'hydrogène ; c'est ainsi qu'on gonflait les premiers ballons à hydrogène (Charles, 1783, avec du fer).", "Décapage des métaux avant soudure.", "Hydrogène inflammable.", 1, "<b>Régulière</b> : bulles continues, plus rapide à chaud."],
  ["agno3", "sel", [["Ag⁺(aq)", 1], ["Cl⁻(aq)", 1]], [["AgCl(s)", 1]], "Précipitation", "Le chlorure d'argent est presque insoluble (produit de solubilité 1,8·10⁻¹⁰) : dès que les deux ions se rencontrent, un précipité blanc apparaît, qui noircit à la lumière.", "Le test du chlorure dans l'eau ; la photographie argentique (avec le bromure).", "", 0, "<b>Instantanée</b>."],
  ["bacl2", "cuso4", [["Ba²⁺(aq)", 1], ["SO₄²⁻(aq)", 1]], [["BaSO₄(s)", 1]], "Précipitation", "Le sulfate de baryum, presque insoluble, précipite en poudre blanche.", "Le « repas baryté » des radiographies digestives : insoluble, il n'est pas absorbé, et le baryum, lourd, arrête les rayons X.", "Les sels de baryum solubles sont toxiques (le sulfate, insoluble, ne l'est pas).", 0, "<b>Instantanée</b>."],
  ["pbno3", "kI", [["Pb²⁺(aq)", 1], ["I⁻(aq)", 2]], [["PbI₂(s)", 1]], "Précipitation", "L'iodure de plomb précipite en paillettes d'un jaune vif qui, dissoutes à chaud puis refroidies, retombent en « pluie d'or ».", "Expérience de démonstration classique ; ancien pigment jaune.", "Le plomb est toxique.", 0, "<b>Instantanée</b>."],
  ["javel", "hcl", [["ClO⁻(aq)", 1], ["Cl⁻(aq)", 1], ["H⁺(aq)", 2]], [["Cl₂(g)", 1], ["H₂O(l)", 1]], "Oxydoréduction (médiamutation) : DANGER", "En milieu acide, l'hypochlorite et le chlorure de l'eau de Javel se recombinent en dichlore, un gaz verdâtre très toxique (il a servi d'arme chimique en 1915).", "Accident domestique fréquent : mélanger de l'eau de Javel avec un détartrant WC acide.", "<b>Ne jamais mélanger eau de Javel et acide</b> (détartrant, vinaigre) : dégagement de chlore, irritation grave des poumons.", 0, "<b>Immédiate</b>."],
  ["javel", "ammoniac", null, null, "Oxydation de l'ammoniac : DANGER", "L'hypochlorite chlore l'ammoniac et forme des chloramines (NH₂Cl, NHCl₂, NCl₃), gaz irritants et toxiques ; ce sont elles qui donnent « l'odeur de piscine ».", "Mélange de produits ménagers ; urine et eau de Javel dans les toilettes.", "<b>Ne jamais mélanger eau de Javel et ammoniaque</b> : gaz toxiques.", 0, "<b>Rapide</b>."],
  ["chaux", "eau", [["CaO(s)", 1], ["H₂O(l)", 1]], [["Ca(OH)₂(s)", 1]], "Hydratation (acide-base)", "La chaux vive « s'éteint » avec l'eau en chaux éteinte, en dégageant beaucoup de chaleur : l'eau peut bouillir.", "Fabrication des mortiers à la chaux ; plats et boîtes de conserve auto-chauffants.", "Projection de chaux brûlante, très corrosive pour les yeux.", 0, "<b>Rapide</b>, avec un fort échauffement."],
  ["alu", "rouille", [["Fe₂O₃(s)", 1], ["Al(s)", 2]], [["Al₂O₃(s)", 1], ["Fe(s)", 2]], "Oxydoréduction : aluminothermie", "L'aluminium, plus avide d'oxygène que le fer (voir le diagramme d'Ellingham, 16.1), lui arrache son oxygène. La réaction atteint 2 500 °C : le fer sort fondu.", "Soudure des rails de chemin de fer sur place (thermite) ; certaines munitions incendiaires.", "Réaction extrêmement chaude, impossible à éteindre à l'eau.", 3, "<b>Bloquée à froid</b> : il faut un amorçage très chaud (ruban de magnésium), puis elle s'emballe."],
  ["h2o2", "mno2", [["H₂O₂(aq)", 2]], [["H₂O(l)", 2], ["O₂(g)", 1]], "Dismutation catalysée", "L'eau oxygénée se décompose en eau et oxygène ; le dioxyde de manganèse ne fait qu'accélérer la réaction (catalyseur), il n'est pas consommé.", "L'eau oxygénée qui mousse sur une plaie : l'enzyme catalase du sang joue le rôle du catalyseur.", "Concentrée, l'eau oxygénée peut projeter et brûler.", 1, "<b>Lente seule</b> (des mois en bouteille), <b>vive</b> avec le catalyseur."],
  ["methane", "o2", [["CH₄(g)", 1], ["O₂(g)", 2]], [["CO₂(g)", 1], ["H₂O(g)", 2]], "Combustion (oxydoréduction)", "Le carbone du méthane passe du degré −4 à +4 : 8 électrons cédés à l'oxygène. C'est la combustion qui dégage le plus d'énergie par kilogramme parmi les hydrocarbures (50 MJ/kg).", "Gazinière, chaudière, centrales à gaz.", "Mélange explosif entre 5 et 15 % de méthane dans l'air (coups de grisou).", 2, "<b>Bloquée à froid</b> : une étincelle ou une flamme est nécessaire, puis la chaleur entretient la combustion."],
  ["propane", "o2", [["C₃H₈(g)", 1], ["O₂(g)", 5]], [["CO₂(g)", 3], ["H₂O(g)", 4]], "Combustion (oxydoréduction)", "Combustion complète du propane.", "Bouteilles de gaz, barbecues, camping-cars.", "Plus lourd que l'air, il s'accumule dans les caves en cas de fuite.", 2, "<b>Bloquée à froid</b>, puis auto-entretenue."],
  ["butane", "o2", [["C₄H₁₀(g)", 1], ["O₂(g)", 6.5]], [["CO₂(g)", 4], ["H₂O(g)", 5]], "Combustion (oxydoréduction)", "Combustion complète du butane.", "Briquets, réchauds de camping.", "", 2, "<b>Bloquée à froid</b>, puis auto-entretenue."],
  ["octane", "o2", [["C₈H₁₈(l)", 1], ["O₂(g)", 12.5]], [["CO₂(g)", 8], ["H₂O(g)", 9]], "Combustion (oxydoréduction)", "La combustion de l'essence dans un moteur : un litre (0,75 kg) produit 2,3 kg de CO₂ et libère environ 9 kWh, dont un tiers seulement devient du mouvement.", "Moteurs à essence.", "Vapeurs très inflammables.", 2, "<b>Bloquée à froid</b> : la bougie l'allume ; trop comprimée, elle s'enflamme seule (cliquetis)."],
  ["ethanol", "o2", [["C₂H₅OH(l)", 1], ["O₂(g)", 3]], [["CO₂(g)", 2], ["H₂O(g)", 3]], "Combustion (oxydoréduction)", "L'éthanol est déjà partiellement oxydé (il contient un oxygène) : il libère moins d'énergie que l'essence par kilogramme (27 contre 44 MJ/kg).", "Superéthanol E85, réchauds à alcool, flambage en cuisine.", "", 2, "<b>Bloquée à froid</b>, puis auto-entretenue."],
  ["glucose", "o2", [["C₆H₁₂O₆(s)", 1], ["O₂(g)", 6]], [["CO₂(g)", 6], ["H₂O(l)", 6]], "Oxydoréduction : la respiration", "Le bilan de la respiration de nos cellules, la même réaction qu'une combustion mais découpée en une trentaine d'étapes catalysées par des enzymes, à 37 °C, pour récupérer l'énergie sous forme d'ATP plutôt que de chaleur.", "Toute la vie animale ; c'est l'inverse de la photosynthèse.", "", 3, "<b>Bloquée sans enzymes</b> : le sucre ne brûle pas seul à l'air ; nos enzymes la rendent rapide à 37 °C."],
  ["bicar", "chaleur", [["NaHCO₃(s)", 2]], [["Na₂CO₃(s)", 1], ["H₂O(g)", 1], ["CO₂(g)", 1]], "Décomposition thermique", "Chauffé, le bicarbonate se décompose en carbonate, vapeur d'eau et CO₂. Endothermique, la réaction n'est favorable qu'au-dessus d'une certaine température : <b>faites varier le curseur de température</b>.", "Le gâteau qui lève dans le four ; les extincteurs à poudre.", "", 2, "<b>Rapide à partir de 100 à 200 °C</b>."],
  ["calcaire", "chaleur", [["CaCO₃(s)", 1]], [["CaO(s)", 1], ["CO₂(g)", 1]], "Décomposition thermique : la calcination", "Le calcaire chauffé perd son CO₂ et devient chaux vive. Réaction endothermique et créatrice de gaz : elle ne devient favorable qu'au-dessus de 850 °C environ (faites varier le curseur).", "Les fours à chaux et les cimenteries : le CO₂ de cette réaction représente les deux tiers des émissions du ciment (chapitre 14).", "", 2, "<b>Lente</b> en dessous de 800 °C, rapide vers 900-1 000 °C."],
  ["nh4no3", "eau", [["NH₄NO₃(s)", 1]], [["NH₄⁺(aq)", 1], ["NO₃⁻(aq)", 1]], "Dissolution endothermique", "Le nitrate d'ammonium se dissout en absorbant de la chaleur : la solution se refroidit fortement. La réaction a lieu malgré ΔH &gt; 0 parce que la dispersion des ions augmente beaucoup l'entropie : c'est l'entropie qui « paie ».", "Les poches de froid instantané des trousses de secours.", "Le nitrate d'ammonium, engrais, peut détoner en masse (Beyrouth, 2020).", 0, "<b>Rapide</b> : quelques secondes."],
  ["soude", "alu", [["Al(s)", 2], ["OH⁻(aq)", 2], ["H₂O(l)", 6]], [["Al(OH)₄⁻(aq)", 2], ["H₂(g)", 3]], "Oxydoréduction en milieu basique", "La soude dissout la couche protectrice d'alumine, puis attaque l'aluminium en dégageant de l'hydrogène et beaucoup de chaleur. Certains déboucheurs en granulés contiennent de l'aluminium pour cet effet de chaleur et de bouillonnement.", "Déboucheurs de canalisations ; il ne faut pas laver les casseroles en aluminium avec des produits très basiques.", "Hydrogène inflammable, projections de soude bouillante.", 1, "<b>Lente au début</b> (le temps de dissoudre l'alumine), puis vive."]
];
const keyRx = (a, b) => [a, b].sort().join("|");
let CMPsel = 0;
function initCmp() {
  const A = $("#ch-cmpA"), B = $("#ch-cmpB"), R0 = $("#ch-cmpR"); if (!A) return;
  const used = [...new Set(CMPR.flatMap(r => [r[0], r[1]]))].sort((x, y) => REA[x].localeCompare(REA[y], "fr"));
  A.innerHTML = used.map(k => `<option value="${k}">${REA[k]}</option>`).join("");
  const fillB = () => { const a = A.value, ok = CMPR.filter(r => r[0] === a || r[1] === a).map(r => r[0] === a ? r[1] : r[0]); B.innerHTML = ok.map(k => `<option value="${k}">${REA[k]}</option>`).join(""); };
  R0.innerHTML = CMPR.map((r, i) => `<option value="${i}">${REA[r[0]]} + ${REA[r[1]]} : ${r[4].toLowerCase()}</option>`).join("");
  A.value = "vinaigre"; fillB(); B.value = "bicar";
  const pick = () => { const k = keyRx(A.value, B.value); CMPsel = CMPR.findIndex(r => keyRx(r[0], r[1]) === k); R0.value = CMPsel; renderCmp(); };
  A.addEventListener("change", () => { fillB(); pick(); }); B.addEventListener("change", pick);
  R0.addEventListener("change", () => { CMPsel = +R0.value; const r = CMPR[CMPsel]; A.value = r[0]; fillB(); B.value = r[1]; renderCmp(); });
}
const eqTxt = (L) => L.map(([sp, n]) => `${n === 1 ? "" : String(n).replace(".", ",") + " "}${sp}`).join(" + ");
function ficheCmp(r) {
  const [a, b, re, pr, type, desc, quot, danger, bar, vit] = r;
  let o = `<p style="font-size:1.05rem"><b>${REA[a]} + ${REA[b]}</b></p><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px"><span style="background:${/DANGER/.test(type) ? "#fee2e2;color:#991b1b" : "#ede9fe;color:#5b21b6"};border-radius:999px;padding:2px 10px;font-weight:700">${type}</span></div>`;
  if (danger) o += `<div style="border-left:5px solid #dc2626;background:#fef2f2;padding:6px 10px;border-radius:6px;margin:6px 0">⚠ ${danger}</div>`;
  if (!re) return o + `<p>${desc}</p><div class="fi-grid">${CARD("Au quotidien", "#0ea5e9", quot)}${CARD("Vitesse", "#7c3aed", vit)}</div>`;
  o += `<p class="fi-eq">${eqTxt(re)} → ${eqTxt(pr)}</p><p class="muted" style="margin:0 0 6px">${desc}${re.some(x => /aq/.test(x[0])) ? " Les ions spectateurs (qui ne changent pas) sont omis." : ""}</p>`;
  const sum = (L, k) => L.reduce((s, [sp, n]) => s + n * TD2[sp][k], 0);
  const miss = [...re, ...pr].filter(([sp]) => !TD2[sp]);
  if (miss.length) return o + `<div class="fi-grid">${CARD("Au quotidien", "#0ea5e9", quot)}</div>`;
  const dH = sum(pr, 0) - sum(re, 0), dS = sum(pr, 1) - sum(re, 1), T = PTT + 273.15, dG = dH - T * dS / 1000, lk = -dG * 1000 / (R * T * Math.LN10);
  const Tinv = dS !== 0 ? dH * 1000 / dS - 273.15 : null;
  let en = `<p style="margin:0 0 6px">ΔH ≈ <b>${fr(dH, 1)} kJ</b> : ${dH < 0 ? "exothermique, ça chauffe" : "endothermique, ça refroidit ou il faut chauffer"}.</p><p style="margin:0 0 6px">ΔS ≈ <b>${dS > 0 ? "+" : ""}${fr(dS)} J/K</b> : ${dS > 0 ? "le désordre augmente, souvent parce qu'un gaz se forme" : "le désordre diminue"}.</p><p style="margin:0 0 6px">À ${fr(PTT)} °C : ΔG = ΔH − TΔS ≈ <b>${fr(dG, 1)} kJ</b>.</p>`;
  if (dH > 0 && dG < 0) en += `<p style="margin:0 0 6px"><b>Poussée par l'entropie</b> : elle absorbe de la chaleur, mais la hausse du désordre (TΔS = ${fr(T * dS / 1000, 1)} kJ) l'emporte.</p>`;
  if (Tinv != null && Tinv > -273 && Tinv < 3000 && Math.sign(dH) === Math.sign(dS)) en += `<p style="margin:0"><b>Température de basculement</b> : ≈ ${fr(Math.round(Tinv / 5) * 5)} °C. ${dH > 0 ? "Au-dessus, la réaction devient favorable." : "Au-dessus, elle s'inverse."}</p>`;
  o += `<div class="fi-grid">${CARD("Énergie", "#ea580c", en)}${CARD("Au quotidien", "#0ea5e9", `<p style="margin:0">${quot}</p>`)}</div>`;
  const stab = dG < 0 ? `ΔG ≈ ${fr(dG, 1)} kJ &lt; 0 à ${fr(PTT)} °C : les produits sont plus stables que les réactifs ; la réaction est possible.` : `ΔG ≈ +${fr(dG, 1)} kJ &gt; 0 à ${fr(PTT)} °C : les réactifs sont plus stables ; la réaction ne se fait pas dans ces conditions${dH > 0 && dS > 0 ? " (chauffez : voir le curseur)" : ""}.`;
  const equi = lk > 6 ? `K ≈ ${supE(lk)} : réaction <b>totale</b>.` : lk < -6 ? `K ≈ ${supE(lk)} : presque rien ne réagit.` : `K ≈ ${fr(10 ** lk, Math.abs(lk) < 2 ? 2 : 0)} : équilibre partagé ; ${pr.some(x => /\(g\)/.test(x[0])) ? "le gaz qui s'échappe tire la réaction vers l'avant." : "la réaction reste partielle."}`;
  o += cartes(stab, equi, vit, bar, dH, eqTxt(pr).replace(/\([a-z]+\)/g, ""), dG, "ΔG", lk);
  return o + `<p class="muted" style="font-size:.76rem;margin:4px 0 0">ΔH et ΔS standard supposés constants avec la température ; concentrations de 1 mol/L et pressions de 1 bar.</p>`;
}
function renderCmp() { if (CMPsel < 0) { $("#ch-pt-res").innerHTML = "<p>Pas de réaction répertoriée entre ces deux produits.</p>"; return; } $("#ch-pt-res").innerHTML = ficheCmp(CMPR[CMPsel]); }

/* recherche inverse : comment fabriquer un produit */
const INDUS = {
  "NH₃": ["Procédé Haber-Bosch (1913)", "N₂ + 3 H₂ ⇌ 2 NH₃", "450 °C, 200 bars, catalyseur au fer ; l'hydrogène vient du gaz naturel (chapitre 8)."],
  "Fe": ["Haut fourneau", "Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂", "Le coke (carbone) brûle en CO, qui réduit le minerai vers 700 à 1 500 °C (diagramme d'Ellingham, 16.1). Alternative bas carbone : réduction par l'hydrogène (Fe₂O₃ + 3 H₂ → 2 Fe + 3 H₂O)."],
  "Al": ["Électrolyse Hall-Héroult (1886)", "2 Al₂O₃ → 4 Al + 3 O₂ (anodes en carbone : → CO₂)", "L'alumine est dissoute dans de la cryolithe fondue à 960 °C ; 13 à 15 kWh par kg. Le carbone ne peut pas réduire l'alumine (16.1)."],
  "CaO": ["Four à chaux", "CaCO₃ → CaO + CO₂", "Vers 900 °C (voir le mode « Entre composés », calcaire + chaleur)."],
  "H₂": ["Vaporeformage du méthane ou électrolyse de l'eau", "CH₄ + H₂O → CO + 3 H₂ ; 2 H₂O → 2 H₂ + O₂", "Le vaporeformage (800-900 °C, catalyseur au nickel) fournit l'essentiel de l'hydrogène mondial et émet du CO₂ ; l'électrolyse demande 50 à 55 kWh par kg."],
  "Cl₂": ["Électrolyse chlore-alcali", "2 NaCl + 2 H₂O → Cl₂ + H₂ + 2 NaOH", "Électrolyse de la saumure ; produit à la fois le chlore, la soude et l'hydrogène."],
  "NaOH": ["Électrolyse chlore-alcali", "2 NaCl + 2 H₂O → Cl₂ + H₂ + 2 NaOH", "La soude est le coproduit du chlore."],
  "H₂SO₄": ["Procédé de contact", "S + O₂ → SO₂ ; 2 SO₂ + O₂ ⇌ 2 SO₃ ; SO₃ + H₂O → H₂SO₄", "Catalyseur à l'oxyde de vanadium vers 450 °C ; le produit chimique le plus fabriqué au monde (≈ 250 millions de tonnes par an)."],
  "HNO₃": ["Procédé Ostwald", "4 NH₃ + 5 O₂ → 4 NO + 6 H₂O ; 2 NO + O₂ → 2 NO₂ ; 3 NO₂ + H₂O → 2 HNO₃ + NO", "Oxydation de l'ammoniac sur toile de platine à 900 °C : engrais (nitrate d'ammonium), explosifs."],
  "Cu": ["Grillage des sulfures puis électroraffinage", "Cu₂S + O₂ → 2 Cu + SO₂", "Le soufre part en SO₂, récupéré en acide sulfurique ; le cuivre est purifié à 99,99 % par électrolyse. Voir aussi la cémentation (mode « Entre composés »)."],
  "Si": ["Four à arc électrique", "SiO₂ + 2 C → Si + 2 CO", "Vers 2 000 °C ; silicium métallurgique à 98 %, purifié ensuite (via SiCl₄ ou SiHCl₃) pour les puces et les panneaux solaires."],
  "Ti": ["Procédé Kroll (1940)", "TiO₂ + 2 Cl₂ + 2 C → TiCl₄ + 2 CO ; TiCl₄ + 2 Mg → Ti + 2 MgCl₂", "Le titane, trop avide d'oxygène pour être réduit au carbone, passe par le chlorure puis est réduit par le magnésium : d'où son prix."],
  "CO₂": ["Toute combustion, la respiration, la calcination", "C + O₂ → CO₂", "Pour le CO₂ industriel (boissons, serres), on récupère surtout celui des usines d'ammoniac et de fermentation."],
  "C₂H₅OH": ["Fermentation alcoolique", "C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂", "Des levures, sans oxygène, transforment le sucre (vin, bière, bioéthanol) ; voie industrielle : hydratation de l'éthylène."],
  "NaCl": ["Évaporation ou extraction minière", "pas de réaction chimique", "Marais salants (évaporation de l'eau de mer), mines de sel gemme, ou saumure obtenue en dissolvant le sel souterrain."],
  "O₂": ["Distillation de l'air liquide", "pas de réaction chimique", "L'air est liquéfié vers −190 °C, puis l'azote (−196 °C) et l'oxygène (−183 °C) sont séparés par distillation (procédé Linde)."],
  "H₂O": ["Combustion de l'hydrogène, neutralisation, toute combustion d'un composé hydrogéné", "2 H₂ + O₂ → 2 H₂O", "Ou, plus simplement, le cycle de l'eau."],
  "Na₂CO₃": ["Procédé Solvay (1861)", "2 NaCl + CaCO₃ → Na₂CO₃ + CaCl₂ (bilan, via l'ammoniac)", "Le carbonate de sodium sert à fabriquer le verre et les lessives ; on l'extrait aussi de gisements naturels (trona, aux États-Unis)."]
};
let INVidx = null;
function invIndex() {
  if (INVidx) return INVidx;
  const idx = {};
  const add = (f, route) => { const k = f.replace(/\((s|l|g|aq)\)/g, ""); (idx[k] = idx[k] || []).push(route); };
  if (PT) { const E = Object.values(PT).filter(e => e.en != null); for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) { const c = compose(E[i], E[j]); if (c.f && c.f !== "?" && c.known && !["rien", "alliage", "meme", "inconnu"].includes(c.t)) add(c.f, { t: "el", a: E[i].s, b: E[j].s }); } }
  CMPR.forEach((r, k) => { if (r[3]) r[3].forEach(([sp]) => { if (!/[⁺⁻]/.test(sp)) add(sp, { t: "cmp", k }); }); });
  Object.keys(INDUS).forEach(f => add(f, { t: "ind", f }));
  return INVidx = idx;
}
function initInv() {
  const S = $("#ch-invP"); if (!S) return;
  S.addEventListener("change", renderInv);
}
function renderInv() {
  const S = $("#ch-invP"), idx = invIndex();
  if (!S.options.length) { const keys = Object.keys(idx).sort((a, b) => (nomProd(a)).localeCompare(nomProd(b), "fr")); S.innerHTML = keys.map(k => `<option value="${k}">${nomProd(k)} (${k})</option>`).join(""); S.value = idx["NH₃"] ? "NH₃" : keys[0]; }
  const f = S.value, R0 = idx[f] || [];
  let o = `<p style="font-size:1.05rem"><b>Comment obtenir ${nomProd(f)} (${f}) ?</b> ${R0.length} voie${R0.length > 1 ? "s" : ""} dans l'outil.</p>`;
  const ind = R0.filter(r => r.t === "ind"), el = R0.filter(r => r.t === "el"), cm = R0.filter(r => r.t === "cmp");
  if (ind.length) { const [n, eq, d] = INDUS[f]; o += `<div style="border-left:5px solid #7c3aed;background:var(--surface);padding:8px 10px;border-radius:6px;margin:6px 0"><b>Dans l'industrie : ${n}</b><br><span style="font-weight:700">${eq}</span><br><span class="muted">${d}</span></div>`; }
  if (el.length) o += `<p style="margin:8px 0 4px"><b>Par synthèse directe à partir des éléments</b> :</p>` + el.map(r => `<button type="button" class="ch-inv-go" data-t="el" data-a="${r.a}" data-b="${r.b}" style="margin:2px">${PT[r.a].n} + ${PT[r.b].n} →</button>`).join("");
  if (cm.length) o += `<p style="margin:8px 0 4px"><b>À partir de produits courants</b> :</p>` + cm.map(r => `<button type="button" class="ch-inv-go" data-t="cmp" data-k="${r.k}" style="margin:2px">${REA[CMPR[r.k][0]]} + ${REA[CMPR[r.k][1]]} →</button>`).join("");
  o += `<p class="muted" style="font-size:.8rem;margin:8px 0 0">Cliquez une voie pour ouvrir sa fiche complète (énergie, équilibre, vitesse).</p>`;
  $("#ch-pt-res").innerHTML = o;
  document.querySelectorAll(".ch-inv-go").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.t === "el") { setMode("paire", true); PTsel = []; clickPT(b.dataset.a); clickPT(b.dataset.b); }
    else { setMode("cmp", true); CMPsel = +b.dataset.k; const r = CMPR[CMPsel]; $("#ch-cmpA").value = r[0]; $("#ch-cmpA").dispatchEvent(new Event("change")); $("#ch-cmpB").value = r[1]; $("#ch-cmpR").value = CMPsel; renderCmp(); }
    $("#ch-pt-res").scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}
const NOMS = { "NH₃": "l'ammoniac", "Fe": "le fer", "Al": "l'aluminium", "CaO": "la chaux vive", "H₂": "l'hydrogène", "Cl₂": "le chlore", "NaOH": "la soude", "H₂SO₄": "l'acide sulfurique", "HNO₃": "l'acide nitrique", "Cu": "le cuivre", "Si": "le silicium", "Ti": "le titane", "CO₂": "le dioxyde de carbone", "C₂H₅OH": "l'éthanol", "NaCl": "le sel", "O₂": "l'oxygène", "H₂O": "l'eau", "Na₂CO₃": "le carbonate de sodium", "Ag": "l'argent", "AgCl": "le chlorure d'argent", "BaSO₄": "le sulfate de baryum", "PbI₂": "l'iodure de plomb", "Ca(OH)₂": "la chaux éteinte", "Al₂O₃": "l'alumine" };
function nomProd(f) { if (NOMS[f]) return NOMS[f]; const k = KNOWN[f]; return k ? k[0].split(/[,:(]/)[0].trim() : f; }

/* diagramme d'Ellingham : ΔG°(T) = ΔH − T ΔS, par mole d'O₂ */
const ELL = [["Ag₂O (argent)", "4 Ag + O₂ → 2 Ag₂O", -62, -133, "#94a3b8"], ["HgO (mercure)", "2 Hg + O₂ → 2 HgO", -182, -216, "#64748b"], ["Cu₂O (cuivre)", "4 Cu + O₂ → 2 Cu₂O", -338, -150, "#b45309"], ["PbO (plomb)", "2 Pb + O₂ → 2 PbO", -438, -198, "#57534e"], ["NiO (nickel)", "2 Ni + O₂ → 2 NiO", -480, -188, "#65a30d"], ["FeO (fer)", "2 Fe + O₂ → 2 FeO", -528, -130, "#dc2626"], ["ZnO (zinc)", "2 Zn + O₂ → 2 ZnO", -701, -201, "#0891b2"], ["Cr₂O₃ (chrome)", "4/3 Cr + O₂ → 2/3 Cr₂O₃", -760, -170, "#16a34a"], ["MnO (manganèse)", "2 Mn + O₂ → 2 MnO", -770, -150, "#a855f7"], ["SiO₂ (silicium)", "Si + O₂ → SiO₂", -911, -182, "#f472b6"], ["TiO₂ (titane)", "Ti + O₂ → TiO₂", -944, -185, "#0ea5e9"], ["Al₂O₃ (aluminium)", "4/3 Al + O₂ → 2/3 Al₂O₃", -1117, -209, "#2563eb"], ["MgO (magnésium)", "2 Mg + O₂ → 2 MgO", -1202, -216, "#7c3aed"], ["CaO (calcium)", "2 Ca + O₂ → 2 CaO", -1270, -210, "#1e3a8a"]];
const ELLR = [["C → CO", "2 C + O₂ → 2 CO", -221, 179, "currentColor"], ["C → CO₂", "C + O₂ → CO₂", -394, 3, "#475569"], ["H₂ → H₂O", "2 H₂ + O₂ → 2 H₂O", -484, -89, "#06b6d4"]];
function ellingham() {
  const el = $("#ch-ell-ch"); if (!el) return;
  const S = $("#ch-ell-m"); if (!S.options.length) { S.innerHTML = ELL.map((e, i) => `<option value="${i}">${e[0]}</option>`).join(""); S.value = 5; S.addEventListener("change", ellingham); }
  const sel = +S.value, g = (e, Tc) => e[2] - (Tc + 273.15) * e[3] / 1000;
  const W = 900, H = 460, m = { l: 60, r: 160, t: 24, b: 34 }, x = d3.scaleLinear([0, 2000], [m.l, W - m.r]), y = d3.scaleLinear([-1300, 100], [H - m.b, m.t]);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="font-size:10.5px">`;
  [-1200, -1000, -800, -600, -400, -200, 0].forEach(v => s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? "#94a3b8" : "#eef2f7"}"/><text x="${m.l - 5}" y="${y(v) + 3}" text-anchor="end" style="fill:#64748b">${v}</text>`);
  [0, 500, 1000, 1500, 2000].forEach(v => s += `<line x1="${x(v)}" x2="${x(v)}" y1="${m.t}" y2="${H - m.b}" stroke="#eef2f7"/><text x="${x(v)}" y="${H - 16}" text-anchor="middle" style="fill:#64748b">${v} °C</text>`);
  s += `<text x="${m.l + 4}" y="${m.t - 8}" style="fill:#64748b">↑ ΔG° (kJ par mole d'O₂) : plus bas = oxyde plus stable</text><text x="${(m.l + W - m.r) / 2}" y="${H - 2}" text-anchor="middle" style="fill:#64748b">température →</text>`;
  s += `<rect x="${m.l}" y="${y(100)}" width="${W - m.l - m.r}" height="${y(0) - y(100)}" fill="#fef3c7" opacity=".7"/><text x="${x(1000)}" y="${y(40)}" text-anchor="middle" style="fill:#92400e">ΔG &gt; 0 : l'oxyde se décompose seul</text>`;
  const line = (e, hl, dash) => { const a = [0, g(e, 0)], b = [2000, g(e, 2000)]; const cy = v => y(Math.max(-1300, Math.min(100, v))); return `<line x1="${x(a[0])}" y1="${cy(a[1])}" x2="${x(b[0])}" y2="${cy(b[1])}" stroke="${e[4]}" stroke-width="${hl ? 3.5 : 1.4}" ${dash ? 'stroke-dasharray="7 4"' : ""} opacity="${hl ? 1 : .75}"/>`; };
  const lab = []; [...ELL.map((e, i) => [e, i === sel, false]), ...ELLR.map(e => [e, true, true])].forEach(([e, hl, d]) => { s += line(e, hl, d); lab.push([Math.max(-1290, Math.min(90, g(e, 2000))), e[0], e[4], hl]); });
  lab.sort((p, q) => q[0] - p[0]); const ys = lab.map(l => y(l[0]));
  for (let it = 0; it < 200; it++) for (let k = 1; k < ys.length; k++) { const d = ys[k] - ys[k - 1]; if (d < 12) { const sh = (12 - d) / 2; ys[k - 1] -= sh; ys[k] += sh; } }
  lab.forEach((l, k) => s += `<line x1="${W - m.r}" y1="${y(l[0])}" x2="${W - m.r + 6}" y2="${ys[k]}" stroke="${l[2]}" stroke-width=".8"/><text x="${W - m.r + 8}" y="${ys[k] + 3.5}" style="fill:${l[2]}" font-weight="${l[3] ? 700 : 400}">${l[1]}</text>`);
  const T0 = Math.max(0, Math.min(2000, PTT)); s += `<line x1="${x(T0)}" x2="${x(T0)}" y1="${m.t}" y2="${H - m.b}" stroke="#dc2626" stroke-dasharray="4 3"/><text x="${x(T0) + 4}" y="${H - m.b - 6}" style="fill:#dc2626" font-weight="700">${fr(PTT)} °C</text>`;
  const M = ELL[sel], C = ELLR[0], Tx = (M[2] - C[2]) / ((M[3] - C[3]) / 1000) - 273.15;
  if (Tx > 0 && Tx < 2000) s += `<circle cx="${x(Tx)}" cy="${y(g(M, Tx))}" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
  el.innerHTML = s + "</svg>";
  const Tdec = M[2] * 1000 / M[3] - 273.15, red = [...ELL.filter((e, i) => i !== sel), ...ELLR].filter(e => g(e, PTT) < g(M, PTT)).map(e => ({ "C → CO": "le carbone (qui devient CO)", "C → CO₂": "le carbone (qui devient CO₂)", "H₂ → H₂O": "l'hydrogène" })[e[0]] || e[0].match(/\((.+)\)/)[1]);
  let t = `<p style="margin:0 0 4px"><b>${M[1]}</b> : ΔG° ≈ ${fr(g(M, PTT))} kJ/mol O₂ à ${fr(PTT)} °C.</p><ul>`;
  t += `<li><b>Réduction par le carbone</b> (coke, charbon) : ${Tx < 0 ? "possible à toute température : la droite du carbone est déjà en dessous. Le métal s'obtient facilement depuis l'Antiquité." : Tx < 2000 ? `possible au-dessus d'environ <b>${fr(Math.round(Tx / 10) * 10)} °C</b> (cercle noir), là où la droite C → CO passe en dessous. ${Tx < 1600 ? "C'est accessible dans un four : c'est ainsi qu'on produit ce métal." : "C'est très chaud : on préfère d'autres voies."}` : "impossible en pratique (croisement au-delà de 2 000 °C) : on passe par l'<b>électrolyse</b> ou par un réducteur plus puissant."}</li>`;
  t += `<li><b>À ${fr(PTT)} °C, peuvent arracher l'oxygène à cet oxyde</b> (droites plus basses) : ${red.length ? red.join(", ") : "aucun élément du graphique"}.</li>`;
  if (Tdec > 0 && Tdec < 3000) t += `<li><b>Décomposition spontanée</b> : l'oxyde se décompose seul en métal et oxygène au-dessus d'environ ${fr(Math.round(Tdec / 10) * 10)} °C (ΔG° &gt; 0).</li>`;
  el.nextElementSibling.innerHTML = t + "</ul>";
}

function init() {
  if (!window.TH || !window.d3) { setTimeout(init, 100); return; }
  if (!$("#chimie")) return;
  const run = f => { try { f(); } catch (e) { console.error(f.name || "chimie", e); } };
  [ionique, liaisons, ebullition, bilanCH4, densite, gibbs, haber, cinetique, phEchelle, dosage, redox, batteries, distillation, production].forEach(run);
  run(() => phases("eau"));
  $("#ch-rx").innerHTML = RX.map((r, i) => `<option value="${i}">${r[0]}</option>`).join("");
  run(reaction); run(quadrants); run(evScale); run(photon); run(flammes); run(morse); $("#ch-lambda").addEventListener("input", photon);
  $("#ch-mol").innerHTML = MOL.map((m, i) => `<option value="${i}">${m[0]}</option>`).join(""); $("#ch-metal").innerHTML = MET.map((m, i) => `<option value="${i}">${m[0]}</option>`).join("");
  [mole, vsepr, maille, avancement, pharma, pourbaix, alcanes].forEach(run);
  run(kcontrol); ["ch-kt2", "ch-kdur"].forEach(i => $("#" + i).addEventListener("input", kcontrol));
  tableauReactions().catch(e => console.error("tableauReactions", e));
  ["ch-m", "ch-mol"].forEach(i => $("#" + i).addEventListener("input", mole)); $("#ch-metal").addEventListener("input", maille);
  ["ch-n1", "ch-n2", "ch-x"].forEach(i => $("#" + i).addEventListener("input", avancement)); ["ch-t12", "ch-tau"].forEach(i => $("#" + i).addEventListener("input", pharma));
  ["ch-rx", "ch-rxT"].forEach(i => $("#" + i).addEventListener("input", reaction));
  document.querySelectorAll(".ch-ph").forEach(b => b.addEventListener("click", () => { document.querySelectorAll(".ch-ph").forEach(x => x.classList.toggle("on", x === b)); phases(b.dataset.p); }));
  ["ch-hT", "ch-hP"].forEach(i => $("#" + i).addEventListener("input", haber));
  ["ch-ea", "ch-kT", "ch-cat"].forEach(i => $("#" + i).addEventListener("input", cinetique));
  $("#ch-acide").addEventListener("change", dosage);
  run(ellingham); run(vallee); ["ch-dg0", "ch-xi"].forEach(i => $("#" + i)?.addEventListener("input", () => run(vallee)));
  run(courantes); run(echappement); run(escPlanetes); ["ch-esc-p", "ch-esc-t"].forEach(i => $("#" + i)?.addEventListener("input", () => { if (i === "ch-esc-p") $("#ch-esc-t").value = ASTRES[$("#ch-esc-p").value][2]; run(echappement); }));
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
