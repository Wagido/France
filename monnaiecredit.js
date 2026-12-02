/* Monnaie, partie 2 : billets, réserves et masses monétaires (2.1), taux de la BCE (2.3), fonds propres et réserves (2.5),
   crédits des banques françaises par destination (2.6). Données : data/monnaie_credit.json (BCE) et data/monnaie.json */
(() => {
"use strict";
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const n0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }), f2 = v => v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let D = null, T = null;
async function init() {
  if (!$("#mo-base")) return;
  if (!window.TH || !window.d3) { setTimeout(init, 150); return; }
  try { [D, T] = await Promise.all([fetch("data/monnaie_credit.json", { cache: "no-cache" }).then(r => r.json()), fetch("data/monnaie.json", { cache: "no-cache" }).then(r => r.json()).catch(() => null)]); } catch (e) { return; }
  const sm = $("#mo-cr-mode"); if (sm) sm.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; sm.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); credits(); };
  draw(); addEventListener("resize", () => setTimeout(draw, 150)); addEventListener("panel:show", () => setTimeout(draw, 100));
}
function draw() { if (!D || !$("#mo-base").clientWidth) return; try { base(); taux(); fonds(); credits(); } catch (e) { console.error("monnaiecredit", e); } }

function base() {
  const { lineChart, legend } = window.TH, B = D.base, L = B.at(-1);
  const S = [{ k: "m3", l: "M3 : toute la monnaie du public", c: "#16a34a" }, { k: "m1", l: "M1 : billets + comptes courants", c: "#0ea5e9" }, { k: "reserves", l: "Réserves des banques à la banque centrale", c: "#7c3aed" }, { k: "billets", l: "Billets en circulation", c: "#f59e0b" }];
  lineChart($("#mo-base"), B, S, { h: 260, yfmt: v => n0(v), vfmt: v => n0(v) + " Md€", xticks: 9 });
  legend("#mo-base-legend", S.map(x => [x.l, x.c]));
  $("#mo-mtab-m1").textContent = n0(L.m1) + " Md€"; $("#mo-mtab-m2").textContent = n0(L.m2) + " Md€"; $("#mo-mtab-m3").textContent = n0(L.m3) + " Md€"; $("#mo-mtab-r").textContent = n0(L.reserves) + " Md€";
  const p08 = B.find(r => r.annee === 2008), pic = B.reduce((a, r) => r.reserves > a.reserves ? r : a);
  $("#mo-base-txt").innerHTML = `Zone euro, moyenne de l'année ${L.annee} (BCE). Les billets ne font que ${n0(100 * L.billets / L.m3)} % de M3 : <b>plus de neuf euros sur dix sont de la monnaie scripturale</b>, créée par les banques. Les réserves des banques (${n0(L.reserves)} milliards) n'entrent pas dans M3 ; elles ont explosé avec les rachats de dettes par la banque centrale (de ${n0(p08.reserves)} milliards en 2008 à ${n0(pic.reserves)} milliards en ${pic.annee}), puis reculent depuis que ces rachats ont cessé, sans que M3 baisse : preuve que la monnaie du public ne se déduit pas mécaniquement des réserves.`;
}
function taux() {
  const tb = T && T.taux_bce; if (!tb) return;
  $$(".mo-tx-dep").forEach(e => e.textContent = f2(tb.depot.at(-1)[1]) + " %"); $$(".mo-tx-refi").forEach(e => e.textContent = f2(tb.refi.at(-1)[1]) + " %"); if (tb.pret_marginal) $$(".mo-tx-mlf").forEach(e => e.textContent = f2(tb.pret_marginal.at(-1)[1]) + " %");
  const mk = tb.marche || {}, MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const mm = a => a && a.length ? f2(a.at(-1)[1]) + " % (moyenne de " + MOIS[+a.at(-1)[0].slice(5, 7) - 1] + " " + a.at(-1)[0].slice(0, 4) + ")" : "";
  $$(".mo-tx-estr").forEach(e => e.textContent = mm(mk.jour)); $$(".mo-tx-eur").forEach(e => e.textContent = mm(mk.euribor3m));
}
function fonds() {
  const F = D.banques.FR.at(-1), Z = D.banques.ZE.at(-1), R = D.base.at(-1);
  $$(".mo-fp-actif").forEach(e => e.textContent = n0(F.actif)); $$(".mo-fp-fp").forEach(e => e.textContent = n0(F.fonds_propres)); $$(".mo-fp-pc").forEach(e => e.textContent = f1(100 * F.fonds_propres / F.actif));
  $$(".mo-fp-res").forEach(e => e.textContent = n0(R.reserves)); $$(".mo-fp-fpze").forEach(e => e.textContent = n0(Z.fonds_propres));
  window.TH.bars($("#mo-fp-g"), [
    { l: `Banques de la zone euro : bilan total (${Z.annee})`, v: Z.actif, t: n0(Z.actif) + " Md€", c: "#94a3b8" },
    { l: "dont réserves à la banque centrale (actif)", v: R.reserves, t: n0(R.reserves) + " Md€", c: "#7c3aed" },
    { l: "Fonds propres (passif)", v: Z.fonds_propres, t: n0(Z.fonds_propres) + " Md€", c: "#16a34a" },
  ]);
}
/* durée des crédits : encours, crédits nouveaux de l'année, et durée initiale des crédits aux entreprises */
function creditsDuree() {
  const el = $("#mo-cr-duree"); if (!el || !D.duree_entreprises) return;
  const N = D.nouveaux.filter(r => r.mois === 12).at(-1), E = D.credits.at(-1), U = D.duree_entreprises.at(-1);
  const ut = U.moins_1an + U.de_1_a_5ans + U.plus_5ans, pc = v => n0(100 * v / ut) + " %";
  const ligne = (nom, enc, nv, typ) => `<tr><td><b>${nom}</b></td><td>${n0(enc)} Md€</td><td>${n0(nv)} Md€</td><td>${(enc / nv).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ans</td><td>${typ}</td></tr>`;
  el.innerHTML = `<h4 style="margin:14px 0 4px">Des crédits de durées très différentes</h4>
  <div class="table-scroll"><table class="cmp-t ro-t">
    <thead><tr><th>Crédits</th><th>Encours (${D.credits_mois.split("-").reverse().join("/")})</th><th>Accordés en ${N.annee}</th><th>Encours ÷ crédits de l'année</th><th>Durée typique à l'origine</th></tr></thead>
    <tbody>
      ${ligne("Entreprises", E.entreprises, N.entreprises, `de quelques jours (découvert, trésorerie) à plus de 10 ans (investissement) ; dans l'encours de ${D.credits_mois.split("-").reverse().join("/")} : ${pc(U.moins_1an)} à moins d'un an, ${pc(U.de_1_a_5ans)} de 1 à 5 ans, ${pc(U.plus_5ans)} à plus de 5 ans`)}
      ${ligne("Ménages : logement", E.habitat, N.habitat, "20 à 25 ans le plus souvent (25 ans au plus depuis 2022, règle du Haut Conseil de stabilité financière)")}
      ${ligne("Ménages : consommation", E.conso, N.conso, "de quelques mois (crédit renouvelable) à quelques années (prêt auto, travaux)")}
    </tbody></table></div>
  <p class="muted" style="font-size:.84rem;margin:4px 0 0"><b>Comment lire</b> : la colonne « encours ÷ crédits de l'année » dit en combien d'années les banques prêtent l'équivalent de tout l'encours. Elle est courte pour les entreprises, parce qu'une grande partie de leurs crédits sont des lignes de trésorerie de quelques semaines ou mois, renouvelées sans cesse : ces montants créent de la monnaie, qui disparaît presque aussitôt. Elle est plus longue pour le logement, mais bien moins que 20 ans : un crédit immobilier se rembourse un peu chaque mois, beaucoup sont remboursés par avance à la revente du logement, et les renégociations comptent comme des crédits nouveaux. <b>C'est pour cela que les deux vues du graphique ne racontent pas la même histoire</b> : chaque année, les entreprises reçoivent bien plus de crédits nouveaux, mais les crédits immobiliers, longs, restent dans les comptes et pèsent presque autant que ceux des entreprises dans la monnaie existante.</p>
  <p class="muted" style="font-size:.78rem;margin:4px 0 0">Source : BCE, statistiques de bilan des banques françaises (encours, et durée initiale des crédits aux entreprises) et de taux d'intérêt (montants accordés). La BCE ne publie pas la durée des crédits aux ménages français dans ces séries ; la durée typique vient des règles du Haut Conseil de stabilité financière.</p>`;
}
function credits() {
  const el = $("#mo-cr"), nouv = (document.querySelector('#mo-cr-mode [aria-pressed="true"]')?.dataset.m || "nouv") === "nouv";
  const K = nouv ? [["entreprises", "Entreprises", "#2563eb"], ["habitat", "Ménages : logement", "#f59e0b"], ["conso", "Ménages : consommation", "#db2777"], ["autres_menages", "Ménages : autres", "#94a3b8"]]
    : [["entreprises", "Entreprises", "#2563eb"], ["habitat", "Ménages : logement", "#f59e0b"], ["conso", "Ménages : consommation", "#db2777"], ["autres_menages", "Ménages : autres", "#94a3b8"], ["etat", "Administrations publiques", "#16a34a"]];
  const R = (nouv ? D.nouveaux : D.credits).map(r => ({ ...r }));
  const w = Math.max(320, el.clientWidth), h = 280, m = { t: 12, r: 10, b: 26, l: 52 };
  const x = d3.scaleBand(R.map(d => d.annee), [m.l, w - m.r]).padding(.18), tot = d => K.reduce((s, [k]) => s + (d[k] || 0), 0);
  const y = d3.scaleLinear([0, d3.max(R, tot)], [h - m.b, m.t]).nice();
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("g").attr("class", "grid").selectAll("line").data(y.ticks(6)).join("line").attr("x1", m.l).attr("x2", w - m.r).attr("y1", y).attr("y2", y);
  R.forEach(d => { let c0 = 0; K.forEach(([k, , c]) => { const v = d[k] || 0; svg.append("rect").attr("x", x(d.annee)).attr("width", x.bandwidth()).attr("y", y(c0 + v)).attr("height", y(c0) - y(c0 + v)).attr("fill", c).attr("opacity", .9); c0 += v; }); });
  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${h - m.b})`).call(d3.axisBottom(x).tickValues(R.map(d => d.annee).filter(a => a % (w < 560 ? 4 : 2) === 0)).tickSizeOuter(0));
  svg.append("g").attr("class", "axis").attr("transform", `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(n0)).call(g => g.select(".domain").remove());
  svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", w - m.l - m.r).attr("height", h - m.t - m.b).attr("fill", "transparent")
    .on("pointermove", ev => { const i = Math.floor((d3.pointer(ev)[0] - m.l) / x.step()), d = R[Math.max(0, Math.min(R.length - 1, i))];
      window.TH.showTip(`<b>${d.annee}</b>${nouv && d.mois < 12 ? ` (${d.mois} premiers mois)` : ""}` + [...K].reverse().map(([k, l, c]) => `<br><span style="color:${c}">■</span> ${l} : ${n0(d[k] || 0)} Md€ (${n0(100 * (d[k] || 0) / tot(d))} %)`).join("") + `<br><b>Total : ${n0(tot(d))} Md€</b>`, ev); })
    .on("pointerleave", () => window.TH.hideTip());
  el.replaceChildren(svg.node());
  window.TH.legend("#mo-cr-legend", K.map(([, l, c]) => [l, c]));
  const N = D.nouveaux.filter(r => r.mois === 12).at(-1), E = D.credits.at(-1), tn = N.entreprises + N.habitat + N.conso + N.autres_menages, te = E.entreprises + E.habitat + E.conso + E.autres_menages + E.etat;
  const men = E.habitat + E.conso + E.autres_menages;
  $("#mo-cr-txt").innerHTML = `<ul>
    <li><b>Ce qui reste à rembourser</b> (fin ${D.credits_mois.slice(5)}/${E.annee}) : ${n0(te)} milliards d'euros, dont ${n0(E.entreprises)} pour les entreprises (${n0(100 * E.entreprises / te)} %), ${n0(E.habitat)} pour le logement des ménages (${n0(100 * E.habitat / te)} %), ${n0(E.etat)} pour les administrations et seulement ${n0(E.conso)} pour la consommation. Pour les ménages, le logement fait ${n0(100 * E.habitat / men)} % de leurs crédits : c'est pourquoi on a l'impression que la monnaie naît de l'immobilier.</li>
    <li><b>Ce qui est accordé chaque année</b> : en ${N.annee}, les banques ont accordé ${n0(N.entreprises)} milliards de crédits nouveaux aux entreprises, contre ${n0(N.habitat)} pour le logement et ${n0(N.conso)} pour la consommation. Les crédits aux entreprises sont souvent courts (trésorerie, découverts, prêts de quelques mois), renouvelés plusieurs fois par an : ils créent et détruisent beaucoup de monnaie au fil de l'année. Les crédits immobiliers sont moins nombreux mais durent vingt ans : ils pèsent lourd dans l'encours.</li>
    <li><b>Alors, la monnaie vient-elle surtout de l'immobilier ?</b> Non : les entreprises empruntent au moins autant que les ménages en encours, et bien davantage chaque année, pour payer salaires, fournisseurs et investissements, donc pour acheter du travail et des biens. Mais du côté des ménages, presque tout le crédit sert à acheter des logements, et c'est ce crédit qui fait monter leur prix (voir plus bas, « Où va la monnaie nouvelle »).</li>
  </ul><p class="muted" style="font-size:.8rem;margin:4px 0 0">Source : BCE, statistiques de bilan (encours) et de taux d'intérêt (montants de crédits nouveaux, renouvellements et renégociations compris) des banques françaises. Les crédits aux entreprises ne sont détaillés qu'à partir de 2010.</p>`;
  creditsDuree();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
