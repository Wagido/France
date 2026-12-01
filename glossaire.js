/* Glossaire du site : la première occurrence de chaque terme, dans chaque onglet, reçoit sa définition au survol (abbr).
   Termes communs à tout le site (GLOSSAIRE ci-dessous) + glossaire propre à l'article Monnaie (#mo-glossaire), appliqué dans Monnaie seulement.
   La liste sert aussi à la recherche (recherche.js). */
(() => {
"use strict";
const G = [
  ["PIB", "PIB", "Produit intérieur brut : la valeur de tout ce qui est produit dans le pays en un an, comptée par la production, la dépense ou les revenus (le même total).", "pib", "Le PIB"],
  ["Valeur ajoutée", "valeur ajoutée", "Ce qu'une entreprise ou une administration ajoute à ce qu'elle a acheté : son chiffre d'affaires moins ses achats aux autres. Leur somme, plus les impôts sur les produits, fait le PIB.", "pib", "Le PIB"],
  ["PIB potentiel", "PIB potentiel", "Ce que le pays pourrait produire en utilisant normalement ses travailleurs, ses machines et ses techniques ; il fixe le plafond de la croissance à long terme.", "pib", "Le PIB"],
  ["Multiplicateur", "multiplicateurs?", "De combien le PIB varie quand la dépense publique varie de 1 € (le « petit m ») : autour de 0,5 à 1 en France selon les études.", "simulateur", "Couper la dépense ?"],
  ["Loyer fictif (loyer imputé)", "loyers? (fictifs?|imputés?)", "Loyer qu'un propriétaire paierait pour le logement qu'il occupe ; il est ajouté au PIB pour comparer pays de propriétaires et de locataires.", "pib", "Le PIB"],
  ["Formation brute de capital fixe (investissement)", "formation brute de capital fixe|FBCF", "En comptabilité nationale, l'investissement : achats de machines, bâtiments, logiciels, logements et routes, pas les achats d'actions.", "pib", "Le PIB"],
  ["Usure du capital (consommation de capital fixe)", "consommation de capital fixe|usure du capital", "Perte de valeur des machines, bâtiments et logiciels qui s'usent ou vieillissent ; une partie de l'investissement ne fait que la compenser.", "pib", "Le PIB"],
  ["Prélèvements obligatoires", "prélèvements obligatoires", "Impôts et cotisations sociales obligatoires, rapportés au PIB (environ 43 à 46 % en France selon le périmètre).", "argent-public", "Argent public"],
  ["Déficit public", "déficits? publics?", "Ce que les administrations (État, collectivités, Sécurité sociale) dépensent de plus qu'elles ne perçoivent dans l'année ; il s'ajoute à la dette.", "duree", "Dette sur 30 ans"],
  ["Solde primaire", "solde primaire", "Solde public hors intérêts de la dette : il dit si l'État couvre ses dépenses courantes sans compter le coût du passé.", "duree", "Dette sur 30 ans"],
  ["Dette au sens de Maastricht", "dette (publique )?au sens de Maastricht", "Dette brute de toutes les administrations publiques, à sa valeur de remboursement : la mesure officielle utilisée dans l'Union européenne.", "duree", "Dette sur 30 ans"],
  ["OAT", "OAT", "Obligation assimilable du Trésor : titre de dette à moyen et long terme émis par l'État français (le taux « à 10 ans » est celui des OAT à 10 ans).", "duree", "Dette sur 30 ans"],
  ["Écart de taux (spread)", "spread|écart de taux", "Différence entre le taux d'emprunt d'un pays et celui de l'Allemagne, pris comme référence sans risque dans la zone euro.", "duree", "Dette sur 30 ans"],
  ["Taux apparent", "taux (d'intérêt )?apparent", "Intérêts payés dans l'année divisés par la dette : le taux moyen réellement payé sur toute la dette, qui suit le taux du marché avec retard.", "duree", "Dette sur 30 ans"],
  ["Non-résidents", "non-résidents?", "Personnes, entreprises, fonds ou banques centrales installés hors de France ; ils détiennent environ 58 % des titres de la dette publique.", "duree", "Dette sur 30 ans"],
  ["Solde extérieur (balance courante)", "balance courante|solde extérieur", "Ce que le pays gagne avec l'étranger (exportations, revenus) moins ce qu'il lui verse ; égal au solde du privé plus le solde public.", "patrimoine", "Patrimoine"],
  ["Position extérieure nette", "position extérieure nette", "Ce que le pays possède à l'étranger moins ce qu'il lui doit ; c'est son patrimoine face au reste du monde.", "patrimoine", "Patrimoine"],
  ["Règle d'or", "règle d'or", "Principe selon lequel une administration n'emprunte que pour investir ; obligatoire pour les collectivités locales, pas pour l'État.", "patrimoine", "Patrimoine"],
  ["COFOG", "COFOG", "Classification internationale des dépenses publiques par fonction (santé, éducation, défense, protection sociale…).", "duree", "Dette sur 30 ans"],
  ["Parité de pouvoir d'achat (PPA)", "parité de pouvoir d'achat|PPA", "Conversion qui corrige les écarts de prix entre pays, pour comparer ce que l'on peut réellement acheter.", "prosperite", "Pays prospère ?"],
  ["Unité de consommation", "unités? de consommation", "Façon de compter les personnes d'un ménage pour comparer les niveaux de vie : 1 pour le premier adulte, 0,5 par autre personne de 14 ans ou plus, 0,3 par enfant.", "niveau-vie", "Vit-on mieux qu'avant ?"],
  ["Décile", "déciles?", "Chacune des dix tranches d'une population classée par revenu (ou patrimoine) : D1 = les 10 % les plus modestes, D10 = les 10 % les plus aisés.", "inegalites", "Inégalités"],
  ["Cotisations imputées", "cotisations imputées", "Cotisations retraite fictives que l'État se verse pour ses fonctionnaires, comme le ferait un employeur privé ; elles financent en pratique les pensions déjà versées.", "argent-public", "Argent public"],
  ["Taux de remplacement", "taux de remplacement", "Première pension de retraite rapportée au dernier salaire.", "retraites", "Retraites"],
  ["BCE", "BCE", "Banque centrale européenne : elle fixe les taux directeurs et la politique monétaire de toute la zone euro.", "monnaie", "Monnaie"],
];
window.GLOSSAIRE = G.map(([terme, k, def, sec, lieu]) => ({ terme, k, def, sec, lieu }));
const SKIP = new Set(["A", "ABBR", "H2", "H3", "H4", "BUTTON", "SCRIPT", "STYLE", "SVG", "TEXT", "SUMMARY", "DT", "DD", "LABEL", "SELECT", "OPTION", "TH", "INPUT", "TEXTAREA"]);
const faits = new Set();
function termes(sec) {
  const T = window.GLOSSAIRE.map(g => ({ k: g.k, def: g.terme + " : " + g.def }));
  const dl = sec.id === "monnaie" && document.getElementById("mo-glossaire");
  if (dl) { const loc = [...dl.querySelectorAll("dt")].map(dt => ({ k: dt.dataset.k, def: dt.nextElementSibling?.textContent || "" })); return [...loc, ...T.filter(t => !loc.some(l => l.k === t.k))]; }
  return T;
}
function annoter(sec) {
  if (!sec || faits.has(sec.id)) return; faits.add(sec.id);
  const T = termes(sec).map(t => ({ re: new RegExp(`(^|[^\\p{L}])(${t.k})(?![\\p{L}])`, /[a-z]/.test(t.k) ? "iu" : "u"), def: t.def, done: false }));
  const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, { acceptNode(n) {
    for (let p = n.parentElement; p && p !== sec; p = p.parentElement) { if (SKIP.has(p.tagName) || p.id === "mo-glossaire" || p.id === "mo-sources" || p.classList.contains("kpis") || p.classList.contains("chart") || p.classList.contains("panel-head")) return NodeFilter.FILTER_REJECT; }
    return n.nodeValue.trim().length > 3 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    let node = n;
    for (const t of T) {
      if (t.done || !node) continue;
      const m = t.re.exec(node.nodeValue); if (!m) continue;
      const start = m.index + m[1].length, word = m[2];
      const after = node.splitText(start); const rest = after.splitText(word.length);
      const ab = document.createElement("abbr"); ab.className = "glo"; ab.title = t.def; ab.textContent = word;
      after.replaceWith(ab); t.done = true; node = rest;
    }
  }
}
// on annote l'onglet affiché, un peu après son affichage (le texte produit par les scripts est alors en place)
const courant = () => document.querySelector("main section.panel[id]:not([hidden])");
const plus_tard = () => setTimeout(() => annoter(courant()), 2500);
addEventListener("panel:show", plus_tard);
if (document.readyState === "complete") plus_tard(); else addEventListener("load", plus_tard);
})();
