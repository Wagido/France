/* Atlas (brouillon) : une seule carte de France, du sous-sol à l'assiette.
   Fonds : géologie (BRGM, tuiles de la Géoplateforme), sols (INRAE simplifié, data/sols_carte.json),
   pluie et température annuelles (NASA POWER, data/climat_atlas.json), relief (IGN).
   Fond « occupation du sol » : Corine Land Cover 2018 (tuiles et requête WFS au clic, Géoplateforme).
   Calques : vignobles (data/vin_carte.json), fromages AOP (data/fromages.json), pierres (data/pierres.json),
   types de nappes (data/nappes_types.json, 3 000 piézomètres Hub'Eau) et nappes suivies (data/nappes.json). Un clic donne la chaîne « roche, sol, climat, production » au point choisi. */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const WMTS = (layer, fmt, tms, style = "normal") => `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=${encodeURIComponent(style)}&TILEMATRIXSET=${tms}&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=${fmt}`;
const IGN = '<a href="https://cartes.gouv.fr" target="_blank" rel="noopener">IGN</a>';
const f0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => v.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

let map = null, D = {}, fond = "geologie", fondCouche = null, sel = null, marqueurIci = null;
const calques = {}, actifs = new Set(["vignobles", "fromages"]);

const FONDS = {
  geologie:    "Géologie",
  sols:        "Sols",
  occupation:  "Occupation du sol",
  pluie:       "Pluie annuelle",
  temperature: "Température annuelle",
  plan:        "Plan IGN",
};
const VILLES = [["Paris", 48.86, 2.35], ["Lille", 50.63, 3.06], ["Rennes", 48.11, -1.68], ["Brest", 48.39, -4.49], ["Nantes", 47.22, -1.55], ["Bordeaux", 44.84, -0.58],
  ["Toulouse", 43.6, 1.44], ["Montpellier", 43.61, 3.88], ["Marseille", 43.3, 5.37], ["Lyon", 45.76, 4.84], ["Clermont-Ferrand", 45.78, 3.09], ["Dijon", 47.32, 5.04],
  ["Strasbourg", 48.58, 7.75], ["Reims", 49.26, 4.03], ["Rouen", 49.44, 1.1], ["Limoges", 45.83, 1.26], ["Grenoble", 45.19, 5.72], ["Orléans", 47.9, 1.9]];
const CALQUES = {
  vignobles: ["Vignobles", "#7c2d12"],
  fromages:  ["Fromages AOP", "#ca8a04"],
  pierres:   ["Pierres de construction", "#e11d48"],
  nappes:    ["Types de nappes", "#2563eb"],
};
// Corine Land Cover : nomenclature de niveau 3 (libellés courts) et grands groupes pour la légende
const CLC = { 111: "Tissu urbain continu", 112: "Tissu urbain discontinu", 121: "Zones industrielles ou commerciales", 122: "Routes et voies ferrées", 123: "Zones portuaires", 124: "Aéroports",
  131: "Extraction de matériaux", 132: "Décharges", 133: "Chantiers", 141: "Espaces verts urbains", 142: "Équipements sportifs et de loisirs",
  211: "Terres arables (labours)", 212: "Périmètres irrigués en permanence", 213: "Rizières", 221: "Vignobles", 222: "Vergers et petits fruits", 223: "Oliveraies",
  231: "Prairies", 241: "Cultures annuelles et permanentes associées", 242: "Mosaïque de cultures et de prairies (bocage)", 243: "Agriculture et espaces naturels mêlés", 244: "Territoires agroforestiers",
  311: "Forêt de feuillus", 312: "Forêt de conifères", 313: "Forêt mélangée", 321: "Pelouses et pâturages naturels", 322: "Landes et broussailles", 323: "Végétation sclérophylle (garrigue, maquis)", 324: "Forêt et végétation arbustive en mutation",
  331: "Plages, dunes et sable", 332: "Roches nues", 333: "Végétation clairsemée", 334: "Zones incendiées", 335: "Glaciers et neiges éternelles",
  411: "Marais intérieurs", 412: "Tourbières", 421: "Marais maritimes", 422: "Marais salants", 423: "Zones intertidales",
  511: "Cours et voies d'eau", 512: "Plans d'eau", 521: "Lagunes littorales", 522: "Estuaires", 523: "Mers et océans" };
const CLC_LEG = [["#e6004d", "Villes, routes, industrie"], ["#ffffa8", "Terres arables"], ["#e68000", "Vignes"], ["#e6e64d", "Prairies"], ["#ffe64d", "Mosaïque de cultures, bocage"],
  ["#80ff00", "Forêts de feuillus"], ["#00a600", "Forêts de conifères"], ["#ccf24d", "Pelouses, landes, garrigues"], ["#a6a6ff", "Zones humides"], ["#00ccf2", "Eau"]];
const PLUIE = d3.scaleSequential([500, 1600], d3.interpolateBlues).clamp(true);
const TEMP = d3.scaleSequential([5, 16], d3.interpolateOranges).clamp(true);

/* ---------------------------------------------------------------- lectures guidées */
// chaque lecture : centre, zoom, fond, calques, texte (les faits sont ceux des articles liés)
const LECTURES = [
  { id: "bretagne", t: "Bretagne : granite, pluie, prairies", c: [48.1, -3.2], z: 7, fond: "sols", cal: ["pierres", "nappes"],
    x: `<p><b>Roche.</b> Le socle du Massif armoricain : granites, gneiss, schistes, racines d'une chaîne de montagnes rabotée il y a 300 millions d'années (<a href="#roches" data-to="ro-p5b">Roches</a>).</p>
        <p><b>Sol.</b> Sur ces roches pauvres en calcium, des <b>sols acides</b>. La pluie, abondante, lessive encore le calcium. Une partie des sols, sur les plateaux argileux, reste <b>engorgée d'eau</b> en hiver.</p>
        <p><b>Eau.</b> Le granite n'est poreux que dans ses fissures et sa couche altérée : les nappes sont petites et se vident chaque été (voir la nappe de Ploërdut). La Bretagne boit surtout l'eau de ses rivières, comme quelques autres régions où les nappes sont peu abondantes (<a href="#eau" data-to="eau-n2">Eau</a>).</p>
        <p><b>Production.</b> Herbe, lait, cidre. Pas de vigne aujourd'hui : le climat actuel le permettrait, c'est l'histoire qui l'explique (un climat plus frais autrefois, le bon vin arrivé par la mer, des appellations figées en 1936) (<a href="#vin" data-to="vn-ici">Vin</a>). <b>Pierre.</b> Le granite des maisons.</p>` },
  { id: "craie", t: "Champagne et Picardie : la craie", c: [49.4, 3.2], z: 7, fond: "geologie", cal: ["vignobles", "nappes"],
    x: `<p><b>Roche.</b> La craie du Crétacé, boue de plancton calcaire déposée par une mer chaude il y a 100 à 66 millions d'années, au cœur du Bassin parisien (<a href="#roches" data-to="ro-p5b">Roches</a>).</p>
        <p><b>Sol.</b> Des <b>sols calcaires</b> minces et blancs, bien drainés. Là où le vent a déposé des limons par-dessus, de grandes terres à blé.</p>
        <p><b>Eau.</b> La craie est une éponge géante : sa nappe se remplit lentement, garde la mémoire des années humides et déborde parfois, comme dans la Somme au printemps 2001 (voir la nappe d'Hancourt).</p>
        <p><b>Production.</b> Le vignoble de Champagne sur les coteaux de craie, à la limite nord de la vigne : la craie garde l'humidité et rend la chaleur (<a href="#vin">Vin</a>).</p>` },
  { id: "limons", t: "Beauce, Picardie, Nord : les limons", c: [48.9, 2.2], z: 7, fond: "sols", cal: [],
    x: `<p><b>Roche.</b> Des calcaires et de la craie, recouverts d'une couche de <b>limons</b> : une poussière fine soufflée par le vent pendant les glaciations, depuis les plaines gelées et sans végétation (<a href="#sols" data-to="so-p2">Sols</a>).</p>
        <p><b>Sol.</b> Des <b>sols lessivés</b> profonds, sans cailloux, qui retiennent bien l'eau : les meilleures terres agricoles de France.</p>
        <p><b>Production.</b> Blé, betterave, colza : les grandes cultures. Sur la carte des sols, la tache jaune dessine presque la carte des grandes plaines céréalières.</p>` },
  { id: "landes", t: "Landes : du sable aux pins", c: [44.2, -0.8], z: 8, fond: "sols", cal: ["vignobles"],
    x: `<p><b>Roche.</b> Un sable apporté par les rivières et le vent à la fin des glaciations, sur une plaine très plate.</p>
        <p><b>Sol.</b> Des <b>podzols</b> : l'eau traverse le sable et emporte vers le bas le fer et la matière organique, qui forment plus bas une couche dure, l'alios. Sol très acide, très pauvre, mal drainé en hiver, sec en été.</p>
        <p><b>Production.</b> Longtemps des landes à moutons et des marais. Le pin maritime a été planté au XIX<sup>e</sup> siècle, après le drainage : c'est aujourd'hui un immense massif de pins plantés. Au nord, sur les graves de la Garonne, les vignes de Bordeaux.</p>` },
  { id: "auvergne", t: "Massif central : volcans et fromages", c: [45.4, 2.8], z: 8, fond: "geologie", cal: ["fromages", "pierres"],
    x: `<p><b>Roche.</b> Le socle granitique et, par-dessus, des volcans récents : la Chaîne des Puys, le Cantal, le Mont-Dore (<a href="#roches">Roches</a>).</p>
        <p><b>Sol.</b> Sur les cendres volcaniques, des <b>sols noirs</b> très riches en matière organique ; sur le granite, des sols acides. En altitude, l'hiver est long : l'herbe pousse mieux que les céréales.</p>
        <p><b>Production.</b> Des prairies d'altitude, du lait qu'il fallait conserver tout l'hiver : de grands fromages AOP (cantal, salers, saint-nectaire, bleu d'Auvergne, fourme d'Ambert) (<a href="#fromage">Fromage</a>). <b>Pierre.</b> La lave de Volvic, sombre, dans les églises et les maisons de Clermont.</p>` },
  { id: "bourgogne", t: "Côte bourguignonne : la faille et les crus", c: [47.05, 4.8], z: 9, fond: "geologie", cal: ["vignobles"],
    x: `<p><b>Roche.</b> Des calcaires et des marnes du Jurassique, coupés par une grande faille : à l'est, la plaine de la Saône s'est effondrée ; à l'ouest, le plateau est resté haut. Le coteau entre les deux est la Côte.</p>
        <p><b>Sol.</b> Des <b>sols calcaires</b> minces sur le coteau, plus épais et argileux en bas de pente, où l'eau stagne.</p>
        <p><b>Production.</b> Les grands crus sont à mi-pente, sur une bande de quelques centaines de mètres : sol drainé, bien exposé à l'est, à l'abri des gelées du bas (<a href="#vin">Vin</a>).</p>` },
  { id: "midi", t: "Midi méditerranéen : été sec, terres rouges", c: [43.6, 4.3], z: 7, fond: "pluie", cal: ["vignobles"],
    x: `<p><b>Climat.</b> Il pleut autant qu'à Paris sur l'année, mais presque rien en été, et en grosses averses à l'automne.</p>
        <p><b>Sol.</b> Des <b>sols rouges</b> : sous un été chaud et sec, le fer du sol s'oxyde et colore la terre. Beaucoup de sols calcaires, caillouteux.</p>
        <p><b>Production.</b> La vigne et l'olivier, qui supportent la sécheresse d'été. C'est le premier vignoble de France en surface (<a href="#vin">Vin</a>).</p>` },
  { id: "alsace", t: "Alsace : le fossé et la nappe", c: [48.2, 7.5], z: 8, fond: "geologie", cal: ["vignobles", "nappes"],
    x: `<p><b>Roche.</b> Un fossé d'effondrement entre les Vosges et la Forêt-Noire, comblé par des kilomètres de sédiments, puis par les sables et graviers du Rhin.</p>
        <p><b>Eau.</b> Ces graviers portent la <b>nappe d'Alsace</b>, une très grande réserve d'eau, alimentée par la pluie et par le Rhin : son niveau varie peu (voir la nappe d'Hettenschlag).</p>
        <p><b>Production.</b> Les vignes s'accrochent aux collines au pied des Vosges, sur une mosaïque de granites, grès, calcaires et marnes ; les Vosges les abritent des pluies venues de l'ouest (<a href="#vin">Vin</a>).</p>` },
];

/* ---------------------------------------------------------------- géométrie */
// d3 attend des anneaux extérieurs dans le sens des aiguilles d'une montre : on retourne ceux qui couvrent « toute la Terre »
function d3ok(f) {
  const g = f.geometry; if (!g) return f;
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  polys.forEach(p => p.forEach((r, i) => { if (d3.geoArea({ type: "Polygon", coordinates: [r] }) > 2 * Math.PI) p[i] = r.slice().reverse(); }));
  return f;
}
const dans = (f, lo, la) => d3.geoContains(f, [lo, la]);
const km = (a, b, c, d) => 6371 * d3.geoDistance([a, b], [c, d]);

/* ---------------------------------------------------------------- fonds */
function fondTuiles(k) {
  const att = '<a href="https://www.brgm.fr" target="_blank" rel="noopener">BRGM</a> via ' + IGN;
  if (k === "geologie") return L.layerGroup([
    L.tileLayer(WMTS("BRGM_SCAN_F_GEOL1M", "image/jpeg", "PM_0_11"), { pane: "fond", attribution: att, maxZoom: 10, maxNativeZoom: 11, opacity: .75 }),
    L.tileLayer(WMTS("BRGM_SCAN_F_GEOL250", "image/jpeg", "PM_0_14"), { pane: "fond", attribution: att, minZoom: 11, maxZoom: 13, opacity: .75 }),
  ]);
  if (k === "occupation") return L.tileLayer(WMTS("LANDCOVER.CLC18_FR", "image/png", "PM_0_16", "CORINE Land Cover - France métropolitaine"), { pane: "fond", attribution: "Corine Land Cover 2018 (UE, SDES) via " + IGN, maxZoom: 16, opacity: .75 });
  if (k === "plan") return L.tileLayer(WMTS("GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", "image/png", "PM_0_19"), { pane: "fond", attribution: "© " + IGN, maxZoom: 19 });
  if (k === "sols") return L.imageOverlay(D.sols.image, D.sols.bornes_latlon, { pane: "fond", opacity: .8, interactive: false, className: "at-pix", attribution: "INRAE, GIS Sol via " + IGN });
  // pluie ou température : mailles de la réanalyse
  const C = D.climat, i = k === "pluie" ? 4 : 3, sc = k === "pluie" ? PLUIE : TEMP;
  return L.layerGroup(C.mailles.filter(m => m[i] != null).map(m => L.rectangle([[m[1] - C.dy / 2, m[0] - C.dx / 2], [m[1] + C.dy / 2, m[0] + C.dx / 2]],
    { pane: "fond", stroke: false, fillColor: sc(m[i]), fillOpacity: .7, interactive: false })));
}
function legende() {
  const el = $("#at-legende"); if (!el) return;
  const chip = (c, l, rond) => `<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:11px;height:11px;border-radius:${rond ? "50%" : "3px"};background:${c};border:1px solid var(--line)"></i>${l}</span>`;
  let h = "";
  if (fond === "sols") h = Object.values(D.sols.familles).sort((a, b) => b.part - a.part).map(f => chip(f.couleur, `${f.nom} <span class="muted">${f1(f.part)} %</span>`)).join("");
  else if (fond === "pluie" || fond === "temperature") {
    const sc = fond === "pluie" ? PLUIE : TEMP, [a, b] = sc.domain(), u = fond === "pluie" ? " mm/an" : " °C";
    h = `<span style="display:inline-flex;align-items:center;gap:8px">${f0(a)}${u}<i style="display:inline-block;width:160px;height:10px;border-radius:3px;background:linear-gradient(90deg,${d3.range(0, 1.01, .1).map(t => sc(a + t * (b - a))).join(",")})"></i>${f0(b)}${u}</span>`;
  } else if (fond === "geologie") h = `<span class="muted">Couleurs de la carte du BRGM : en gros, rouges et roses = granites et socle ancien ; bleus = calcaires du Jurassique ; verts = craie et terrains du Crétacé ; jaunes et orangés = sables, argiles, calcaires plus récents ; beiges pâles = alluvions. Zoomez pour la carte au 1/250 000.</span>`;
  else if (fond === "occupation") h = CLC_LEG.map(([c, l]) => chip(c, l)).join("") + `<span class="muted">Corine Land Cover 2018 : 44 classes, zones d'au moins 25 ha. Cliquez pour lire la classe exacte.</span>`;
  else h = `<span class="muted">Plan IGN.</span>`;
  h += [...actifs].filter(k => k !== "nappes").map(k => chip(CALQUES[k][1], CALQUES[k][0], k !== "vignobles")).join("");
  if (actifs.has("nappes")) h += `<span style="flex-basis:100%;height:0"></span><b style="font-size:.78rem">Nappes (${f0(D.ntypes.stations.length)} piézomètres) :</b>` + D.ntypes.types.map(t => chip(t.couleur, t.nom, true)).join("")
    + `<span class="muted">◆ = les trois nappes de l'article Eau</span>`;
  el.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px 14px;font-size:.8rem;align-items:center">${h}</div>`;
}
function setFond(k) {
  fond = k;
  if (fondCouche) map.removeLayer(fondCouche);
  fondCouche = fondTuiles(k).addTo(map);
  controles(); legende();
}

/* ---------------------------------------------------------------- calques */
function construireCalques() {
  const V = D.vin, SR = V.sousRegions;
  calques.vignobles = L.geoJSON(V.zones, { style: { color: "#7c2d12", weight: 1, fillColor: "#7c2d12", fillOpacity: .45 },
    onEachFeature: (f, l) => { const s = SR[f.properties.id]; l.bindTooltip(`<b>${s ? s.nom : f.properties.id}</b>${s ? `<br>${s.cepages}<br><span style="opacity:.75">${s.geol}</span>` : ""}`, { sticky: true }); } });
  const cen = {}; D.dep.features.forEach(f => cen[f.properties.code] = d3.geoCentroid(f));
  const parDep = d3.group(D.fromages, f => f.dep);
  calques.fromages = L.layerGroup(D.fromages.map(f => {
    const g = parDep.get(f.dep), i = g.indexOf(f), n = g.length, r = n > 1 ? .12 : 0, [lo, la] = cen[f.dep] || [2, 46];
    return L.circleMarker([la + r * Math.sin(2 * Math.PI * i / n), lo + 1.4 * r * Math.cos(2 * Math.PI * i / n)], { radius: 5.5, color: "#fff", weight: 1.5, fillColor: "#ca8a04", fillOpacity: 1 })
      .bindTooltip(`<b>${f.nom}</b><br>lait de ${f.lait}${f.annee ? `, AOP depuis ${f.annee}` : ""}`);
  }));
  const PF = D.pierres.familles;
  calques.pierres = L.layerGroup(D.pierres.pierres.map(([n, lo, la, k, p, age, vu]) =>
    L.circleMarker([la, lo], { radius: 6, color: "#fff", weight: 1.5, fillColor: PF[k][1], fillOpacity: 1 }).bindTooltip(`<b>${p}</b><br>${n}<br>${age}<br><span style="opacity:.75">${vu}</span>`)));
  const POS = { "00487X0015/S1": [49.9, 2.93], "03128X0011/F": [48.05, -3.3], "03783X0046/71": [47.98, 7.48] };   // communes des piézomètres
  const NT = D.ntypes, rendu = L.canvas({ padding: .3 });
  const points = NT.stations.map(([lo, la, t, cap, me, com]) => { const T = NT.types[t];
    return L.circleMarker([la, lo], { renderer: rendu, radius: 3.2, color: "#fff", weight: .6, fillColor: T.couleur, fillOpacity: .9 })
      .bindTooltip(`<b>${NT.masses[me]}</b><br>${T.nom}, nappe ${cap ? "captive (sous une couche imperméable)" : "libre"}<br><span style="opacity:.75">Piézomètre à ${com}</span>`); });
  calques.nappes = L.layerGroup(points.concat(D.nappes.stations.map(s => L.marker(POS[s.code], { icon: L.divIcon({ className: "", html: `<span style="display:block;width:14px;height:14px;transform:rotate(45deg);background:#2563eb;border:2px solid #fff;box-shadow:0 0 0 1px #2563eb"></span>`, iconSize: [14, 14], iconAnchor: [7, 7] }) })
    .bindTooltip(`<b>Nappe suivie : ${s.nom}</b><br>${s.texte}<br>Eau à ${f1(s.profondeur_moyenne)} m sous le sol en moyenne`))));
}
function setCalque(k, on) {
  on ? actifs.add(k) : actifs.delete(k);
  on ? calques[k].addTo(map) : map.removeLayer(calques[k]);
  controles(); legende();
}

/* ---------------------------------------------------------------- sols : on lit le pixel de l'image */
let PIX = null;
function pixelsSols(S) {
  return new Promise(ok => {
    const im = new Image();
    im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
      PIX = g.getImageData(0, 0, im.width, im.height).data; ok(); };
    im.onerror = () => ok();
    im.src = S.image;
  });
}
function solIci(lo, la) {
  const S = D.sols; if (!PIX) return null;
  const R = 6378137, X = R * lo * Math.PI / 180, Y = R * Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360));
  const [x0, , , y1] = S.bornes_3857, i = Math.floor((X - x0) / S.pas_m), j = Math.floor((y1 - Y) / S.pas_m);
  if (i < 0 || j < 0 || i >= S.taille[0] || j >= S.taille[1]) return null;
  const o = 4 * (j * S.taille[0] + i), hex = "#" + [PIX[o], PIX[o + 1], PIX[o + 2]].map(v => v.toString(16).padStart(2, "0")).join("");
  return Object.values(S.familles).find(f => f.couleur === hex) || null;
}

/* ---------------------------------------------------------------- « Ici » : tout ce que l'on sait d'un point */
function ici(la, lo) {
  const P = $("#at-ici"); if (!P) return;
  if (marqueurIci) map.removeLayer(marqueurIci);
  marqueurIci = L.circleMarker([la, lo], { radius: 7, color: "#111827", weight: 2.5, fill: false }).addTo(map);
  const dep = D.dep.features.find(f => dans(f, lo, la));
  if (!dep) { P.innerHTML = `<p class="muted" style="margin:0">Ce point est hors de France métropolitaine. Cliquez sur la terre ferme.</p>`; return; }
  const fs = solIci(lo, la);
  const C = D.climat, m = C.mailles.reduce((a, b) => (Math.abs(b[0] - lo) + Math.abs(b[1] - la) < Math.abs(a[0] - lo) + Math.abs(a[1] - la) ? b : a));
  const vin = D.vin.zones.filter(f => dans(f, lo, la)).sort((a, b) => d3.geoArea(a) - d3.geoArea(b))[0], vinProche = vin ? null : D.vin.zones.map(f => [f, km(lo, la, ...d3.geoCentroid(f))]).sort((a, b) => a[1] - b[1])[0];
  const sr = id => D.vin.sousRegions[id];
  const fro = D.fromages.filter(f => f.dep === dep.properties.code);
  const NT = D.ntypes, np = NT.stations.map(s => [s, km(lo, la, s[0], s[1])]).sort((a, b) => a[1] - b[1])[0];
  const pie = D.pierres.pierres.map(p => [p, km(lo, la, p[1], p[2])]).sort((a, b) => a[1] - b[1])[0];
  const ligne = (t, c) => `<div style="display:grid;grid-template-columns:92px 1fr;gap:8px;padding:7px 0;border-top:1px solid var(--line)"><b style="font-size:.8rem">${t}</b><div style="font-size:.86rem">${c}</div></div>`;
  P.innerHTML = `<p style="margin:0 0 4px"><b>${dep.properties.nom}</b> <span class="muted" style="font-size:.8rem">${f1(la)}° N, ${f1(Math.abs(lo))}° ${lo < 0 ? "O" : "E"}</span></p>`
    + ligne("Roche", `Lisez la couleur sous le point sur le fond <a href="#" data-fond="geologie">Géologie</a>. ${pie && pie[1] < 60 ? `Pierre de construction la plus proche : <b>${pie[0][4]}</b> (${pie[0][0]}, à ${f0(pie[1])} km).` : ""}`)
    + ligne("Sol", fs ? `<i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${fs.couleur};border:1px solid var(--line);margin-right:5px;vertical-align:-1px"></i><b>${fs.nom}</b>. ${fs.texte}` : "Pas de donnée (ville, eau ou zone non cartographiée).")
    + ligne("Occupation", `<span id="at-clc">lecture de Corine Land Cover…</span>`)
    + ligne("Nappe", np && np[1] < 25 ? `<i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${NT.types[np[0][2]].couleur};margin-right:5px;vertical-align:-1px"></i><b>${NT.types[np[0][2]].nom}</b>, nappe ${np[0][3] ? "captive" : "libre"} : ${NT.masses[np[0][4]]} <span class="muted">(piézomètre de ${np[0][5]}, à ${f0(np[1])} km)</span>. ${NT.types[np[0][2]].texte}` : "Pas de piézomètre actif à moins de 25 km.")
    + ligne("Climat", `≈ ${f1(m[3])} °C de moyenne annuelle, ≈ ${f0(m[4])} mm de pluie par an, dont ${f0(m[5])} mm en juin, juillet et août <span class="muted">(maille de 50 km environ, 2001-2025)</span>.`)
    + ligne("Vigne", vin ? `Dans le vignoble <b>${sr(vin.properties.id)?.nom}</b> : ${sr(vin.properties.id)?.cepages}. <span class="muted">${sr(vin.properties.id)?.geol}.</span>` : `Hors des aires d'appellation viticole. La plus proche : ${sr(vinProche[0].properties.id)?.nom}, à ${f0(vinProche[1])} km.`)
    + ligne("Fromages", fro.length ? fro.map(f => `<b>${f.nom}</b>`).join(", ") + " (AOP de ce département)." : "Aucune AOP fromagère rattachée à ce département.")
    + `<p class="muted" style="margin:8px 0 0;font-size:.78rem">Articles : <a href="#roches">Roches</a> · <a href="#sols">Sols</a> · <a href="#eau">Eau</a> · <a href="#vin">Vin</a> · <a href="#fromage">Fromage</a></p>`;
  P.querySelectorAll("[data-fond]").forEach(a => a.onclick = e => { e.preventDefault(); setFond(a.dataset.fond); });
  occupation(la, lo);
}
// Corine Land Cover au point cliqué : requête WFS de la Géoplateforme (la dernière demande l'emporte)
let clcDemande = 0;
async function occupation(la, lo) {
  const n = ++clcDemande;
  const u = `https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=LANDCOVER.CLC18_FR:clc18_fr&OUTPUTFORMAT=application/json&COUNT=1&PROPERTYNAME=code_18,area_ha&CQL_FILTER=${encodeURIComponent(`INTERSECTS(geom,SRID=4326;POINT(${lo.toFixed(5)} ${la.toFixed(5)}))`)}`;
  let txt;
  try {
    const r = await fetch(u).then(x => x.json()), f = r.features && r.features[0];
    txt = f ? `<b>${CLC[f.properties.code_18] || "classe " + f.properties.code_18}</b> <span class="muted">(zone de ${f0(f.properties.area_ha)} ha, Corine Land Cover 2018 ; <a href="#" data-fond="occupation">voir la carte</a>)</span>` : "Pas de donnée à ce point.";
  } catch (e) { txt = `<span class="muted">Service Corine Land Cover indisponible.</span>`; }
  const el = $("#at-clc"); if (!el || n !== clcDemande) return;
  el.innerHTML = txt;
  el.querySelectorAll("[data-fond]").forEach(a => a.onclick = e => { e.preventDefault(); setFond(a.dataset.fond); });
}

/* ---------------------------------------------------------------- commandes */
function controles() {
  const C = $("#at-ctl"); if (!C) return;
  const bt = (on, attrs, txt, c) => `<button type="button" ${attrs} aria-pressed="${on}" style="border:1px solid ${on ? "var(--ink)" : "var(--line)"};background:${on ? "var(--ink)" : "transparent"};color:${on ? "var(--bg)" : "inherit"};border-radius:999px;padding:5px 11px;min-height:32px;cursor:pointer;font:inherit;font-size:.8rem">${c ? `<i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};margin-right:6px"></i>` : ""}${txt}</button>`;
  C.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center"><span class="muted" style="font-size:.8rem;min-width:64px">Fond :</span>${Object.entries(FONDS).map(([k, l]) => bt(fond === k, `data-fond="${k}"`, l)).join("")}</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px"><span class="muted" style="font-size:.8rem;min-width:64px">Calques :</span>${Object.entries(CALQUES).map(([k, [l, c]]) => bt(actifs.has(k), `data-cal="${k}"`, l, c)).join("")}</div>`;
  C.querySelectorAll("[data-fond]").forEach(b => b.onclick = () => setFond(b.dataset.fond));
  C.querySelectorAll("[data-cal]").forEach(b => b.onclick = () => setCalque(b.dataset.cal, !actifs.has(b.dataset.cal)));
}
function lectures() {
  const el = $("#at-lectures"); if (!el) return;
  el.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:6px">${LECTURES.map((l, i) => `<button type="button" data-l="${l.id}" aria-pressed="${sel === l.id}" style="border:1px solid ${sel === l.id ? "var(--ink)" : "var(--line)"};background:${sel === l.id ? "var(--ink)" : "var(--surface)"};color:${sel === l.id ? "var(--bg)" : "inherit"};border-radius:10px;padding:7px 11px;cursor:pointer;font:inherit;font-size:.82rem;text-align:left"><b>${i + 1}.</b> ${l.t}</button>`).join("")}</div>`;
  el.querySelectorAll("[data-l]").forEach(b => b.onclick = () => lire(b.dataset.l));
  const T = $("#at-lecture"), l = LECTURES.find(x => x.id === sel);
  if (T) T.innerHTML = l ? `<h4 style="margin:0 0 6px">${l.t}</h4>${l.x}` : `<p class="muted" style="margin:0">Choisissez une lecture : la carte se place sur la région et affiche les bons calques. Ou cliquez n'importe où sur la carte.</p>`;
}
function lire(id) {
  const l = LECTURES.find(x => x.id === id); if (!l) return;
  sel = id;
  Object.keys(CALQUES).forEach(k => { const on = l.cal.includes(k); if (on !== actifs.has(k)) setCalque(k, on); });
  setFond(l.fond);
  map.invalidateSize();
  map.flyTo(l.c, l.z - (map.getSize().x < 520 ? 1 : 0), { duration: .8 });
  ici(l.c[0], l.c[1]);
  lectures();
}

/* ---------------------------------------------------------------- démarrage */
async function init() {
  const el = $("#at-carte");
  if (!el || !window.L || !window.d3) { setTimeout(init, 150); return; }
  if (map) return;
  if (!el.offsetWidth) { setTimeout(init, 300); return; }          // l'onglet est caché
  try {
    const u = ["data/sols_carte.json", "data/climat_atlas.json", "data/vin_carte.json", "data/fromages.json", "data/pierres.json", "data/nappes.json", "data/departements.geo.json", "data/nappes_types.json"];
    const [s, c, v, fr, p, n, dep, nt] = await Promise.all(u.map(x => fetch(x).then(r => r.json())));
    v.zones.forEach(d3ok);
    await pixelsSols(s);
    D = { sols: s, climat: c, vin: v, fromages: fr.fromages.filter(f => f.produit), pierres: p, nappes: n, ntypes: nt, dep: { features: dep.features.filter(f => !/^97/.test(f.properties.code)).map(d3ok) } };
  } catch (e) { console.error(e); return; }
  map = L.map(el, { scrollWheelZoom: false, minZoom: 5, maxZoom: 13, zoomSnap: .5 }).setView([46.6, 2.4], el.offsetWidth < 520 ? 5 : 6);
  map.createPane("fond").style.zIndex = 250;                        // entre le relief (200) et les calques (400)
  map.createPane("limites").style.zIndex = 380;
  L.tileLayer(WMTS("ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW", "image/png", "PM_0_15", "estompage_grayscale"), { attribution: "Relief © " + IGN, opacity: .45 }).addTo(map);
  L.geoJSON({ type: "FeatureCollection", features: D.dep.features }, { pane: "limites", interactive: false, style: { color: "#334155", weight: .6, opacity: .45, fill: false } }).addTo(map);
  const villes = L.layerGroup(VILLES.map(([n, la, lo]) => L.marker([la, lo], { interactive: false, pane: "limites", icon: L.divIcon({ className: "at-ville", html: `<i></i><span>${n}</span>`, iconSize: [8, 8], iconAnchor: [4, 4] }) }))).addTo(map);
  construireCalques();
  actifs.forEach(k => calques[k].addTo(map));
  setFond(fond);
  map.on("click", e => ici(e.latlng.lat, e.latlng.lng));
  lectures();
  ici(47.05, 4.86);                                                  // un exemple au départ : la Côte de Beaune
}
function watch() {
  init();
  addEventListener("panel:show", e => { if (e.detail === "atlas") setTimeout(() => { init(); map?.invalidateSize(); }, 200); });
  addEventListener("resize", () => map?.invalidateSize());
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
