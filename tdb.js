/* Tableau de bord de l'économie : flux entre secteurs (Sankey), monnaie et crédit, position dans les cycles, marchés */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const n0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => v == null ? "–" : v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }), sg = v => (v > 0 ? "+" : v < 0 ? "−" : "") + f1(Math.abs(v));
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"], mois = m => MOIS[+m.slice(5, 7) - 1] + " " + m.slice(0, 4);
let T = null, MC = null, CL = null, MO = null;
async function init() {
  if (!$("#tdb-sankey")) return;
  if (!window.TH || !window.d3 || !d3.sankey) { setTimeout(init, 150); return; }
  const j = u => fetch(u, { cache: "no-cache" }).then(r => r.json());
  try { [T, MC, CL, MO] = await Promise.all([j("data/tableau_eco.json"), j("data/monnaie_credit.json"), j("data/climats.json"), j("data/monnaie.json")]); } catch (e) { return; }
  const sm = $("#tdb-per"); if (sm) sm.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; sm.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); marches(); };
  draw(); addEventListener("resize", () => setTimeout(draw, 150)); addEventListener("panel:show", () => setTimeout(draw, 100));
}
function draw() { if (!T || !$("#tdb-sankey").clientWidth) return; for (const f of [kpis, sankey, monnaie, cycle, marches]) { try { f(); } catch (e) { console.error("tdb", f.name, e); } } }

function climat() {
  const Q = CL.actualite.trimestres.filter(q => q.ga != null), I = CL.actualite.inflation;
  const inflQ = t => { const y = +t.slice(0, 4), q = +t.slice(6); const ms = [1, 2, 3].map(k => `${y}-${String(3 * (q - 1) + k).padStart(2, "0")}`); const v = I.filter(r => ms.includes(r.m)).map(r => r.v); return v.length ? v.reduce((a, b) => a + b) / v.length : null; };
  return Q.map((q, i) => { const prev = Q.slice(Math.max(0, i - 40), i).map(x => x.ga).sort((a, b) => a - b), med = prev.length >= 12 ? prev[Math.floor(prev.length / 2)] : null;
    const inf = inflQ(q.t), inf4 = i >= 4 ? inflQ(Q[i - 4].t) : null;
    const c = med == null || inf == null || inf4 == null ? null : (q.ga >= med ? (inf >= inf4 ? "ci" : "cd") : (inf >= inf4 ? "ri" : "rd"));
    return { t: q.t, ga: q.ga, med, inf, inf4, c }; }).filter(r => r.c);
}
const CLI = { ci: ["Croissance inflationniste", "#16a34a"], cd: ["Croissance déflationniste", "#2563eb"], ri: ["Récession inflationniste", "#dc2626"], rd: ["Récession déflationniste", "#ca8a04"] };

function kpis() {
  const Q = CL.actualite.trimestres.at(-1), I = CL.actualite.inflation.at(-1), dep = MO.taux_bce.depot.at(-1)[1], M = T.marches.filter(r => r.oat != null).at(-1);
  const B = MC.base, b1 = B.at(-1), b0 = B.at(-2), N = MC.nouveaux.filter(r => r.mois === 12).at(-1);
  window.TH.kpis("#tdb-kpis", [
    [sg(Q.ga) + " %", `croissance sur un an (${Q.t.replace("-Q", ", T")})`, "PIB en volume, France, glissement annuel"],
    [f1(I.v) + " %", `inflation sur un an (${mois(I.m)})`, "Prix à la consommation harmonisés, France"],
    [f1(dep) + " %", "taux de dépôt de la BCE", "Ce que la BCE paie sur les réserves des banques"],
    [f1(M.oat) + " %", `l'État emprunte à 10 ans (${mois(M.m)})`, "Taux des obligations d'État à 10 ans"],
    [sg(100 * (b1.m3 / b0.m3 - 1)) + " %", `croissance de M3 (${b1.annee}, moyenne)`, "Masse monétaire large de la zone euro"],
    [n0(N.entreprises + N.habitat + N.conso + N.autres_menages) + " Md€", `crédits nouveaux en ${N.annee}`, "Crédits accordés par les banques françaises dans l'année"],
  ]);
}

function sankey() {
  const el = $("#tdb-sankey"), F = T.flux, w = Math.max(340, el.clientWidth), h = w < 600 ? 520 : 460;
  const COL = { "Ménages": "#0ea5e9", "Entreprises": "#2563eb", "Administrations": "#7c3aed", "Étranger": "#94a3b8", "Banques (crédits nouveaux)": "#f59e0b", "Prêteurs": "#f59e0b" };
  const ids = new Map(); const node = (n, cote) => { const k = cote + ":" + n; if (!ids.has(k)) ids.set(k, { id: k, nom: n, cote }); return k; };
  const links = F.map(f => ({ source: node(f.de, "L"), target: node(f.vers, "R"), value: f.v, quoi: f.quoi }));
  const nodes = [...ids.values()];
  const sk = d3.sankey().nodeId(d => d.id).nodeWidth(14).nodePadding(w < 600 ? 10 : 16).extent([[w < 600 ? 90 : 150, 8], [w - (w < 600 ? 90 : 150), h - 8]]);
  const G = sk({ nodes: nodes.map(d => ({ ...d })), links: links.map(d => ({ ...d })) });
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").selectAll("path").data(G.links).join("path").attr("d", d3.sankeyLinkHorizontal()).attr("fill", "none")
    .attr("stroke", d => COL[d.source.nom] || "#999").attr("stroke-opacity", .38).attr("stroke-width", d => Math.max(1, d.width))
    .on("pointermove", (ev, d) => window.TH.showTip(`<b>${d.quoi}</b><br>${d.source.nom} → ${d.target.nom} : ${n0(d.value)} Md€`, ev)).on("pointerleave", () => window.TH.hideTip());
  const g = svg.append("g").selectAll("g").data(G.nodes).join("g");
  g.append("rect").attr("x", d => d.x0).attr("y", d => d.y0).attr("width", d => d.x1 - d.x0).attr("height", d => Math.max(1, d.y1 - d.y0)).attr("fill", d => COL[d.nom] || "#999");
  g.append("text").attr("x", d => d.cote === "L" ? d.x0 - 6 : d.x1 + 6).attr("y", d => (d.y0 + d.y1) / 2).attr("dy", "0.35em").attr("text-anchor", d => d.cote === "L" ? "end" : "start")
    .attr("font-size", w < 600 ? 10 : 12).attr("fill", "var(--ink)").text(d => `${d.nom} ${n0(d.value)}`);
  svg.append("text").attr("x", 4).attr("y", 12).attr("font-size", 11).attr("fill", "var(--muted)").text("Qui paie");
  svg.append("text").attr("x", w - 4).attr("y", 12).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "var(--muted)").text("Qui reçoit");
  el.replaceChildren(svg.node());
  const v = (a, b, q) => (F.find(f => f.de === a && f.vers === b && (!q || f.quoi.startsWith(q))) || {}).v || 0;
  $("#tdb-sankey-txt").innerHTML = `<ul>
    <li><b>Le grand circuit</b> (France, ${T.annee_flux}, milliards d'euros) : les entreprises versent ${n0(v("Entreprises", "Ménages", "Salaires"))} de salaires aux ménages, qui leur reviennent en grande partie par la consommation (${n0(v("Ménages", "Entreprises", "Consommation"))}). Les administrations prélèvent sur les ménages (impôts ${n0(v("Ménages", "Administrations", "Impôts"))}, cotisations ${n0(v("Ménages", "Administrations", "Cotisations"))}) et sur les entreprises (TVA et impôts sur la production ${n0(v("Entreprises", "Administrations", "Impôts sur la production"))}), et reversent aux ménages ${n0(v("Administrations", "Ménages", "Retraites"))} de prestations et ${n0(v("Administrations", "Ménages", "Salaires"))} de salaires publics.</li>
    <li><b>L'étranger</b> achète pour ${n0(v("Étranger", "Entreprises"))} d'exportations et nous vend pour ${n0(v("Entreprises", "Étranger"))} d'importations : les deux se compensent presque.</li>
    <li><b>Les banques</b> injectent de la monnaie nouvelle par le crédit : ${n0(v("Banques (crédits nouveaux)", "Entreprises"))} de crédits nouveaux aux entreprises et ${n0(v("Banques (crédits nouveaux)", "Ménages"))} aux ménages en ${T.credits_annee}. C'est un montant brut : une grande partie rembourse d'anciens crédits, et la monnaie en circulation n'augmente que de la différence (voir <a href="#monnaie" data-to="mo-2-5">Monnaie, 2.6</a>).</li>
    <li><b>Comment lire</b> : ce ne sont pas tous les flux, mais les plus gros. Les montants viennent des comptes nationaux ; ils se recoupent mal à l'euro près (la consommation comprend la TVA et les produits importés, les revenus de la propriété viennent aussi de l'État et de l'étranger). Détails dans <a href="#pib">Le PIB</a> et <a href="#argent-public">Argent public</a>.</li>
  </ul>`;
}

function monnaie() {
  const B = MC.base, C = MC.credits, rows = [];
  B.forEach((b, i) => { if (!i) return; const p = B[i - 1], c = C.find(x => x.annee === b.annee), cp = C.find(x => x.annee === b.annee - 1);
    const tot = x => x ? x.habitat + x.conso + x.autres_menages + x.entreprises + x.etat : null;
    rows.push({ annee: b.annee, m3: 100 * (b.m3 / p.m3 - 1), m1: 100 * (b.m1 / p.m1 - 1), cr: c && cp ? 100 * (tot(c) / tot(cp) - 1) : null }); });
  const S = [{ k: "m3", l: "M3, zone euro", c: "#16a34a" }, { k: "m1", l: "M1, zone euro", c: "#0ea5e9" }, { k: "cr", l: "Crédits des banques françaises (encours)", c: "#2563eb", dash: "5 3" }];
  window.TH.lineChart($("#tdb-mon"), rows, S, { h: 240, yfmt: v => v + " %", vfmt: v => sg(v) + " %", xticks: 8 });
  window.TH.legend("#tdb-mon-legend", S.map(x => [x.l, x.c, !!x.dash]));
  const el = $("#tdb-cred"), R = MC.nouveaux, K = [["entreprises", "Entreprises", "#2563eb"], ["habitat", "Logement", "#f59e0b"], ["conso", "Consommation", "#db2777"], ["autres_menages", "Autres", "#94a3b8"]];
  const w = Math.max(300, el.clientWidth), h = 240, m = { t: 10, r: 8, b: 24, l: 44 }, tot = d => K.reduce((s, [k]) => s + d[k], 0);
  const x = d3.scaleBand(R.map(d => d.annee), [m.l, w - m.r]).padding(.18), y = d3.scaleLinear([0, d3.max(R, tot)], [h - m.b, m.t]).nice();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(5)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  R.forEach(d => { let c0 = 0; K.forEach(([k, , c]) => { svg.append("rect").attr("x", x(d.annee)).attr("width", x.bandwidth()).attr("y", y(c0 + d[k])).attr("height", y(c0) - y(c0 + d[k])).attr("fill", c).attr("opacity", d.mois < 12 ? .45 : .9); c0 += d[k]; }); });
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickValues(R.map(d => d.annee).filter(a => a % 4 === 0)).tickSizeOuter(0));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(n0)).call(g => g.select(".domain").remove());
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const i = Math.floor((d3.pointer(ev)[0] - m.l) / x.step()), d = R[Math.max(0, Math.min(R.length - 1, i))]; window.TH.showTip(`<b>${d.annee}</b>${d.mois < 12 ? ` (${d.mois} mois)` : ""}` + K.map(([k, l, c]) => `<br><span style="color:${c}">■</span> ${l} : ${n0(d[k])} Md€`).join(""), ev); })
    .on("pointerleave", () => window.TH.hideTip());
  el.replaceChildren(svg.node());
  window.TH.legend("#tdb-cred-legend", K.map(([, l, c]) => [l, c]));
  const L = rows.at(-1), pic = rows.filter(r => r.annee >= 2019).reduce((a, r) => r.m3 > a.m3 ? r : a);
  $("#tdb-mon-txt").innerHTML = `La monnaie au sens large (M3) a progressé de ${sg(L.m3)} % en ${L.annee} (moyenne annuelle), après un pic de ${sg(pic.m3)} % en ${pic.annee}, quand les crédits garantis et les rachats de la BCE ont gonflé les dépôts pendant le Covid. Les crédits des banques françaises ont progressé de ${sg(L.cr)} %. Une monnaie qui croît plus vite que la production en valeur alimente, selon les périodes, les prix à la consommation ou ceux des actifs (<a href="#monnaie" data-to="mo-ouva">Monnaie, 2.6</a>). La dernière année des crédits nouveaux, incomplète, est en couleurs pâles.`;
}

function cycle() {
  const P = climat().slice(-8), el = $("#tdb-gave"); if (!P.length) return;
  const w = Math.max(300, el.clientWidth), h = 260, m = { t: 14, r: 12, b: 34, l: 44 };
  const xs = P.map(p => p.ga).concat(P.map(p => p.med)), ys = P.map(p => p.inf);
  const x = d3.scaleLinear([Math.min(...xs) - .5, Math.max(...xs) + .5], [m.l, w - m.r]), y = d3.scaleLinear([Math.min(0, Math.min(...ys) - .5), Math.max(...ys) + .5], [h - m.b, m.t]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(5)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  const med = P.at(-1).med; svg.append("line").attr("x1", x(med)).attr("x2", x(med)).attr("y1", m.t).attr("y2", h - m.b).attr("stroke", "var(--muted)").attr("stroke-dasharray", "4 3");
  svg.append("text").attr("x", x(med) + 4).attr("y", m.t + 10).attr("font-size", 10).attr("fill", "var(--muted)").text("tendance de la croissance");
  svg.append("path").attr("fill", "none").attr("stroke", "var(--muted)").attr("stroke-width", 1.2).attr("d", d3.line().x(p => x(p.ga)).y(p => y(p.inf))(P));
  svg.append("g").selectAll("circle").data(P).join("circle").attr("cx", p => x(p.ga)).attr("cy", p => y(p.inf)).attr("r", (p, i) => i === P.length - 1 ? 7 : 4.5).attr("fill", p => CLI[p.c][1]).attr("stroke", "var(--surface)")
    .on("pointermove", (ev, p) => window.TH.showTip(`<b>${p.t.replace("-Q", ", T")}</b><br>Croissance sur un an : ${sg(p.ga)} % (tendance ${sg(p.med)} %)<br>Inflation : ${f1(p.inf)} % (un an plus tôt : ${f1(p.inf4)} %)<br><b style="color:${CLI[p.c][1]}">${CLI[p.c][0]}</b>`, ev)).on("pointerleave", () => window.TH.hideTip());
  svg.append("g").selectAll("text.l").data(P).join("text").attr("x", p => x(p.ga) + 7).attr("y", p => y(p.inf) - 6).attr("font-size", 9).attr("fill", "var(--muted)").text((p, i) => i === 0 || i === P.length - 1 ? p.t.replace("-Q", " T") : "");
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(5).tickFormat(v => v + " %"));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(v => v + " %")).call(g => g.select(".domain").remove());
  svg.append("text").attr("x", w - m.r).attr("y", h - 4).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "var(--muted)").text("croissance du PIB sur un an →");
  svg.append("text").attr("x", 4).attr("y", m.t - 2).attr("font-size", 10).attr("fill", "var(--muted)").text("↑ inflation");
  el.replaceChildren(svg.node());
  const L = P.at(-1), [nom, col] = CLI[L.c];
  const GAG = { ci: "les actions et les matières premières", cd: "les actions et les obligations", ri: "l'or et les matières premières", rd: "les obligations d'État et les liquidités" };
  $("#tdb-cycle-txt").innerHTML = `<p style="margin-top:0"><b>Le climat du moment (grille de Gave)</b> : au ${(q => q === "1" ? "1er" : q + "e")(L.t.slice(6))} trimestre ${L.t.slice(0, 4)}, la croissance sur un an (${sg(L.ga)} %) est ${L.ga >= L.med ? "au-dessus" : "au-dessous"} de sa tendance des dix dernières années (${sg(L.med)} %), et l'inflation (${f1(L.inf)} %) ${L.inf >= L.inf4 ? "accélère" : "ralentit"} par rapport à un an plus tôt (${f1(L.inf4)} %). Soit une <b style="color:${col}">${nom.toLowerCase()}</b>.</p>
    <p>Dans ce climat, ce sont en général ${GAG[L.c]} qui résistent le mieux, en tendance et sur longue période (<a href="#monnaie" data-to="mo-9-4">Monnaie, 9.4</a>) ; ce n'est pas une règle à chaque trimestre.</p>
    <p><b>La vague longue (Kondratiev)</b> : la phase de baisse des taux et de l'inflation de 1981 à 2020 s'est achevée avec le retour de l'inflation en 2021-2022 et la remontée des taux longs. Pour les tenants de la théorie, une nouvelle phase de hausse commence, portée par l'intelligence artificielle et la transition énergétique ; d'autres n'y voient qu'un choc passager (<a href="#monnaie" data-to="mo-6-5">Monnaie, 7.3</a>).</p>
    <p class="muted" style="font-size:.8rem;margin-bottom:0">Méthode : croissance du PIB en volume sur un an, comparée à sa médiane des 40 trimestres précédents ; inflation moyenne du trimestre, comparée à celle du même trimestre un an plus tôt (option « mixte » de <a href="#monnaie" data-to="mo-6-4">Monnaie, 7.4</a>). France, Eurostat.</p>`;
}

function mline(el, R, S, yfmt, vfmt) {
  const w = Math.max(300, el.clientWidth), h = 240, m = { t: 10, r: 10, b: 24, l: 44 }, D = R.map(r => ({ ...r, t: new Date(+r.m.slice(0, 4), +r.m.slice(5, 7) - 1, 15) }));
  const x = d3.scaleTime(d3.extent(D, d => d.t), [m.l, w - m.r]), vs = D.flatMap(d => S.map(s => d[s.k])).filter(v => v != null);
  const y = d3.scaleLinear([Math.min(0, d3.min(vs)), d3.max(vs)], [h - m.b, m.t]).nice();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(5)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  S.forEach(s => svg.append("path").attr("fill", "none").attr("stroke", s.c).attr("stroke-width", 2).attr("stroke-dasharray", s.dash || null).attr("d", d3.line().defined(d => d[s.k] != null).x(d => x(d.t)).y(d => y(d[s.k]))(D)));
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).ticks(w < 500 ? 4 : 7).tickFormat(d3.timeFormat("%Y")));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(yfmt)).call(g => g.select(".domain").remove());
  const bis = d3.bisector(d => d.t).center;
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const d = D[bis(D, x.invert(d3.pointer(ev)[0]))]; window.TH.showTip(`<b>${mois(d.m)}</b>` + S.filter(s => d[s.k] != null).map(s => `<br><span style="color:${s.c}">■</span> ${s.l} : ${vfmt(d[s.k])}`).join(""), ev); }).on("pointerleave", () => window.TH.hideTip());
  el.replaceChildren(svg.node());
}
function marches() {
  const per = +($("#tdb-per [aria-pressed='true']")?.dataset.p || 10), M = T.marches, last = M.at(-1).m, y0 = +last.slice(0, 4) - per;
  const R = M.filter(r => +r.m.slice(0, 4) > y0 || per === 99);
  const a0 = R.find(r => r.actions != null).actions, o0 = R.find(r => r.or != null).or;
  const A = R.map(r => ({ m: r.m, actions: r.actions != null ? 100 * r.actions / a0 : null, or: r.or != null ? 100 * r.or / o0 : null }));
  const SA = [{ k: "actions", l: "Actions de la zone euro (Euro Stoxx)", c: "#2563eb" }, { k: "or", l: "Or, en euros", c: "#ca8a04" }];
  mline($("#tdb-actifs"), A, SA, v => n0(v), v => n0(v));
  window.TH.legend("#tdb-actifs-legend", SA.map(s => [s.l, s.c]));
  const ST = [{ k: "bce", l: "Taux de dépôt de la BCE", c: "#7c3aed" }, { k: "oat", l: "État français à 10 ans", c: "#2563eb" }, { k: "bund", l: "État allemand à 10 ans", c: "#334155", dash: "4 3" }];
  mline($("#tdb-taux"), R, ST, v => v + " %", v => f1(v) + " %");
  window.TH.legend("#tdb-taux-legend", ST.map(s => [s.l, s.c, !!s.dash]));
  const val = (k, mAgo) => { const L = M.filter(r => r[k] != null), z = L.at(-1), idx = L.findIndex(r => r.m === z.m), p = L[idx - mAgo]; return p ? 100 * (z[k] / p[k] - 1) : null; };
  const lvl = k => M.filter(r => r[k] != null).at(-1);
  const row = (l, k) => `<tr><td>${l}</td><td class="num">${sg(val(k, 12))} %</td><td class="num">${sg(val(k, 60))} %</td><td class="num">${sg(val(k, 120))} %</td></tr>`;
  $("#tdb-perf").innerHTML = `<table class="cmp-t"><thead><tr><th>Évolution du prix</th><th>Sur 1 an</th><th>Sur 5 ans</th><th>Sur 10 ans</th></tr></thead><tbody>${row("Actions de la zone euro (Euro Stoxx, hors dividendes)", "actions")}${row("Or, en euros", "or")}</tbody></table>`;
  const o = lvl("oat"), a = lvl("actions"), g = lvl("or");
  $("#tdb-marches-txt").innerHTML = `Derniers points : indice Euro Stoxx en ${mois(a.m)}, or en ${mois(g.m)}, taux à 10 ans en ${mois(o.m)} (France ${f1(o.oat)} %, Allemagne ${f1(o.bund)} %). L'indice d'actions ne compte pas les dividendes, qui ajoutent environ 2 à 3 % par an ; l'or ne rapporte rien en lui-même, il protège surtout dans les climats d'inflation qui accélère et de crise. Quand les taux longs montent, le prix des obligations déjà émises baisse (<a href="#monnaie" data-to="mo-4-4">Monnaie, 4.4</a>).`;
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
