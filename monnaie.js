/* La monnaie et la dette obligent-elles à croître ? Crédit et monnaie depuis 1900, croissance contre taux, deux simulateurs */
(() => {
"use strict";
let M = null;
const $ = s => document.querySelector(s);
const f1 = v => v == null ? "–" : v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f2 = v => v.toLocaleString("fr-FR", { maximumFractionDigits: 2 });
const n0 = v => Math.round(v).toLocaleString("fr-FR");
const sg = v => (v > 0 ? "+" : v < 0 ? "−" : "") + f2(Math.abs(v));

async function init() {
  if (!window.TH || !window.d3) { setTimeout(init, 100); return; }
  if (!$("#mo-credit")) return;   // article non publié dans cette version du site
  try { M = await fetch("data/monnaie.json", { cache: "no-cache" }).then(r => r.json()); } catch (e) { return; }
  try { M.longue = (await fetch("data/histoire.json", { cache: "no-cache" }).then(r => r.json())).longue; } catch (e) { M.longue = null; }
  ["mo-i", "mo-b"].forEach(id => $("#" + id).addEventListener("input", mini));
  if ($("#mo-st-prev")) { $("#mo-st-prev").onclick = () => { stI = Math.max(0, stI - 1); stepper(); }; $("#mo-st-next").onclick = () => { stI = Math.min(ST.length - 1, stI + 1); stepper(); }; }
  ["mo-c1", "mo-c2", "mo-c3", "mo-c4", "mo-cm", "mo-cd"].forEach(id => $("#" + id) && $("#" + id).addEventListener("input", credit));
  ["mo-fe", "mo-fx", "mo-fp", "mo-fr", "mo-fs", "mo-fk"].forEach(id => $("#" + id) && $("#" + id).addEventListener("input", futur));
  ["mo-sg", "mo-ss", "mo-sr"].forEach(id => $("#" + id) && $("#" + id).addEventListener("input", stag));
  ["mo-k", "mo-pond"].forEach(id => $("#" + id) && $("#" + id).addEventListener("input", bale));
  ["mo-rf", "mo-erp", "mo-beta", "mo-obt"].forEach(id => $("#" + id) && $("#" + id).addEventListener("input", capm));
  ["mo-d", "mo-r", "mo-g", "mo-p", "mo-s"].forEach(id => $("#" + id).addEventListener("input", snow));
  presets();
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  draw();
}

/* économie miniature : stock de prêts constant (100), dépôts = monnaie en circulation ; les intérêts vont à la banque, qui en redépense une part */
function mini() {
  const { lineChart, legend } = window.TH;
  const i = +$("#mo-i").value / 100, b = +$("#mo-b").value / 100;
  $("#mo-i-v").textContent = f1(i * 100) + " %"; $("#mo-b-v").textContent = Math.round(b * 100) + " %";
  const D = 100, rows = []; let m = 100, h = 0, crise = null;
  for (let t = 0; t <= 40; t++) {
    rows.push({ annee: t, m: Math.max(0, m), h, paye: t ? Math.round(t * i * D) : 0 });
    const int = i * D;
    if (m < int && crise == null) crise = t;
    m -= int * (1 - b); h += int * (1 - b);
  }
  lineChart($("#mo-mini"), rows, [{ k: "m", l: "Argent qui circule sur l'île", c: "#2563eb" }, { k: "h", l: "Argent gardé par la banque, non redépensé", c: "#dc2626" },
    { k: "paye", l: "Intérêts payés depuis le début (cumul)", c: "#16a34a", dash: "4 3" }], { vfmt: v => n0(v) + " €", yfmt: v => v + " €", h: 240, xticks: 8 });
  // l'axe des x affiche des années depuis le début
  $("#mo-mini").querySelectorAll("g.axis")[0]?.querySelectorAll("text").forEach(t => t.textContent = "an " + t.textContent);
  legend("#mo-mini-legend", [["Argent qui circule sur l'île", "#2563eb"], ["Gardé par la banque, non redépensé", "#dc2626"], ["Intérêts payés depuis le début (cumul)", "#16a34a", 1]]);
  const tot = Math.round(40 * i * D);
  $("#mo-mini-out").innerHTML = i === 0 ? `Sans intérêts, la question ne se pose pas.` : b >= 1
    ? `<span style="color:var(--pos)">En 40 ans, les emprunteurs ont payé <b>${n0(tot)} €</b> d'intérêts avec les mêmes 100 €, sans un euro de croissance ni de dette en plus : l'argent tourne, parce que la banque le redépense.</span>`
    : `<span style="color:var(--neg)">${crise != null ? `Dès l'année <b>${crise}</b>, il n'y a plus assez d'argent en circulation pour payer les intérêts` : `La monnaie en circulation baisse chaque année`}</span> : ce que la banque garde sans le dépenser manque aux emprunteurs. Il faut alors de nouveaux crédits, ou des défauts de paiement.`;
}

function presets() {
  const P = [["France 2025 (dette publique)", 115, 3.25, 0.75, 1.25, 0], ["Sans croissance, inflation 2 %", 115, 3, 0, 2, 0], ["Sans croissance ni inflation", 115, 3, 0, 0, 0],
    ["Déflation", 115, 3, 0, -1, 0], ["Trente Glorieuses", 30, 6, 5, 5, 0], ["1986-2007 : taux réels élevés", 60, 6.5, 2.25, 2, 0]];
  $("#mo-presets").innerHTML = P.map((p, k) => `<button type="button" class="in-chip" data-k="${k}">${p[0]}</button>`).join("");
  $("#mo-presets").querySelectorAll("button").forEach(btn => btn.onclick = () => {
    const p = P[+btn.dataset.k]; ["mo-d", "mo-r", "mo-g", "mo-p", "mo-s"].forEach((id, j) => $("#" + id).value = p[j + 1]); snow();
  });
}

/* boule de neige : d(t+1) = d(t) × (1 + r) / (1 + n) − s */
function snow() {
  const { lineChart } = window.TH;
  const d0 = +$("#mo-d").value, r = +$("#mo-r").value / 100, g = +$("#mo-g").value / 100, p = +$("#mo-p").value / 100, s = +$("#mo-s").value;
  $("#mo-d-v").textContent = d0 + " %"; $("#mo-r-v").textContent = f2(r * 100) + " %"; $("#mo-g-v").textContent = sg(g * 100) + " %";
  $("#mo-p-v").textContent = sg(p * 100) + " %"; $("#mo-s-v").textContent = sg(s) + " %";
  const n = (1 + g) * (1 + p) - 1, rows = []; let d = d0;
  for (let t = 0; t <= 40; t++) { rows.push({ annee: t, d: Math.max(0, d), d0 }); d = d * (1 + r) / (1 + n) - s; }
  lineChart($("#mo-snow"), rows, [{ k: "d", l: "Dette (% du PIB)", c: "#dc2626" }, { k: "d0", l: "Niveau de départ", c: "var(--faint)", dash: "4 3" }], { vfmt: v => n0(v) + " %", yfmt: v => v + " %", h: 240, xticks: 8 });
  $("#mo-snow").querySelectorAll("g.axis")[0]?.querySelectorAll("text").forEach(t => t.textContent = "an " + t.textContent);
  const star = d0 * (r - n) / (1 + n), dF = rows.at(-1).d;
  $("#mo-snow-out").innerHTML = `Croissance en valeur : <b>${sg(n * 100)} %</b> par an, taux : <b>${f2(r * 100)} %</b>. ` +
    (Math.abs(star) < 0.05 ? `La dette se stabilise d'elle-même : la croissance en valeur compense exactement les intérêts.`
      : star > 0 ? `Pour stabiliser la dette, il faut rembourser chaque année <b>${f2(star)} % du PIB</b> en net (prélevés sur les revenus).`
        : `La croissance en valeur dépasse le taux : la dette <b>fond d'elle-même</b>. On pourrait même emprunter ${f2(-star)} % du PIB de plus chaque année sans qu'elle grossisse.`) +
    ` Dans 40 ans, avec ces réglages : <b style="color:${dF > d0 * 1.02 ? "var(--neg)" : "var(--pos)"}">${n0(dF)} % du PIB</b>.`;
}

/* inflation depuis 1900, avec les grandes périodes du financement de l'État */
function drawInfl() {
  const el = $("#mo-infl"); if (!el || !M.longue || !el.clientWidth) return;
  const { showTip, hideTip, css } = window.TH;
  const D = M.longue.filter(r => r.inflation != null), y1 = D.at(-1).annee;
  const w = Math.max(320, el.clientWidth), h = 300, m = { t: 30, r: 14, b: 26, l: 44 };
  const x = d3.scaleLinear([1900, y1], [m.l, w - m.r]), y = d3.scaleLinear([-15, 60], [h - m.b, m.t]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  const P = [[1914, 1928, "Avances de la Banque de France", "#dc2626"], [1945, 1973, "Circuit du Trésor", "#f59e0b"], [1973, 1985, "Sortie du circuit", "#a3a3a3"],
    [1985, 1999, "Marchés financiers", "#2563eb"], [1999, y1, "Euro, BCE", "#7c3aed"]];
  P.forEach(([a, b, l, c], i) => {
    svg.append("rect").attr("x", x(a)).attr("width", x(b) - x(a)).attr("y", m.t).attr("height", h - m.t - m.b).attr("fill", c).attr("opacity", .1);
    svg.append("text").attr("x", (x(a) + x(b)) / 2).attr("y", m.t - (i % 2 ? 4 : 16)).attr("text-anchor", "middle").attr("font-size", w < 560 ? 8.5 : 10.5).attr("fill", c).text(l);
  });
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(6)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", css("--muted"));
  svg.append("path").attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-width", 1.8).attr("d", d3.line().x(d => x(d.annee)).y(d => y(d.inflation))(D));
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickFormat(d3.format("d")).ticks(w < 560 ? 5 : 12));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(v => v + " %")).call(s => s.select(".domain").remove());
  const bis = d3.bisector(d => d.annee).center;
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const d = D[bis(D, x.invert(d3.pointer(ev)[0]))]; if (d) showTip(`<b>${d.annee}</b><br>Hausse des prix : ${f1(d.inflation)} %`, ev); }).on("pointerleave", hideTip);
  el.replaceChildren(svg.node());
}

function fpresets() {
  const el = $("#mo-f-presets"); if (!el || el.childElementCount) return;
  const P = [["Comme depuis 2000 (énergie stable)", 0, 1.25, 2, 3], ["Le pétrole et le gaz déclinent, compensés en partie", -1, 1.5, 2, 3], ["Contraction énergétique forte", -3, 1.5, 2, 3], ["Contraction, avec inflation", -2, 1.5, 5, 3], ["Croissance verte réussie", 0.5, 2.5, 2, 3]];
  el.innerHTML = P.map((q, k) => `<button type="button" class="in-chip" data-k="${k}">${q[0]}</button>`).join("");
  el.querySelectorAll("button").forEach(btn => btn.onclick = () => { const q = P[+btn.dataset.k]; ["mo-fe", "mo-fx", "mo-fp", "mo-fr"].forEach((id, j) => $("#" + id).value = q[j + 1]); futur(); });
}

/* où va la monnaie : monnaie, production en volume, prix à la consommation, prix des logements (1970 = 1) */
function partage() {
  const el = $("#mo-part"), P = M.partage; if (!el || !P || !el.clientWidth) return;
  const { showTip, hideTip, css, legend } = window.TH;
  const b = P.find(d => d.annee === 1970), K = [["m", "Monnaie", "#16a34a"], ["h", "Prix des logements", "#f59e0b"], ["p", "Prix à la consommation", "#dc2626"], ["y", "Production (en volume)", "#2563eb"]];
  const D = P.map(d => ({ annee: d.annee, ...Object.fromEntries(K.map(([k]) => [k, d[k] / b[k]])) }));
  const w = Math.max(320, el.clientWidth), h = 300, m = { t: 12, r: 70, b: 26, l: 44 };
  const x = d3.scaleLinear([1950, 2020], [m.l, w - m.r]), y = d3.scaleLog([0.05, 80], [h - m.b, m.t]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data([0.1, 1, 10]).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  K.forEach(([k, l, c]) => {
    svg.append("path").attr("fill", "none").attr("stroke", c).attr("stroke-width", 2).attr("d", d3.line().defined(d => d[k] > 0).x(d => x(d.annee)).y(d => y(d[k]))(D));
    const L = D.at(-1); svg.append("text").attr("x", w - m.r + 4).attr("y", y(L[k]) + 4).attr("font-size", 10.5).attr("font-weight", 600).attr("fill", c).text("×" + (L[k] >= 10 ? n0(L[k]) : f1(L[k])));
  });
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(w < 560 ? 5 : 8).tickFormat(d3.format("d")));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues([0.1, 1, 10]).tickFormat(v => "×" + v.toLocaleString("fr-FR"))).call(s => s.select(".domain").remove());
  const bis = d3.bisector(d => d.annee).center;
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const d = D[bis(D, x.invert(d3.pointer(ev)[0]))]; if (d) showTip(`<b>${d.annee}</b> (1970 = 1)` + K.map(([k, l, c]) => `<br><span style="color:${c}">■</span> ${l} : ×${f2(d[k])}`).join(""), ev); }).on("pointerleave", hideTip);
  el.replaceChildren(svg.node());
  legend("#mo-part-legend", K.map(k => [k[1], k[2]]));
  // décomposition par période : croissance de la monnaie = production + prix + monnaie gardée en plus
  const g = (a, z, k) => { const A = P.find(d => d.annee === a), Z = P.find(d => d.annee === z); return 100 * (Math.pow(Z[k] / A[k], 1 / (z - a)) - 1); };
  const PER = [[1950, 1973], [1973, 1990], [1990, 2007], [2007, 2020]].map(([a, z]) => { const mm = g(a, z, "m"), yy = g(a, z, "y"), pp = g(a, z, "p"); return { l: `${a}-${z}`, m: mm, y: yy, p: pp, r: mm - yy - pp, h: g(a, z, "h") }; });
  $("#mo-part-per").innerHTML = `<div class="table-scroll"><table class="mo-hist cp-mes"><thead><tr><th>Période</th><th class="num">Monnaie</th><th class="num">dont production</th><th class="num">dont prix</th><th class="num">dont monnaie gardée en plus</th><th class="num">Pour comparer : logements</th></tr></thead><tbody>` +
    PER.map(r => `<tr><td><b>${r.l}</b></td><td class="num"><b>+${f1(r.m)} %/an</b></td><td class="num">${sg(Math.round(r.y * 10) / 10)} %</td><td class="num">${sg(Math.round(r.p * 10) / 10)} %</td><td class="num">${sg(Math.round(r.r * 10) / 10)} %</td><td class="num">${sg(Math.round(r.h * 10) / 10)} %/an</td></tr>`).join("") + `</tbody></table></div>`;
  const [A, B, Cc, Dd] = PER, L = D.at(-1);
  $("#mo-part-txt").innerHTML = `<ul>
    <li><b>Depuis 1970, la monnaie a été multipliée par ${n0(L.m)}, la production seulement par ${f1(L.y)}.</b> La différence n'a pas disparu : les prix à la consommation ont été multipliés par ${f1(L.p)}, et les prix des logements par ${n0(L.h)}.</li>
    <li><b>Jusqu'en 1990, l'excès de monnaie est surtout devenu de l'inflation</b> : de 1973 à 1990, la monnaie croît de ${f1(B.m)} % par an, dont ${f1(B.p)} % de hausse des prix. C'est le cas classique : plus de monnaie pour à peu près autant de biens, donc des prix plus élevés.</li>
    <li><b>De 1990 à 2007, l'excès de monnaie va vers les logements</b> : les prix à la consommation ne montent que de ${f1(Cc.p)} % par an, mais les logements de ${f1(Cc.h)} % (et de beaucoup plus de 1997 à 2007). L'inflation se déplace des courses vers le patrimoine.</li>
    <li><b>Depuis 2007, la monnaie dort</b> : elle croît de ${f1(Dd.m)} % par an, mais la production stagne (${sg(Math.round(Dd.y * 10) / 10)} %), les prix à la consommation montent de ${f1(Dd.p)} % et les logements de ${f1(Dd.h)} %. L'essentiel (${f1(Dd.r)} % par an) est de la monnaie « gardée en plus » : de l'épargne qui reste sur les comptes et les livrets, parce qu'avec des taux proches de zéro il n'y avait rien à gagner à la placer ailleurs. Une partie de cette épargne s'est remise à circuler en 2021-2023 : c'est l'une des causes du retour de l'inflation.</li>
    <li><b>Pourquoi ce n'est pas proportionnel</b> : une même monnaie peut circuler vite (elle sert à beaucoup d'achats dans l'année) ou dormir sur un compte. Les économistes résument cela par l'équation <i>monnaie × vitesse = prix × production</i>. Quand la monnaie dort davantage (la vitesse baisse), on peut en avoir beaucoup plus sans hausse des prix à la consommation.</li>
  </ul>`;
}

/* taux d'un crédit : addition des composantes, mensualité, coût total, part des intérêts */
function credit() {
  if (!$("#mo-c1")) return;
  const c = [1, 2, 3, 4].map(i => +$("#mo-c" + i).value), M = +$("#mo-cm").value, Y = +$("#mo-cd").value;
  c.forEach((v, i) => $("#mo-c" + (i + 1) + "-v").textContent = f2(v) + " %");
  $("#mo-cm-v").textContent = n0(M) + " €"; $("#mo-cd-v").textContent = Y + " ans";
  const taux = c.reduce((a, b) => a + b, 0), t = taux / 1200, n = Y * 12;
  const men = t ? M * t / (1 - Math.pow(1 + t, -n)) : M / n, tot = men * n - M, i1 = M * t, i_last = (men - men / (1 + t)) ;
  const L = ["Coût de l'argent", "Risque", "Frais", "Marge"], C = ["#64748b", "#f59e0b", "#93c5fd", "#2563eb"];
  $("#mo-cred-out").innerHTML = `<div class="mo-stack">${c.map((v, i) => v > 0 ? `<span style="flex:${v};background:${C[i]}" title="${L[i]} : ${f2(v)} %">${v / taux > .12 ? L[i] + " " + f2(v) + " %" : ""}</span>` : "").join("")}</div>
    <div class="mo-f">
      <div class="mo-f-r"><span>Taux du crédit (hors assurance)</span><b>${f2(taux)} % par an</b></div>
      <div class="mo-f-r"><span>Mensualité</span><b>${n0(men)} € pendant ${Y} ans</b></div>
      <div class="mo-f-r"><span>Total des intérêts payés</span><b style="color:var(--neg)">${n0(tot)} € (${n0(100 * tot / M)} % du montant emprunté)</b></div>
      <div class="mo-f-r"><span>Part des intérêts dans la première mensualité</span><b>${n0(i1)} € sur ${n0(men)} € (${n0(100 * i1 / men)} %)</b></div>
      <div class="mo-f-r"><span>… et dans la dernière</span><b>${n0(i_last)} € (${n0(100 * i_last / men)} %)</b></div>
    </div>`;
}

/* finance et énergie : croissance réelle ≈ énergie + efficacité ; effort sur la dette ; part du capital */
function futur() {
  if (!$("#mo-fe")) return;
  const e = +$("#mo-fe").value, x = +$("#mo-fx").value, p = +$("#mo-fp").value, r = +$("#mo-fr").value, sv = +$("#mo-fs").value, k = +$("#mo-fk").value;
  $("#mo-fs-v").textContent = sv + " %"; $("#mo-fk-v").textContent = f2(k) + " %";
  $("#mo-fe-v").textContent = sg(e) + " %"; $("#mo-fx-v").textContent = "+" + f2(x) + " %"; $("#mo-fp-v").textContent = f2(p) + " %"; $("#mo-fr-v").textContent = f2(r) + " %";
  const g = ((1 + e / 100) * (1 + x / 100) - 1) * 100, n = ((1 + g / 100) * (1 + p / 100) - 1) * 100, d = 115;
  const effort = d * (r - n) / (100 + n), pib25 = 100 * Math.pow(1 + g / 100, 25), beta = g > 0 ? sv / g : Infinity, alpha = k * beta;
  const row = (l, v, c) => `<div class="mo-f-r"><span>${l}</span><b style="color:${c || "inherit"}">${v}</b></div>`;
  const col = v => v >= 0 ? "var(--pos)" : "var(--neg)";
  $("#mo-f-out").innerHTML = `<div class="mo-f">` +
    row("Croissance réelle (volume)", sg(Math.round(g * 100) / 100) + " % par an", col(g)) +
    row("Croissance en euros (avec l'inflation)", sg(Math.round(n * 100) / 100) + " % par an", col(n - r)) +
    row("Production dans 25 ans", n0(pib25) + " (aujourd'hui = 100)", col(g)) +
    row("Effort annuel pour stabiliser la dette publique", effort > 0.05 ? f1(effort) + " % du PIB, soit environ " + n0(effort * 29) + " milliards d'euros" : "aucun : elle fond d'elle-même", effort > 0.05 ? "var(--neg)" : "var(--pos)") +
    row("Patrimoine à long terme", isFinite(beta) ? f1(beta) + " années de revenu (France aujourd'hui : environ 6)" : "grossit sans limite", isFinite(beta) && beta <= 8 ? "inherit" : "var(--neg)") +
    row(`Part du revenu réclamée à long terme par le capital (rendement de ${f2(k)} %)`, isFinite(alpha) ? n0(alpha) + " %" + (alpha > 100 ? " : impossible" : "") : "sans limite : impossible", isFinite(alpha) && alpha <= 32 ? "var(--pos)" : "var(--neg)") + `</div>` +
    `<p class="in-verdict">${g >= 2 ? "Une croissance solide : le système actuel tient sans difficulté, si ce découplage entre énergie et production se réalise vraiment, ce qui n'a jamais été observé à ce rythme."
      : g >= 1 ? "Une croissance modeste mais réelle : le système actuel tient, à condition que l'efficacité progresse vraiment à ce rythme."
      : g > 0 ? "Une croissance très faible : les dettes demandent un effort, et le rendement exigé du capital devient trop élevé. Il faudra qu'il baisse (partie 9, levier ①) ou que sa part grandisse (inégalités)."
      : effort <= 0.05 ? "<span style=\"color:var(--neg)\">La production baisse</span>, mais l'inflation fait fondre la dette publique : ce sont les épargnants qui paient, par une perte de pouvoir d'achat de leur épargne. C'est la voie ② de la partie 7, subie plutôt que choisie, et le rendement du capital ne peut pas être tenu."
      : "<span style=\"color:var(--neg)\">La production baisse</span> : avec les règles actuelles, dettes et rendement du capital ne peuvent plus être honorés. Sans les leviers de la partie 8, ils s'ajusteront par l'inflation, les défauts ou les krachs."}</p>`;
}

/* rendement du capital et croissance : patrimoine d'équilibre s/g et part du capital r × s/g */
function stag() {
  if (!$("#mo-sg")) return;
  const g = +$("#mo-sg").value, s = +$("#mo-ss").value, r = +$("#mo-sr").value;
  $("#mo-sg-v").textContent = f2(g) + " %"; $("#mo-ss-v").textContent = s + " %"; $("#mo-sr-v").textContent = f2(r) + " %";
  const beta = g > 0 ? s / g : Infinity, alpha = r * beta, bar = (l, v, mx, c, txt) => `<div class="in-sbar"><span class="lab">${l}</span><span class="tr"><span style="width:${Math.min(100, 100 * v / mx)}%;background:${c}"></span></span><b>${txt}</b><small></small></div>`;
  const rmax = g > 0 ? 100 / beta : 0;
  $("#mo-stag-out").innerHTML = bar("Patrimoine à long terme (années de revenu)", Math.min(beta, 40), 40, "#f59e0b", isFinite(beta) ? f1(beta) + " ans" : "sans limite") +
    bar("Part du revenu national qui revient au capital", Math.min(alpha, 100), 100, alpha > 50 ? "#dc2626" : "#2563eb", isFinite(alpha) ? n0(alpha) + " %" : "tout") +
    `<p class="in-verdict">${!isFinite(beta) ? `<span style="color:var(--neg)">Sans croissance, l'épargne s'accumule sans fin : le patrimoine grossit d'année en année, et un rendement de ${f2(r)} % finirait par absorber tout le revenu. Il faut que le rendement baisse vers zéro, ou que du capital soit détruit.</span>`
      : alpha > 100 ? `<span style="color:var(--neg)">Impossible : le capital réclamerait ${n0(alpha)} % du revenu, plus que tout ce qui est produit.</span> Avec ${f2(g)} % de croissance, le rendement ne peut pas dépasser ${f2(rmax)} %. Il doit baisser, ou une partie du capital disparaître (krachs, inflation, défauts).`
      : alpha > 32 && alpha <= 40 ? `Le capital reçoit ${n0(alpha)} % du revenu, plus qu'aujourd'hui en France (environ 25 à 30 %) : sa part grandit au détriment des salaires.`
      : alpha > 40 ? `<span style="color:var(--neg)">Le capital prendrait ${n0(alpha)} % du revenu, contre environ 25 à 30 % aujourd'hui en France : les salaires devraient reculer d'autant.</span> Une situation socialement explosive : la pression pour baisser le rendement (inflation, impôts, pertes) deviendrait très forte.`
      : `<span style="color:var(--pos)">Le capital reçoit ${n0(alpha)} % du revenu, un niveau proche de celui d'aujourd'hui en France (environ 25 à 30 %).</span> Baissez la croissance pour voir ce qui se passe.`}</p>`;
}

/* un crédit pas à pas : bilans de vous, banque A, banque B, banque centrale (milliers d'euros) */
const ST = [
  { t: "<b>Au départ.</b> Vous n'avez rien. Votre banque (A) a 50 000 € de fonds propres, placés en réserves à la banque centrale, et votre employeur y a un compte de 16 000 €. La banque du vendeur de la maison (B) a aussi 50 000 € de fonds propres en réserves. La banque centrale doit ces réserves aux banques ; en face, elle détient des titres.",
    b: { v: [[], []], a: [[["Réserves à la banque centrale", 66]], [["Dépôt de votre employeur", 16], ["Fonds propres", 50]]], b: [[["Réserves", 50]], [["Fonds propres", 50]]], c: [[["Titres", 116]], [["Réserves de A", 66], ["Réserves de B", 50]]] }, m: 16 },
  { t: "<b>① La banque vous prête 200 000 €.</b> Elle écrit 200 000 € sur votre compte (une dette envers vous) et inscrit votre promesse de rembourser à son actif. Personne ne s'est privé de rien : <b>200 000 € de monnaie viennent d'être créés</b>, par deux lignes d'écriture.",
    b: { v: [[["Dépôt à la banque A", 200, 1]], [["Dette envers la banque A", 200, 1]]], a: [[["Réserves à la banque centrale", 66], ["Prêt immobilier (vous)", 200, 1]], [["Votre dépôt", 200, 1], ["Dépôt de votre employeur", 16], ["Fonds propres", 50]]], b: [[["Réserves", 50]], [["Fonds propres", 50]]], c: [[["Titres", 116]], [["Réserves de A", 66], ["Réserves de B", 50]]] }, m: 216 },
  { t: "<b>② Vous payez le vendeur</b>, client de la banque B. Votre dépôt passe sur son compte. Mais la banque A doit transférer 200 000 € de <b>réserves</b> à la banque B ; elle n'en a que 66 000. Elle emprunte les 134 000 € manquants à la banque centrale, en donnant des créances en garantie, au taux directeur. La monnaie détenue par le public ne change pas : elle a seulement changé de banque.",
    b: { v: [[["Maison", 200, 1]], [["Dette envers la banque A", 200]]], a: [[["Réserves à la banque centrale", 0, 1], ["Prêt immobilier (vous)", 200]], [["Dépôt de votre employeur", 16], ["Emprunt à la banque centrale", 134, 1], ["Fonds propres", 50]]], b: [[["Réserves", 250, 1]], [["Dépôt du vendeur", 200, 1], ["Fonds propres", 50]]], c: [[["Titres", 116], ["Prêt à la banque A", 134, 1]], [["Réserves de A", 0, 1], ["Réserves de B", 250, 1]]] }, m: 216 },
  { t: "<b>③ Votre salaire arrive</b> : votre employeur vous verse 16 000 € (cumul de quelques mois, pour simplifier). Les deux comptes sont dans la même banque : un simple jeu d'écritures, sans réserves à transférer.",
    b: { v: [[["Maison", 200], ["Dépôt à la banque A", 16, 1]], [["Dette envers la banque A", 200]]], a: [[["Réserves à la banque centrale", 0], ["Prêt immobilier (vous)", 200]], [["Votre dépôt", 16, 1], ["Dépôt de votre employeur", 0, 1], ["Emprunt à la banque centrale", 134], ["Fonds propres", 50]]], b: [[["Réserves", 250]], [["Dépôt du vendeur", 200], ["Fonds propres", 50]]], c: [[["Titres", 116], ["Prêt à la banque A", 134]], [["Réserves de A", 0], ["Réserves de B", 250]]] }, m: 216 },
  { t: "<b>④ Vous remboursez 10 000 € de capital et payez 6 000 € d'intérêts.</b> Le capital remboursé efface à la fois votre dépôt et la créance de la banque : <b>10 000 € de monnaie sont détruits</b>. Les intérêts, eux, ne sont pas détruits : ils deviennent un bénéfice de la banque, qui grossit ses fonds propres.",
    b: { v: [[["Maison", 200], ["Dépôt à la banque A", 0, 1]], [["Dette envers la banque A", 190, 1]]], a: [[["Réserves à la banque centrale", 0], ["Prêt immobilier (vous)", 190, 1]], [["Votre dépôt", 0, 1], ["Emprunt à la banque centrale", 134], ["Fonds propres", 56, 1]]], b: [[["Réserves", 250]], [["Dépôt du vendeur", 200], ["Fonds propres", 50]]], c: [[["Titres", 116], ["Prêt à la banque A", 134]], [["Réserves de A", 0], ["Réserves de B", 250]]] }, m: 200 },
  { t: "<b>⑤ La banque dépense ses intérêts</b> : elle verse 6 000 € de salaires à ses employés, clients chez elle. Ses fonds propres reviennent à 50 000 €, et les 6 000 € redeviennent de la monnaie dans l'économie. Il reste 190 000 € à rembourser : à mesure que vous le ferez, la monnaie créée au départ disparaîtra.",
    b: { v: [[["Maison", 200], ["Dépôt à la banque A", 0]], [["Dette envers la banque A", 190]]], a: [[["Réserves à la banque centrale", 0], ["Prêt immobilier (vous)", 190]], [["Dépôts des salariés de la banque", 6, 1], ["Emprunt à la banque centrale", 134], ["Fonds propres", 50, 1]]], b: [[["Réserves", 250]], [["Dépôt du vendeur", 200], ["Fonds propres", 50]]], c: [[["Titres", 116], ["Prêt à la banque A", 134]], [["Réserves de A", 0], ["Réserves de B", 250]]] }, m: 206 },
];
let stI = 0;
function stepper() {
  if (!$("#mo-st-bil")) return;
  const S = ST[stI], P = ST[stI - 1], k = v => (v * 1000).toLocaleString("fr-FR") + " €";
  const col = rows => rows.map(([l, v, ch]) => `<div class="${ch ? "ch" : ""}"><span>${l}</span><b>${k(v)}</b></div>`).join("") || `<div class="vide">rien</div>`;
  const tot = rows => rows.reduce((a, r) => a + r[1], 0);
  // vue « Banque d'Angleterre » : chaque bilan en deux colonnes de blocs, hauteur proportionnelle aux montants
  const allTot = Object.keys(S.b).map(id => Math.max(tot(S.b[id][0]), tot(S.b[id][1]))), MX = Math.max(...allTot, 1);
  const coul = l => /Dépôt|dépôt|Votre dépôt|Dépôts/.test(l) ? "#16a34a" : /Réserves/.test(l) ? "#7c3aed" : /Prêt|Dette envers/.test(l) ? "#2563eb" : /Fonds propres|patrimoine/.test(l) ? "#f59e0b" : /Emprunt|Prêt à la banque/.test(l) ? "#dc2626" : /Maison/.test(l) ? "#0d9488" : "#94a3b8";
  const blocs = rows => rows.filter(r => r[1] > 0).map(([l, v, ch]) => { const h = Math.max(16, 150 * v / MX); return `<div class="b${ch ? " ch" : ""}" style="height:${h}px;background:${coul(l)}" title="${l} : ${k(v)}">${h >= 30 ? `<span>${l}</span>` : ""}<b>${(v).toLocaleString("fr-FR")}</b></div>`; }).join("");
  const boe = (ac, pa) => `<div class="mo-boe"><div><small>Actif</small>${blocs(ac) || '<i>rien</i>'}</div><div><small>Passif</small>${blocs(pa) || '<i>rien</i>'}</div></div>`;
  const box = (id, nom) => { const [ac, pa] = S.b[id]; return `<div class="mo-bil-c"><h4>${nom}</h4><div class="mo-bil-g"><div><small>Actif : ce qu'il possède</small>${col(ac)}</div><div><small>Passif : ce qu'il doit, et ce qui est à lui</small>${col(id === "v" && ac.length ? [...pa, ["Ce qui est à vous (patrimoine net)", tot(ac) - tot(pa)]] : pa)}</div></div>${boe(ac, id === "v" && ac.length ? [...pa, ["Ce qui est à vous (patrimoine net)", tot(ac) - tot(pa)]] : pa)}</div>`; };
  $("#mo-st-txt").innerHTML = S.t;
  $("#mo-st-bil").innerHTML = box("v", "Vous") + box("a", "Votre banque (A)") + box("b", "La banque du vendeur (B)") + box("c", "La banque centrale");
  const d = P ? S.m - P.m : 0;
  $("#mo-st-m").innerHTML = `Monnaie détenue par le public (les dépôts) : <b>${k(S.m)}</b>${d ? ` <span style="color:${d > 0 ? "var(--pos)" : "var(--neg)"}">(${d > 0 ? "+" : "−"}${k(Math.abs(d))} : ${d > 0 ? "création" : "destruction"})</span>` : P ? " (inchangée)" : ""}`;
  $("#mo-st-dots").innerHTML = ST.map((_, i) => `<i class="${i === stI ? "on" : ""}" data-i="${i}"></i>`).join("");
  $("#mo-st-dots").querySelectorAll("i").forEach(x => x.onclick = () => { stI = +x.dataset.i; stepper(); });
  $("#mo-st-prev").disabled = stI === 0; $("#mo-st-next").disabled = stI === ST.length - 1;
}

/* calculateur des fonds propres (Bâle) */
function bale() {
  if (!$("#mo-k")) return;
  const k = +$("#mo-k").value, p = +$("#mo-pond").value;
  $("#mo-k-v").textContent = f1(k) + " % des prêts pondérés";
  const mult = p ? 100 / (k * p / 100) : null;
  $("#mo-k-out").innerHTML = p ? `<p style="margin:0">Avec <b>1 € de fonds propres</b>, la banque peut prêter <b>${f1(mult)} €</b> de ce type de crédit. Avec 50 000 € (la banque A de l'exemple), ${n0(50000 * mult)} €.</p>
    <ul><li><b>Comment c'est calculé</b> : chaque prêt est compté selon son risque (sa « pondération ») : 1 € de crédit immobilier compte pour environ 0,25 €, 1 € prêté à une grande entreprise pour 1 €. La banque doit avoir des fonds propres égaux à au moins ${f1(k)} % de ce total. Le minimum réglementaire est de 10,5 % (8 % plus un « coussin » de 2,5 %) ; les grandes banques françaises en ont de l'ordre de 13 à 16 %, car les autorités leur imposent des coussins supplémentaires.</li>
    <li><b>Ce qui en découle</b> : pour prêter davantage, une banque doit gagner de l'argent (les bénéfices non distribués grossissent ses fonds propres) ou lever du capital auprès d'actionnaires, qui exigent un rendement (voir la partie 4). C'est un frein réel, mais qui se desserre à mesure que la banque fait des bénéfices.</li></ul>`
    : `<p style="margin:0"><b>Aucune limite</b> : la dette des États de la zone euro, dans leur propre monnaie, est pondérée à 0 %. Une banque peut en acheter autant qu'elle veut sans fonds propres supplémentaires.</p>
    <ul><li><b>C'est un choix politique</b> : on considère que l'État ne peut pas faire défaut. La Grèce a pourtant restructuré sa dette en 2012, et les banques grecques, qui en détenaient beaucoup, ont dû être sauvées par l'État… grec. Ce lien entre les banques et leur État, qui se soutiennent mutuellement, est ce qu'on appelle la « boucle fatale » entre États et banques.</li></ul>`;
}

/* les taux de la BCE (en marches d'escalier) et les taux de marché entre banques (moyennes mensuelles) */
function tauxBce() {
  const el = $("#mo-tbce"), TB = M.taux_bce, T = TB && TB.depot; if (!el || !T || !el.clientWidth) return;
  const { showTip, hideTip, css, legend } = window.TH, P = d3.timeParse("%Y-%m-%d"), PM = d3.timeParse("%Y-%m"), now = new Date();
  const marches = arr => { const D = (arr || []).map(([d, v]) => ({ d: P(d), v })).filter((x, i, a) => i === 0 || x.v !== a[i - 1].v); if (D.length) D.push({ d: now, v: D.at(-1).v }); return D; };
  const mois = arr => (arr || []).map(([d, v]) => ({ d: PM(d), v })).filter(x => x.d >= P("1999-01-01"));
  const S = [
    { k: "pret_marginal", l: "Prêt marginal (BCE, dépannage d'un jour)", c: "#dc2626", D: marches(TB.pret_marginal), step: 1, dash: "5 3" },
    { k: "refi", l: "Refinancement, le « refi » (BCE, prêts d'une semaine)", c: "#f97316", D: marches(TB.refi), step: 1 },
    { k: "depot", l: "Dépôt (BCE, réserves laissées par les banques)", c: "#2563eb", D: marches(T), step: 1, w: 2.4 },
    { k: "euribor", l: "Euribor 3 mois (entre banques, sans garantie)", c: "#7c3aed", D: mois(TB.marche?.euribor3m) },
    { k: "jour", l: "€STR (entre banques, au jour le jour ; EONIA avant 2019)", c: "#16a34a", D: mois(TB.marche?.jour) }
  ].filter(x => x.D.length);
  const D = S.find(x => x.k === "depot").D;
  const w = Math.max(320, el.clientWidth), h = 290, m = { t: 14, r: 14, b: 26, l: 40 };
  const all = S.flatMap(x => x.D.map(d => d.v));
  const x = d3.scaleTime([P("1999-01-01"), now], [m.l, w - m.r]), y = d3.scaleLinear([Math.min(-1, d3.min(all) - .2), d3.max(all) + .3], [h - m.b, m.t]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(6)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  svg.append("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y(0)).attr("y2", y(0)).attr("stroke", css("--muted"));
  for (const s of S) svg.append("path").attr("fill", "none").attr("stroke", s.c).attr("stroke-width", s.w || (s.step ? 1.8 : 1.3)).attr("stroke-dasharray", s.dash || null).attr("opacity", s.step ? 1 : .9)
    .attr("d", d3.line().curve(s.step ? d3.curveStepAfter : d3.curveMonotoneX).x(d => x(d.d)).y(d => y(d.v))(s.D));
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(w < 560 ? 5 : 10));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(v => v + " %")).call(s => s.select(".domain").remove());
  const bis = d3.bisector(d => d.d).right, F = d3.timeFormat("%d/%m/%Y"), FM = d3.timeFormat("%m/%Y");
  const val = (s, t) => { const i = bis(s.D, t) - 1; return i < 0 ? null : s.D[i].v; };
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const t = x.invert(d3.pointer(ev)[0]); showTip(`<b>${FM(t)}</b><br>` + S.map(s => { const v = val(s, t); return v == null ? "" : `<span style="color:${s.c}">■</span> ${s.l.split(" (")[0]} : ${f2(v)} %`; }).filter(Boolean).join("<br>"), ev); }).on("pointerleave", hideTip);
  el.replaceChildren(svg.node());
  if (legend && $("#mo-tbce-legend")) legend("#mo-tbce-legend", S.map(s => [s.l, s.c]));
  const L = D.at(-2), neg = D.filter(d => d.v < 0), n0d = neg[0], n1d = D.find(d => d.d > n0d.d && d.v >= 0), mx = D.filter(d => d.d.getFullYear() >= 2022).reduce((a, d) => d.v > a.v ? d : a);
  const ref = S.find(s => s.k === "refi"), pm = S.find(s => s.k === "pret_marginal"), eu = S.find(s => s.k === "euribor"), jo = S.find(s => s.k === "jour");
  const dern = s => s && s.D.length ? s.D.at(s.step ? -2 : -1) : null, de = dern(eu), dj = dern(jo);
  $("#mo-tbce-txt").innerHTML = `<ul>
    <li><b>Aujourd'hui</b> : dépôt ${f2(L.v)} % (depuis le ${F(L.d)}), refinancement ${f2(dern(ref).v)} %, prêt marginal ${f2(dern(pm).v)} %${dj ? ` ; sur le marché, €STR ${f2(dj.v)} % et Euribor 3 mois ${f2(de.v)} % en moyenne en ${FM(dj.d)}` : ""}. Depuis 2015, le taux au jour le jour entre banques colle au taux de dépôt, quelques centièmes au-dessous ou au-dessus : c'est le signe que les banques ont des réserves en abondance, et que le taux de dépôt donne le ton.</li>
    <li><b>Avant 2008, c'était l'inverse</b> : les réserves étaient rares, les banques en empruntaient chaque semaine, et le taux au jour le jour suivait le taux de refinancement, au milieu du corridor.</li>
    <li><b>De ${n0d.d.getFullYear()} à ${n1d.d.getFullYear()}, le taux de dépôt a été négatif</b> (jusqu'à −0,50 %) : les banques payaient pour garder des réserves, afin de les pousser à prêter et de relancer une inflation trop faible.</li>
    <li><b>En 2022-2023, la BCE l'a remonté jusqu'à ${f2(mx.v)} %</b> pour combattre l'inflation qui avait suivi le Covid et la guerre en Ukraine, la hausse la plus rapide de son histoire. L'Euribor 3 mois a suivi, et même devancé, chaque hausse : les banques anticipent les décisions de la BCE.</li>
  </ul><p class="muted" style="font-size:.8rem;margin:4px 0 0">Source : BCE, taux directeurs (dates de changement), Euribor 3 mois, EONIA et €STR (moyennes mensuelles des taux quotidiens).</p>`;
}

/* soldes TARGET entre banques centrales */
function target() {
  const el = $("#mo-target"), T = M.target; if (!el || !T || !el.clientWidth) return;
  const { lineChart, legend } = window.TH;
  const K = [{ k: "de", l: "Allemagne", c: "#111827" }, { k: "nl", l: "Pays-Bas", c: "#f97316" }, { k: "fr", l: "France", c: "#2563eb" }, { k: "es", l: "Espagne", c: "#eab308" }, { k: "it", l: "Italie", c: "#16a34a" }, { k: "gr", l: "Grèce", c: "#06b6d4" }];
  lineChart(el, T, K, { vfmt: v => sg(v).replace(",00", "") + " Mds €", yfmt: v => n0(v), h: 280 });
  legend("#mo-target-legend", K.map(k => [k.l, k.c]));
  const L = T.at(-1), pk = (k, s) => T.reduce((a, d) => (s * d[k] > s * a[k] ? d : a)), de = pk("de", 1), it = pk("it", -1), mm = M.target_mois.split("-");
  const fr = pk("fr", -1), es = pk("es", -1), gr = pk("gr", -1), y = a => T.find(d => d.annee === a) || {};
  const mois = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][+mm[1] - 1] + " " + mm[0];
  $("#mo-target-txt").innerHTML = `<ul>
    <li><b>Ce que c'est</b> : chaque fois que de l'argent passe d'une banque d'un pays de la zone euro à une banque d'un autre pays (un paiement, un placement, un virement d'épargne), les deux banques se règlent en monnaie de banque centrale. La banque centrale du pays d'où part l'argent se retrouve devoir la somme à l'Eurosystème, celle du pays où il arrive détient une créance sur lui. Les montants ne voyagent pas vraiment : ce sont des écritures, qui s'additionnent jour après jour. Le graphique montre le cumul.</li>
    <li><b>Où on en est</b> (${mois}) : la Bundesbank détient ${n0(L.de)} milliards d'euros de créances (record : ${n0(de.de)} milliards en ${de.annee}). La Banque d'Italie doit ${n0(-L.it)} milliards (${n0(-it.it)} au plus haut en ${it.annee}), la Banque d'Espagne ${n0(-L.es)} (${n0(-es.es)} en ${es.annee}), la Banque de Grèce ${n0(-L.gr)}, la Banque de France ${n0(-L.fr)}${fr.annee === L.annee ? ", son niveau le plus bas depuis le début de la série en 2008" : ""}.</li>
  </ul>
  <p style="margin:6px 0 2px"><b>Trois époques</b></p>
  <div class="table-scroll"><table class="cmp-t ro-t">
    <thead><tr><th>Période</th><th>Ce qui s'est passé</th><th>Ce que montre le graphique</th></tr></thead>
    <tbody>
      <tr><td><b>2010-2012 : la crise des dettes</b></td><td>On craint une sortie de la Grèce, puis de l'Espagne et de l'Italie. Les épargnants transfèrent leurs dépôts vers des banques allemandes ou néerlandaises ; les banques du Nord cessent de prêter à celles du Sud ; les investisseurs vendent les obligations du Sud. Les banques du Sud, privées de financement, empruntent à la place auprès de leur banque centrale (prêts à trois ans de la BCE, fin 2011 et début 2012).</td><td>Les soldes s'écartent brutalement : Allemagne de ${n0(y(2010).de)} à ${n0(y(2012).de)} milliards, Espagne de ${n0(-y(2010).es)} à ${n0(-y(2012).es)} milliards de dette entre 2010 et 2012. Ils se resserrent ensuite, après la promesse de Mario Draghi de faire « tout ce qu'il faudra » pour sauver l'euro (juillet 2012).</td></tr>
      <tr><td><b>2015-2022 : les rachats de dette</b></td><td>La BCE et les banques centrales nationales achètent massivement des obligations. Une grande partie des vendeurs sont des investisseurs étrangers à la zone ou des banques qui ont leur compte en Allemagne : la Banque d'Italie qui rachète une obligation italienne paie souvent une banque installée à Francfort ou à Londres via la Bundesbank.</td><td>Les soldes battent leurs records (Allemagne ${n0(de.de)} milliards en ${de.annee}) sans qu'il y ait de crise ni de fuite : cette fois, c'est surtout la mécanique des rachats, pas la peur.</td></tr>
      <tr><td><b>Depuis 2022 : la décrue, et la France</b></td><td>Les rachats s'arrêtent, les banques remboursent les prêts de la BCE : les soldes se réduisent. Mais celui de la France se creuse depuis 2024, au moment où l'instabilité politique et les déficits rendent la dette française moins recherchée.</td><td>Banque de France : ${n0(-y(2023).fr)} milliards de dette fin 2023, ${n0(-L.fr)} en ${mois}.</td></tr>
    </tbody></table></div>
  <ul>
    <li><b>Pourquoi ce n'est pas grave tant que l'euro tient</b> : un solde TARGET n'a pas de date de remboursement et n'exige pas de garantie. Il est rémunéré au taux principal de la BCE, mais ces intérêts sont mis en commun entre toutes les banques centrales de la zone, avec le reste de leurs revenus, puis redistribués selon la taille de chaque pays : au total, personne ne s'enrichit ni ne s'appauvrit vraiment par ce canal. C'est comparable aux comptes entre les agences d'une même banque.</li>
    <li><b>Pourquoi on s'en inquiète</b> : si un pays quittait l'euro, sa banque centrale devrait à l'Eurosystème une somme qu'elle ne pourrait sans doute pas rembourser, et la perte serait répartie entre les autres banques centrales selon leur part au capital de la BCE (environ un quart pour la Bundesbank). L'économiste allemand Hans-Werner Sinn a fait de ces soldes, dès 2011, le symbole d'un risque caché porté par l'Allemagne ; la BCE répond qu'ils ne sont qu'une conséquence de l'union monétaire et disparaîtraient avec la confiance retrouvée.</li>
    <li><b>« Un euro grec n'est pas un euro allemand »</b> : en Grèce, de 2010 à 2015, une grande partie des dépôts a quitté les banques grecques, vers l'Allemagne ou sous forme de billets retirés et gardés chez soi, par peur d'un retour à la drachme : un euro sur un compte grec risquait d'être converti en drachmes dévaluées, pas un euro sur un compte allemand. Les banques grecques ont comblé ce vide en empruntant à la Banque de Grèce, et le solde TARGET grec s'est creusé d'autant. La monnaie de banque centrale est unique ; la monnaie de nos comptes garde une nationalité, celle de la banque et de l'État qui la garantissent.</li>
  </ul>`;
}

/* histoire longue : monnaie/PIB et prix, avec les grandes époques monétaires */
function hist() {
  const H = M.histoire; if (!H || !$("#mo-hmon") || !$("#mo-hmon").clientWidth) return;
  const { showTip, hideTip, css } = window.TH, y1 = H.at(-1).annee;
  const E = [[1873, 1914, "Étalon-or", "#ca8a04"], [1914, 1944, "Guerres", "#dc2626"], [1944, 1971, "Bretton Woods", "#2563eb"], [1971, 1999, "Sans métal", "#64748b"], [1999, y1, "Euro", "#7c3aed"]];
  const draw = (sel, key, log, fmt, tip) => {
    const el = $(sel), D = H.filter(d => d[key] != null), w = Math.max(300, el.clientWidth), h = 280, m = { t: 30, r: 12, b: 26, l: 46 };
    const x = d3.scaleLinear([1870, y1], [m.l, w - m.r]);
    const y = log ? d3.scaleLog([0.5, d3.max(D, d => d[key]) * 1.5], [h - m.b, m.t]) : d3.scaleLinear([0, d3.max(D, d => d[key]) * 1.08], [h - m.b, m.t]);
    const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
    E.forEach(([a, b, l, c], i) => {
      svg.append("rect").attr("x", x(a)).attr("width", x(b) - x(a)).attr("y", m.t).attr("height", h - m.t - m.b).attr("fill", c).attr("opacity", .1);
      svg.append("text").attr("x", (x(a) + x(b)) / 2).attr("y", m.t - (i % 2 ? 4 : 16)).attr("text-anchor", "middle").attr("font-size", w < 460 ? 8.5 : 10).attr("fill", c).text(l);
    });
    const ticks = log ? [1, 10, 100, 1000] : y.ticks(5);
    svg.append("g").attr("class", "grid").selectAll("line").data(ticks).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
    svg.append("path").attr("fill", "none").attr("stroke", css("--ink")).attr("stroke-width", 1.8).attr("d", d3.line().defined(d => d[key] != null).x(d => x(d.annee)).y(d => y(d[key]))(D));
    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickFormat(d3.format("d")).ticks(w < 460 ? 4 : 7));
    svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).tickValues(ticks).tickFormat(fmt)).call(s => s.select(".domain").remove());
    const bis = d3.bisector(d => d.annee).center;
    svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
      .on("pointermove", ev => { const d = D[bis(D, x.invert(d3.pointer(ev)[0]))]; if (d) showTip(`<b>${d.annee}</b><br>${tip(d[key])}`, ev); }).on("pointerleave", hideTip);
    el.replaceChildren(svg.node());
  };
  const nf = v => v.toLocaleString("fr-FR", { maximumFractionDigits: v < 10 ? 2 : 0 });
  draw("#mo-hmon", "monnaie", false, v => v + " %", v => `Masse monétaire : ${f1(v)} % du PIB`);
  draw("#mo-hprix", "prix", true, v => nf(v), v => `Prix : ${nf(v)} fois ceux de 1913`);
  const g = a => H.find(d => d.annee === a) || {}, p73 = g(1873).prix, p13 = g(1913).prix, p71 = g(1971).prix, pL = H.filter(d => d.prix).at(-1), pk = H.filter(d => d.annee >= 1939 && d.annee <= 1946 && d.monnaie).reduce((a, d) => d.monnaie > a.monnaie ? d : a);
  const an = (a, b, pa, pb) => 100 * (Math.pow(pb / pa, 1 / (b - a)) - 1);
  $("#mo-hist-txt").innerHTML = `<ul>
    <li><b>Sous l'étalon-or (1873-1913), les prix ont varié de ${sg(Math.round(an(1873, 1913, p73, p13) * 10) / 10)} % par an en moyenne</b> : ils sont presque identiques au début et à la fin. Mais la masse monétaire est passée de ${n0(g(1873).monnaie)} % à ${n0(g(1913).monnaie)} % du PIB : les banques créaient de la monnaie, l'or tenait seulement les prix.</li>
    <li><b>Depuis 1913, les prix ont été multipliés par environ ${n0(Math.round(pL.prix / 100) * 100)}</b> (en ${pL.annee}, en comptant en anciens francs : 1 euro vaut 655,957 anciens francs). L'essentiel de cette hausse a lieu pendant les guerres et sous Bretton Woods : les prix sont multipliés par ${n0(p71 / p13)} entre 1913 et 1971, puis par ${f1(pL.prix / p71)} depuis.</li>
    <li><b>Le pic de la Seconde Guerre mondiale</b> (${n0(pk.monnaie)} % du PIB en ${pk.annee}) vient de la monnaie créée pour payer la guerre puis l'occupation, alors que la production s'effondrait ; l'inflation des années suivantes la fait fondre (${n0(g(1950).monnaie)} % en 1950). Depuis 2008, la hausse vient du crédit et des rachats de dettes par la banque centrale, sans inflation forte jusqu'en 2021 : la monnaie nouvelle est allée surtout vers les prix des actifs (immobilier, actions).</li>
  </ul>`;
}

/* rendement exigé (MEDAF) : taux sans risque + bêta × prime de risque ; alpha = obtenu − exigé */
function capm() {
  if (!$("#mo-rf")) return;
  const rf = +$("#mo-rf").value, erp = +$("#mo-erp").value, be = +$("#mo-beta").value, ob = +$("#mo-obt").value;
  $("#mo-rf-v").textContent = f2(rf) + " %"; $("#mo-erp-v").textContent = f2(erp) + " pts"; $("#mo-beta-v").textContent = be.toLocaleString("fr-FR", { minimumFractionDigits: 1 }); $("#mo-obt-v").textContent = f1(ob) + " %";
  const ex = rf + be * erp, al = ob - ex, dbl = ex > 0 ? Math.log(2) / Math.log(1 + ex / 100) : null;
  const last = M.serie.at(-1), p5 = M.serie.slice(-5), gN = p5.reduce((a, x) => a + x.nominal, 0) / p5.length;
  const bar = (l, v, c) => `<div class="in-sbar"><span class="lab">${l}</span><span class="tr"><span style="width:${Math.max(0, Math.min(100, v * 5))}%;background:${c}"></span></span><b>${f1(v)} %</b><small></small></div>`;
  $("#mo-capm-out").innerHTML = bar("Taux sans risque (dette de l'État)", rf, "#64748b") + bar(`+ ${be.toLocaleString("fr-FR")} × prime de risque`, be * erp, "#93c5fd") + bar("= Rendement exigé", ex, "#2563eb") + bar("Rendement obtenu", ob, ob >= ex ? "#16a34a" : "#dc2626") +
    `<p class="in-verdict">Rendement exigé : <b>${f1(ex)} % par an</b>${dbl ? ` (le capital double en ${n0(dbl)} ans)` : ""}. Alpha : <b style="color:${al >= 0 ? "var(--pos)" : "var(--neg)"}">${sg(Math.round(al * 10) / 10)} point${Math.abs(al) >= 2 ? "s" : ""}</b> ${al > 0 ? "(surperformance)" : al < 0 ? "(sous-performance)" : ""}. À comparer à la croissance de l'économie française en valeur : ${f1(gN)} % par an en moyenne sur ${p5[0].annee}-${last.annee}.</p>`;
}

/* rendements réels du capital en France par période */
function rendements() {
  const { legend } = window.TH, P = M.rendements_periodes; if (!P || !$("#mo-rend")) return;
  const K = [["actions", "Actions (dividendes compris)", "#2563eb"], ["logement", "Logement (loyers compris)", "#f59e0b"], ["obligations", "Obligations d'État à long terme", "#16a34a"], ["monetaire", "Placements sans risque à court terme", "#94a3b8"]];
  const mx = Math.max(...P.flatMap(p => K.map(k => Math.abs(p[k[0]] || 0))));
  $("#mo-rend").innerHTML = `<div class="mo-rend">` + P.map(p => `<div class="mo-rend-p"><b>${p.l}</b><small class="muted">inflation ${f1(p.inflation)} %/an</small>${K.map(k => { const v = p[k[0]];
    return `<div class="mo-rend-r"><span class="mo-rend-t"><i class="${v < 0 ? "neg" : ""}" style="width:${(50 * Math.abs(v) / mx).toFixed(1)}%;background:${k[2]}"></i></span><em>${sg(v)} %</em></div>`; }).join("")}</div>`).join("") + `</div>`;
  legend("#mo-rend-legend", K.map(k => [k[1], k[2]]));
  const L = P.at(-1), g = M.serie.filter(x => x.annee >= 1950 && x.annee <= 2020), gr = g.reduce((a, x) => a + x.reel, 0) / g.length, a = P[1], b = P[2];
  $("#mo-rend-txt").innerHTML = `<ul>
    <li><b>Sur 1950-2020, les actions ont rapporté ${f1(L.actions)} % par an après inflation</b>, le logement ${f1(L.logement)} % (loyers compris, avant frais et impôts), les obligations d'État ${f1(L.obligations)} %, les placements sans risque à court terme ${f1(L.monetaire)} %. L'écart entre les actions et le sans risque, environ ${f1(L.actions - L.monetaire)} points, est la prime de risque effectivement obtenue sur la période.</li>
    <li><b>Le capital a rapporté plus que la croissance</b> : l'économie française a crû de ${f1(gr)} % par an en volume sur la même période. C'est l'inégalité « r > g » de Thomas Piketty : quand le rendement du capital dépasse la croissance, les patrimoines grossissent plus vite que les revenus du travail.</li>
    <li><b>Mais ce n'est pas une loi</b> : de 1950 à 1979, les placements sans risque ont rapporté ${f1(a.monetaire)} % et les obligations ${f1(a.obligations)} % par an après inflation. L'inflation et des taux bas, encadrés par l'État (le « circuit du Trésor », voir la partie 3), ont fait payer les détenteurs d'épargne et fondre les dettes, pendant les années de croissance les plus fortes. De 1980 à 2007, c'est l'inverse : taux élevés, inflation maîtrisée, ${f1(b.obligations)} % par an pour les obligations, et dettes qui gonflent.</li>
    <li><b>Dette et rendement du capital sont donc liés</b> : le taux de la dette publique est le plancher de tous les rendements. Dans une économie qui croît peu, un rendement élevé du capital fait grossir les dettes et les patrimoines plus vite que les revenus ; pour en sortir, l'histoire montre trois voies, déjà évoquées : la croissance, l'inflation avec des taux maintenus bas (« répression financière »), ou les pertes (défauts, faillites, krachs). Le niveau des taux n'est pas une loi de la nature : il dépend de la banque centrale, de la réglementation de l'épargne et des choix politiques.</li>
  </ul>
  <p class="muted" style="font-size:.78rem">Jordà, Knoll, Kuvshinov, Schularick et Taylor, « The Rate of Return on Everything, 1870-2015 », <i>Quarterly Journal of Economics</i> (2019), Macrohistory Database ; moyennes arithmétiques des rendements annuels réels (rendement nominal total déflaté par les prix à la consommation). Croissance : INSEE.</p>`;
}

function draw() {
  if (!M || !$("#mo-credit")) return;
  const { kpis, lineChart, legend, esc } = window.TH;
  const C = M.credit, S = M.serie, cL = C.at(-1), c50 = C.find(c => c.annee === 1950), last = S.at(-1);
  const t0 = S.find(s => s.taux != null);
  const per = M.periodes;
  kpis("#mo-kpis", [
    ["≈ 90 %", ["de la monnaie est créée par les banques", "quand elles accordent des crédits"], "Monnaie"],
    [f1(cL.credit) + " %", [`du PIB : crédits des banques aux ménages et aux entreprises (${cL.annee})`, `contre ${f1(c50.credit)} % en 1950`], "Crédit"],
    [sg(last.nominal) + " %", [`croissance du PIB en valeur en ${last.annee}`, `contre un taux d'intérêt de ${f2(last.taux)} % pour l'État à 10 ans`], "Croissance et taux"],
    ["Oui et non", ["la monnaie-dette n'oblige pas à elle seule à croître", "mais intérêts et épargne accumulée y poussent"], "En bref"],
  ]);
  lineChart($("#mo-credit"), C, [{ k: "credit", l: "Crédits des banques aux ménages et entreprises", c: "#2563eb" }, { k: "monnaie", l: "Monnaie détenue par le public", c: "#16a34a" }], { vfmt: v => f1(v) + " %", yfmt: v => v + " %", h: 280 });
  legend("#mo-credit-legend", [["Crédits des banques aux ménages et aux entreprises (% du PIB)", "#2563eb"], ["Monnaie détenue par le public : billets, comptes, livrets (% du PIB)", "#16a34a"]]);
  const c70 = C.find(c => c.annee === 1970), c00 = C.find(c => c.annee === 2000), c44 = C.find(c => c.annee === 1944) || {}, c13 = C.find(c => c.annee === 1913) || {};
  $("#mo-credit-txt").innerHTML = `<ul>
    <li><b>Depuis 1950, les deux courbes avancent ensemble</b> : la monnaie naît surtout du crédit aux ménages et aux entreprises. Quand les banques prêtent plus, il y a plus de monnaie (de ${n0(c50.monnaie)} % du PIB en 1950 à ${n0(cL.monnaie)} % en ${cL.annee}). C'est le bilan ci-dessus : ce que les banques ont prêté se retrouve, de l'autre côté, sous forme de dépôts.</li>
    <li><b>Avant 1945, ce n'était pas le cas</b> : la monnaie (${n0(c13.monnaie)} % du PIB en 1913) dépassait de loin le crédit bancaire, parce qu'elle était faite de pièces d'or et d'argent et de billets prêtés à l'État. Le pic de ${n0(c44.monnaie || 198)} % en 1944 est la monnaie créée pour financer la guerre et l'occupation : ce n'était pas du crédit aux entreprises, mais de la dette de l'État envers la Banque de France.</li>
    <li><b>L'écart actuel entre les deux courbes</b> vient des autres contreparties : la dette publique détenue par les banques et la banque centrale (les rachats de titres de 2015-2022), moins l'épargne longue et les fonds propres des banques.</li>
    <li><b>Le crédit privé augmente plus vite que l'économie</b> (de ${n0(c50.credit)} % du PIB en 1950 à ${n0(cL.credit)} % en ${cL.annee}) : c'est surtout le crédit immobilier des ménages (${n0(cL.menages)} % du PIB), qui suit la hausse des prix des logements (voir <a href="#logement">Logement</a>).</li>
  </ul>
  <p class="muted" style="font-size:.78rem">Jordà, Schularick et Taylor, Macrohistory Database : crédits des banques au secteur privé non financier, monnaie au sens large (M2 ou M3 selon les périodes), rapportés au PIB. Série arrêtée en ${cL.annee}.</p>`;
  partage();
  // M1, M2, M3 (BCE)
  const AG = M.agregats, aL = AG.at(-1), a99 = AG.find(a => a.annee === 1999), a07 = AG.find(a => a.annee === 2007), a21 = AG.find(a => a.annee === 2021), a23 = AG.find(a => a.annee === 2023);
  const { areaChart } = window.TH;
  areaChart($("#mo-m"), AG, ["billets", "depots_vue", "epargne_court", "titres"], { billets: "#16a34a", depots_vue: "#2563eb", epargne_court: "#93c5fd", titres: "#cbd5e1" },
    { billets: "Billets et pièces", depots_vue: "Dépôts à vue (comptes courants)", epargne_court: "Épargne à court terme (livrets, dépôts à terme ≤ 2 ans)", titres: "Titres monétaires (fonds monétaires, pensions, titres ≤ 2 ans)" }, { vfmt: v => n0(v) + " Md€", yfmt: v => n0(v / 1000) + " 000", h: 280 });
  legend("#mo-m-legend", [["M1 : billets", "#16a34a"], ["M1 : dépôts à vue", "#2563eb"], ["+ M2 : livrets, dépôts à terme", "#93c5fd"], ["+ M3 : titres monétaires", "#cbd5e1"]]);
  lineChart($("#mo-mpib"), AG.filter(a => a.m3_pib != null || a.annee >= 1990), [{ k: "m3_pib", l: "M3 en % du PIB", c: "#64748b" }, { k: "m1_pib", l: "M1 en % du PIB", c: "#2563eb" }, { k: "m3_croiss", l: "Croissance annuelle de M3", c: "#dc2626", dash: "4 3" }],
    { vfmt: v => f1(v) + " %", yfmt: v => v + " %", h: 280 });
  legend("#mo-mpib-legend", [["M3 en % du PIB", "#64748b"], ["M1 en % du PIB", "#2563eb"], ["Croissance annuelle de M3", "#dc2626", 1]]);
  const mx3 = AG.filter(a => a.m3_croiss != null && a.annee >= 2000).reduce((a, b) => b.m3_croiss > a.m3_croiss ? b : a);
  const mn3 = AG.filter(a => a.m3_croiss != null && a.annee >= 2000).reduce((a, b) => b.m3_croiss < a.m3_croiss ? b : a);
  $("#mo-m-txt").innerHTML = `<ul>
    <li><b>M1</b> = billets et pièces + dépôts à vue (l'argent des comptes courants) : ${n0(aL.m1)} milliards d'euros fin ${aL.annee}. <b>M2</b> ajoute l'épargne disponible à court terme (en France : Livret A, LDDS, livrets bancaires, comptes à terme de moins de 2 ans) : ${n0(aL.m2)} milliards. <b>M3</b> ajoute des placements très proches de la monnaie (fonds monétaires, titres à moins de 2 ans) : ${n0(aL.m3)} milliards, soit ${n0(aL.m3_pib)} % du PIB de la zone euro.</li>
    <li><b>Les billets ne sont qu'une petite partie</b> : ${n0(100 * aL.billets / aL.m3)} % de M3. Tout le reste est de la monnaie de banque, créée par le crédit.</li>
    <li><b>La masse monétaire grossit plus vite que l'économie</b> : M3 est passée de ${n0(a99.m3)} milliards en 1999 à ${n0(aL.m3)} en ${aL.annee}, soit ×${f1(aL.m3 / a99.m3)}, quand le PIB de la zone euro était multiplié par ${f1(aL.pib / a99.pib)}. C'est surtout M1 qui a gonflé : avec des taux à zéro de 2015 à 2021, garder son argent sur un compte courant ne coûtait rien (M1 : ${n0(a07.m1_pib)} % du PIB en 2007, ${n0(a21.m1_pib)} % en 2021).</li>
    <li><b>Quand les taux remontent, la monnaie change de forme</b> : en 2023, l'argent a quitté les comptes courants pour les comptes à terme et les livrets mieux rémunérés (M1 : ${n0(a23.m1)} milliards fin 2023 contre ${n0(a21.m1)} fin 2021). La croissance de M3 a varié de ${f1(mn3.m3_croiss)} % (${mn3.annee}) à ${f1(mx3.m3_croiss)} % (${mx3.annee}).</li>
    <li><b>La masse monétaire n'explique pas tout de l'inflation</b> : de 2009 à 2019, M3 a progressé sans faire monter les prix à la consommation (l'argent est allé vers l'immobilier et les actifs financiers) ; en 2021-2022, l'inflation est surtout venue de l'énergie, même si la forte création monétaire de 2020-2021 y a contribué.</li>
  </ul>
  <p class="muted" style="font-size:.78rem">BCE, statistiques des bilans des institutions financières monétaires (BSI), agrégats de la zone euro corrigés des variations saisonnières, encours de fin décembre ; données jusqu'en ${M.agregats_dernier_mois.replace("-", "/")}. Avant 1999, reconstitution par la BCE. PIB : Eurostat, zone euro à 20 pays (depuis 1995).</p>`;
  lineChart($("#mo-rg"), S, [{ k: "nominal", l: "Croissance du PIB en valeur", c: "#2563eb" }, { k: "taux", l: "Taux d'intérêt à 10 ans de l'État", c: "#dc2626" }, { k: "reel", l: "dont croissance réelle (volume)", c: "#2563eb", dash: "3 3" }],
    { vfmt: v => f1(v) + " %", yfmt: v => v + " %", h: 280 });
  legend("#mo-rg-legend", [["Croissance du PIB en valeur (réelle + prix)", "#2563eb"], ["dont croissance réelle", "#2563eb", 1], ["Taux d'intérêt à 10 ans de l'État", "#dc2626"]]);
  $("#mo-periodes").innerHTML = `<div class="in-dep-row in-dep-head mo-per"><span>Période</span><span>Croissance en valeur / taux à 10 ans (moyennes annuelles)</span><span class="num">Effet sur les dettes</span></div>` +
    per.filter(p => p.taux != null).map(p => { const ok = p.nominal >= p.taux, mx = 40;
      return `<div class="in-dep-row mo-per"><span class="lab">${p.l}</span><span class="tr in-two"><span style="width:${(100 * p.nominal / mx).toFixed(1)}%;background:#2563eb"></span><b>${f1(p.nominal)} %</b><span style="width:${(100 * p.taux / mx).toFixed(1)}%;background:#dc2626"></span><b>${f1(p.taux)} %</b></span>
        <span class="num" style="color:${ok ? "var(--pos)" : "var(--neg)"}"><b>${ok ? "elles fondent" : "boule de neige"}</b><br><small class="muted">écart ${sg(Math.round(10 * (p.nominal - p.taux)) / 10)} point${Math.abs(p.nominal - p.taux) >= 2 ? "s" : ""}</small></span></div>`; }).join("") +
    `<p class="muted" style="font-size:.78rem;margin:4px 0 0">INSEE, PIB en valeur et en volume (comptes nationaux base 2020) ; taux de rendement des emprunts d'État à long terme : Eurostat depuis 1970, Macrohistory Database avant. Le taux des nouveaux emprunts n'est pas le taux moyen payé sur toute la dette, qui suit avec retard.</p>`;
  drawInfl(); mini(); snow(); capm(); rendements(); hist(); tauxBce(); target(); stepper(); bale(); stag(); futur(); fpresets(); credit();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
