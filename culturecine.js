/* Société > Culture : graphiques du cinéma (financement, films, billet, rentabilité, argent public) */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const fr = (v, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const C = { prod: "#7c3aed", diff: "#2563eb", mg: "#0ea5e9", pub: "#dc2626", etr: "#16a34a", sof: "#eab308", gris: "#94a3b8", ora: "#e07b39", teal: "#0d9488" };

function css() {
  if ($("#cu-css")) return;
  const st = document.createElement("style"); st.id = "cu-css";
  st.textContent = `
  .cu-g{margin:12px 0 4px;max-width:900px}
  .cu-g h4{margin:0 0 6px;font-size:.92rem}
  .cu-stack{display:flex;height:34px;border-radius:8px;overflow:hidden;border:1px solid var(--line)}
  .cu-stack span{display:flex;align-items:center;justify-content:center;color:#fff;font-size:.74rem;font-weight:650;white-space:nowrap;overflow:hidden;cursor:default}
  .cu-leg{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 0;font-size:.8rem}
  .cu-leg i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}
  .cu-rows{display:grid;gap:4px}
  .cu-row{display:grid;grid-template-columns:minmax(120px,240px) 1fr;gap:10px;align-items:center;font-size:.82rem}
  .cu-row .tr{display:flex;align-items:center;gap:6px}
  .cu-row .b{height:16px;border-radius:4px;min-width:2px}
  .cu-row .seg{display:flex;height:16px;border-radius:4px;overflow:hidden}
  .cu-cols{display:flex;align-items:flex-end;gap:6px;height:190px;border-bottom:1px solid var(--line);padding-top:16px}
  .cu-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:.72rem;min-width:0}
  .cu-col .v{font-weight:650;margin-bottom:2px}
  .cu-col .bx{width:100%;max-width:46px;display:flex;flex-direction:column-reverse;border-radius:4px 4px 0 0;overflow:hidden}
  .cu-xl{display:flex;gap:6px;font-size:.72rem;color:var(--muted)}
  .cu-xl span{flex:1;text-align:center;min-width:0}
  .cu-note{font-size:.76rem;color:var(--muted);margin:4px 0 0}`;
  document.head.appendChild(st);
}
const leg = items => `<div class="cu-leg">${items.map(([l, c]) => `<span><i style="background:${c}"></i>${l}</span>`).join("")}</div>`;

/* barre 100 % */
function stack(sel, title, items, { unit = " %", d = 1, note = "" } = {}) {
  const el = $(sel); if (!el) return;
  const tot = items.reduce((a, x) => a + x[1], 0);
  el.innerHTML = `<div class="cu-g"><h4>${title}</h4><div class="cu-stack">${items.map(([l, v, c]) => {
    const w = 100 * v / tot;
    return `<span style="width:${w}%;background:${c}" title="${l} : ${fr(v, d)}${unit}">${w > 7 ? fr(v, d) + unit : ""}</span>`;
  }).join("")}</div>${leg(items.map(([l, v, c]) => [`${l} (${fr(v, d)}${unit})`, c]))}${note ? `<p class="cu-note">${note}</p>` : ""}</div>`;
}
/* barres horizontales */
function rows(sel, title, items, { unit = "", d = 0, max = null, note = "" } = {}) {
  const el = $(sel); if (!el) return;
  const mx = max || Math.max(...items.map(x => x[1]));
  el.innerHTML = `<div class="cu-g"><h4>${title}</h4><div class="cu-rows">${items.map(([l, v, c]) =>
    `<div class="cu-row"><span>${l}</span><span class="tr"><span class="b" style="width:${(85 * v / mx).toFixed(1)}%;background:${c}"></span><b>${fr(v, d)}${unit}</b></span></div>`).join("")}</div>${note ? `<p class="cu-note">${note}</p>` : ""}</div>`;
}
/* colonnes empilées par année */
function cols(sel, title, years, series, { unit = "", d = 0, note = "", total = true } = {}) {
  const el = $(sel); if (!el) return;
  const tots = years.map((_, i) => series.reduce((a, s) => a + (s.v[i] || 0), 0)), mx = Math.max(...tots);
  el.innerHTML = `<div class="cu-g"><h4>${title}</h4><div class="cu-cols">${years.map((y, i) =>
    `<div class="cu-col"><span class="v">${total ? fr(tots[i], d) + unit : ""}</span><div class="bx" style="height:${(88 * tots[i] / mx).toFixed(1)}%">${series.map(s =>
      `<div style="flex:${s.v[i] || 0};background:${s.c}" title="${y} · ${s.l} : ${fr(s.v[i] || 0, d)}${unit}"></div>`).join("")}</div></div>`).join("")}</div>
    <div class="cu-xl">${years.map(y => `<span>${y}</span>`).join("")}</div>${series.length > 1 ? leg(series.map(s => [s.l, s.c])) : ""}${note ? `<p class="cu-note">${note}</p>` : ""}</div>`;
}

/* barres segmentées à échelle commune */
function segs(sel, title, list, { unit = "", d = 2, note = "", legend = [] } = {}) {
  const el = $(sel); if (!el) return;
  const mx = Math.max(...list.map(r => r[1].reduce((a, x) => a + x[1], 0)));
  el.innerHTML = `<div class="cu-g"><h4>${title}</h4><div class="cu-rows">${list.map(([l, sg, txt]) =>
    `<div class="cu-row"><span>${l}</span><span class="tr"><span class="seg" style="width:${(70 * sg.reduce((a, x) => a + x[1], 0) / mx).toFixed(1)}%">${sg.map(([n, v, c]) =>
      `<span style="flex:${v};background:${c}" title="${n} : ${fr(v, d)}${unit}"></span>`).join("")}</span><b style="font-weight:600;font-size:.76rem">${txt}</b></span></div>`).join("")}</div>${legend.length ? leg(legend) : ""}${note ? `<p class="cu-note">${note}</p>` : ""}</div>`;
}
function draw() {
  if (!$("#cu-g-films")) return;
  css();
  cols("#cu-g-films", "Films agréés par le CNC chaque année", ["2010", "2011", "2017", "2019", "2020", "2022", "2023", "2024", "2025"],
    [{ l: "Films d'initiative française", c: C.prod, v: [null, null, null, null, null, 208, 236, 231, 228] },
     { l: "Coproductions où la France est minoritaire", c: C.gris, v: [null, null, null, null, null, 79, 62, 78, 62] },
     { l: "Total (détail non disponible ici)", c: "#a78bfa", v: [261, 272, 300, 301, 239, 0, 0, 0, 0] }],
    { note: "Seules les années dont le total est sourcé sont affichées. 2020 : Covid (2021 n'est pas affiché : le chiffre publié mélange deux types d'agrément). Moyenne 2013-2022 : 288 films par an." });
  stack("#cu-g-plan", "Qui a vraiment payé les films d'initiative française ? (coûts définitifs des 233 films agréés en 2024, 1 158 M€, en %)", [
    ["Chaînes et plateformes", 32.3, C.diff], ["Minima garantis (distributeurs, ventes à l'étranger)", 15.1, C.mg], ["Producteurs", 12.8, C.prod],
    ["Crédit d'impôt (public)", 12.8, "#f87171"], ["Soutien automatique du CNC (public)", 5.8, C.pub], ["Aides sélectives du CNC (public)", 3.5, "#b91c1c"], ["Aides régionales (public)", 2.6, "#7f1d1d"],
    ["Étranger (dont crédits d'impôt étrangers)", 10.8, C.etr], ["SOFICA", 2.8, C.sof], ["Autres", 1.6, C.gris]],
    { note: "Argent public français : 24,7 % (les quatre rouges, 286 M€). Au stade du devis, les producteurs semblent apporter près de 40 % ; sur les coûts définitifs, une grande partie de cet apport a été couverte par le crédit d'impôt et le soutien automatique. Source : CNC, financement et coûts définitifs des films en 2024." });
  rows("#cu-g-diff", "Les apports des chaînes et plateformes aux films agréés en 2024 (millions d'euros)", [
    ["Canal+ (avec OCS)", 196.3, C.diff], ["France Télévisions", 76.1, "#60a5fa"], ["Plateformes (dont Netflix 24,4 M€)", 33.1, "#93c5fd"], ["Autres chaînes (TF1, M6, Arte…), calculé", 68.8, "#bfdbfe"]],
    { unit: " M€", d: 1, note: "Total 374,3 M€ (préachats et coproductions), 32,3 % du coût des films. Les plateformes ont apporté dix fois plus qu'en 2023. Source : CNC, coûts définitifs 2024." });
  rows("#cu-g-public", "Part de l'argent public dans le financement des films", [
    ["2012 (IGF)", 16, C.pub], ["2021 (Sénat)", 31, C.pub], ["Depuis 2020, en moyenne (IGF)", 30, "#f87171"], ["2025, films d'initiative française (CNC)", 27.5, C.pub]],
    { unit: " %", d: 1, max: 40, note: "Aides du CNC, aides régionales, crédit d'impôt, réduction d'impôt SOFICA (selon les sources, avec ou sans les apports de France Télévisions)." });
  stack("#cu-g-billet", "Où vont les 10 € d'un billet (ordre de grandeur)", [
    ["TVA", 0.52, C.gris], ["Taxe CNC (TSA)", 1.0, C.pub], ["SACEM", 0.14, C.sof], ["Salle", 5.0, C.teal], ["Distributeur, puis producteur", 3.34, C.prod]],
    { unit: " €", d: 2, note: "La part salle-distributeur varie de film en film et de semaine en semaine (taux de location de 25 à 50 % du reste) ; on a pris ici un partage moyen 60/40." });
  rows("#cu-g-rentab", "Part des films rentables, selon l'étude et ce qu'on compte", [
    ["IGF : recettes > coût, avant aides", 16, C.pub], ["IGF : après les aides publiques", 28, "#f87171"],
    ["CNC : dès la sortie en salle", 20, C.prod], ["CNC : sur toute la vie du film", 37, "#a78bfa"]],
    { unit: " %", max: 60, note: "IGF, revue de dépenses (2024) ; CNC, étude sur 1 823 films sortis de 2012 à 2021 (juin 2026)." });
  rows("#cu-g-taille", "Part des films rentables selon le budget et le public (CNC)", [
    ["Budget inférieur à 1 M€", 17.9, C.prod], ["Budget supérieur à 15 M€", 50, C.prod], ["Moins de 20 000 entrées", 13.4, C.ora]],
    { unit: " %", d: 1, max: 60 });
  stack("#cu-g-circuits", "D'où viennent les recettes des films français (CNC, 1 823 films)", [
    ["Salles en France", 49, C.teal], ["Étranger", 36, C.etr], ["Vidéo, vidéo à la demande", 10, C.mg], ["Ventes à la télévision après la sortie", 5, C.diff]],
    { unit: " %", d: 0, note: "Hors préachats, qui sont des financements obtenus avant le tournage." });
  {
    const P = [["Crédit d'impôt (budget de l'État)", .518, "#f87171"], ["Soutien automatique du CNC (taxes du secteur)", .235, C.pub], ["Aides sélectives du CNC", .142, "#b91c1c"], ["Aides des régions (impôts locaux)", .105, "#7f1d1d"]];
    const bil = (sel, title, k, d, unit, note) => {
      const el = $(sel); if (!el) return;
      const cost = 3941 * k, rec = 2811 * k, pub = 833 * k, priv = 297 * k;
      const fin = [["Recettes des films (chaînes, salles, étranger, vidéo)", rec, C.teal], ...P.map(([l, p, c]) => [l, pub * p, c]), ["Perte des financeurs privés (producteurs, distributeurs, SOFICA)", priv, C.gris]];
      const bar = (lab, sg) => `<div class="cu-row" style="grid-template-columns:150px 1fr"><span><b>${lab}</b></span><span class="cu-stack" style="height:30px">${sg.map(([n, v, c]) =>
        `<span style="width:${(100 * v / cost).toFixed(2)}%;background:${c}" title="${n} : ${fr(v, d)}${unit}">${v / cost > .07 ? fr(v, d) : ""}</span>`).join("")}</span></div>`;
      const tr = (l, v, c, b) => `<tr${b ? ' style="font-weight:650"' : ""}><td>${c ? `<i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${c};margin-right:6px"></i>` : ""}${l}</td><td style="text-align:right">${fr(v, d)}${unit}</td><td style="text-align:right">${fr(100 * v / cost, 0)} %</td></tr>`;
      el.innerHTML = `<div class="cu-g"><h4>${title}</h4><div class="cu-rows">${bar("Ce qu'ils ont coûté", [["Coût", cost, "#475569"]])}${bar("Qui l'a payé", fin)}</div>
        <div class="table-scroll"><table class="cmp-t ro-t" style="max-width:640px;margin-top:8px"><tbody>
        ${tr("Coût de fabrication", cost, "#475569", 1)}${tr(fin[0][0], rec, C.teal)}${fin.slice(1, 5).map(f => tr(f[0], f[1], f[2])).join("")}
        ${tr("dont total payé par la collectivité", pub, null, 1)}${tr(fin[5][0], priv, C.gris)}</tbody></table></div>
        <p class="cu-note">${note}</p></div>`;
    };
    bil("#cu-g-moyen", "Le film moyen : ce qu'il a coûté, qui l'a payé (M€)", 1 / 837, 2, " M€",
      "Film moyen des 837 films sortis de 2015 à 2018 (IGF : coût 3 941 M€, recettes 2 811 M€, aides 833 M€). L'argent public est réparti selon la structure 2024 du CNC (crédit d'impôt 52 %, soutien automatique 23 %, aides sélectives 14 %, régions 11 %). Attention : la moitié des films coûtent moins de 3,4 M€, et la plupart rapportent bien moins que la moyenne, tirée par quelques succès.");
    bil("#cu-g-annee", "Toute la production française sur une année moyenne (M€)", 1 / 4, 0, " M€",
      "Un quart des 837 films de 2015-2018 (IGF), soit environ 210 films par an. Répartition de l'argent public selon la structure 2024 du CNC.");
  }
  rows("#cu-g-ailleurs", "Part des films nationaux dans les entrées en salle, 2024", [
    ["France : films français", 44.4, C.prod], ["France : films américains", 36.7, C.gris], ["Allemagne : films allemands", 20.6, C.ora], ["Allemagne : films américains", 63.2, C.gris]],
    { unit: " %", d: 1, max: 70, note: "Entrées par habitant en 2024 : France 2,7 (181,5 millions d'entrées) ; Allemagne 1,1 (90,1 millions). Aides publiques au cinéma : environ 17 € par habitant en France, 4 € en Allemagne." });
  stack("#cu-g-couts", "Où passe l'argent d'un film : répartition du coût des films agréés en 2024 (%)", [
    ["Personnel (techniciens, équipe)", 26.5, C.diff], ["Charges sociales", 11.9, "#60a5fa"], ["Comédiens", 8.9, C.prod], ["Droits des auteurs (scénario, musique, réalisateur)", 7.3, "#a78bfa"], ["Producteurs", 4.2, "#c4b5fd"],
    ["Transports, défraiements, régie", 9.7, C.ora], ["Décors et costumes", 7.7, "#f59e0b"], ["Assurances et divers", 7.1, C.sof], ["Frais généraux", 5.6, "#fde68a"],
    ["Technique et postproduction", 11.1, C.gris]],
    { unit: " %", d: 1, note: "Bleus et violets : rémunérations, 58,8 %. Orangés : tournage, 30,1 %. Gris : technique, 11,1 %. La part des producteurs est calculée par différence (4,7 % pour les seuls films de fiction). Source : CNC, coûts définitifs 2024." });
  stack("#cu-g-concentr", "Les entrées des films français en 2024 (millions)", [
    ["Un p'tit truc en plus", 10.3, C.prod], ["Le Comte de Monte-Cristo", 9.1, "#8b5cf6"], ["L'Amour ouf", 4.7, "#a78bfa"], ["Tous les autres films français (calculé)", 56.5, C.gris]],
    { unit: " M", d: 1, note: "Total calculé : 44,4 % de 181,5 millions d'entrées, soit environ 80,6 millions. Trois films font près de 30 % des entrées des films français." });
  {
    const E = [100000, 300000, 500000, 1000000], P = 2.5, COM = .25, FR = .4, MG = .38, AV = .47, SO = .1;
    const list = E.map(e => {
      const R = e * P / 1e6, com = R * COM; let r = R - com;
      const fr_ = Math.min(r, FR); r -= fr_; const mg = Math.min(r, MG); r -= mg; const av = Math.min(r, AV); r -= av; const so = Math.min(r, SO); r -= so;
      return [`${fr(e / 1000)} 000 entrées`, [["Commission du distributeur", com, C.mg], ["Frais de sortie (copies, publicité)", fr_, C.ora], ["Minimum garanti récupéré", mg, C.diff],
        ["Avance sur recettes remboursée", av, C.pub], ["SOFICA", so, C.sof], ["Reste au producteur", r, C.prod]],
        `avance remboursée : ${fr(av, 2)} sur ${fr(AV, 2)} M€`];
    });
    segs("#cu-g-corridor", "Le corridor d'un film typique de l'avance sur recettes (3,8 M€), selon ses entrées (M€ remontant au distributeur)", list,
      { unit: " M€", legend: [["Commission du distributeur", C.mg], ["Frais de sortie", C.ora], ["Minimum garanti", C.diff], ["Avance sur recettes", C.pub], ["SOFICA", C.sof], ["Reste au producteur", C.prod]],
        note: "Hypothèses d'illustration : 2,5 € par entrée remontent au distributeur (une fois retirés TVA, taxe, SACEM et part de la salle) ; commission 25 % ; frais de sortie 0,4 M€ ; minimum garanti 0,38 M€ ; avance 0,47 M€ (moyenne 2024) ; SOFICA 0,1 M€. Les contrats réels varient beaucoup, et les recettes télévision et étranger suivent souvent leur propre circuit." });
  }
  cols("#cu-g-taxes", "Les taxes affectées au CNC (millions d'euros)", ["2019", "2020", "2021", "2022", "2023", "2024", "2025*"],
    [{ l: "Billets de cinéma (TSA)", c: C.pub, v: [154.4, 28.5, 56.9, 117.9, 146.6, 152.9, 143] },
     { l: "Chaînes de télévision (TST-E)", c: C.diff, v: [298.7, 236.7, 238.9, 292.2, 245.3, 258.7, 256.6] },
     { l: "Fournisseurs d'accès (TST-D)", c: C.mg, v: [193.7, 224.4, 218.5, 176.9, 201.7, 205.4, 231.5] },
     { l: "Vidéo et plateformes (TSV)", c: C.sof, v: [34.2, 87.3, 111.6, 127, 178.3, 139.5, 150] }],
    { unit: "", d: 0, note: "* 2025 : prévision (le Sénat donne un total de 785,1 M€, arrondis compris). Ces taxes financent le cinéma, l'audiovisuel et le jeu vidéo. Source : Sénat, rapport sur le projet de loi de finances 2026." });
  cols("#cu-g-ci", "Les crédits d'impôt du secteur, 2016 et 2026 (millions d'euros)", ["2016", "2026*"],
    [{ l: "Cinéma", c: C.prod, v: [75, 156] }, { l: "Audiovisuel (séries, documentaires, animation)", c: C.diff, v: [70, 263] },
     { l: "Films étrangers tournés en France", c: C.etr, v: [12, 125] }, { l: "Réduction d'impôt SOFICA", c: C.sof, v: [22, 35] }],
    { unit: "", note: "* 2026 : prévision. Ce sont des impôts que l'État renonce à percevoir : la part la plus directement payée par le contribuable." });
}
function init() { draw(); }
addEventListener("panel:show", e => { if (e.detail === "culture") setTimeout(draw, 50); });
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
