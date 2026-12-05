/* Article « Sols » : profil, carte des familles de sols (data/sols_carte.json + .png), réserve utile, stock de carbone.
   Les graphiques des usages du sol (LUCAS) restent dans themes.js. */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const W = el => Math.max(300, el.clientWidth || 640);
const tip = (h, e) => window.TH?.showTip(h, e), untip = () => window.TH?.hideTip();
const f0 = v => Math.round(v).toLocaleString("fr-FR"), f1 = v => (+v).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
let S = null, GEO = null, PIX = null, IMG = null, focus = null;

/* ---------------------------------------------------------------- 1. le profil */
function profil() {
  const el = $("#so-profil"); if (!el) return;
  const w = Math.min(W(el), 860), narrow = w < 560, h = narrow ? 330 : 300, colW = narrow ? 120 : 170, x0 = narrow ? 8 : 58;
  const H = [   // [nom, profondeur de fin (cm), couleur, texte]
    ["O", 4, "#4a3b2a", "Litière : feuilles et débris en décomposition"],
    ["A", 30, "#6b4f35", "Terre sombre : humus mêlé aux minéraux, racines, vers, bactéries"],
    ["E/B", 75, "#b0814f", "Horizon d'accumulation : argile, fer, parfois calcaire venus d'en haut"],
    ["C", 110, "#cdb79a", "Roche altérée, en morceaux, encore reconnaissable"],
    ["R", 130, "#8a8f98", "Roche mère intacte"],
  ];
  const y = d3.scaleLinear([0, 130], [14, h - 10]);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  let p = 0;
  H.forEach(([n, fin, c, t], i) => {
    const y0 = y(p), y1 = y(fin);
    // chaque horizon est peint jusqu'en bas ; le suivant le recouvre avec un haut ondulé
    const haut = d3.range(0, colW + 1, 10).map(x => [x0 + x, y0 + (i ? Math.sin(x / 9 + i) * 2.5 : 0)]);
    svg.append("path").attr("d", "M" + haut.map(q => q.join(",")).join("L") + `L${x0 + colW},${y(130)}L${x0},${y(130)}Z`).attr("fill", c);
    const ym = (y0 + y1) / 2;
    svg.append("text").attr("x", x0 + colW / 2).attr("y", ym).attr("dy", ".35em").attr("text-anchor", "middle").attr("font-size", fin - p < 8 ? 9 : 13).attr("font-weight", 700).style("fill", i < 3 ? "#fff" : "#1f2937").text(n);
    const tx = x0 + colW + 16;
    svg.append("path").attr("d", `M${x0 + colW + 2},${ym}L${tx - 4},${ym}`).attr("stroke", css("--muted")).attr("stroke-width", 1);
    const mots = t.split(" "), lignes = []; let l = "";
    const max = narrow ? 26 : 70;
    mots.forEach(m => { if ((l + " " + m).trim().length > max) { lignes.push(l.trim()); l = m; } else l += " " + m; }); lignes.push(l.trim());
    lignes.forEach((s, j) => svg.append("text").attr("x", tx).attr("y", ym + (j - (lignes.length - 1) / 2) * 13).attr("dy", ".35em").attr("font-size", 11.5).style("fill", css("--ink")).text(s));
    p = fin;
  });
  // racines et galeries de vers, très simples
  [[30, 0, 60], [70, 0, 48], [115, 0, 70], [150, 0, 40]].forEach(([dx, a, b]) => { if (dx < colW) svg.append("path").attr("d", `M${x0 + dx},${y(a + 1)}C${x0 + dx - 6},${y(b * .4)} ${x0 + dx + 8},${y(b * .7)} ${x0 + dx + 2},${y(b)}`).attr("stroke", "#e7d3b5").attr("stroke-width", 1.4).attr("fill", "none").attr("opacity", .8); });
  [[50, 22], [95, 40]].forEach(([dx, d]) => { if (dx < colW) svg.append("path").attr("d", `M${x0 + dx - 10},${y(d)}q5,-4 10,0t10,0`).attr("stroke", "#e8a598").attr("stroke-width", 3).attr("stroke-linecap", "round").attr("fill", "none"); });
  const ax = d3.axisLeft(y).tickValues([0, 30, 75, 110]).tickFormat(v => v ? v + " cm" : "0");
  if (!narrow) svg.append("g").attr("class", "axis").attr("transform", `translate(${x0 - 2},0)`).call(ax).call(g => g.select(".domain").remove());
  el.replaceChildren(svg.node());
  el.insertAdjacentHTML("beforeend", `<p class="muted" style="font-size:.78rem;margin:4px 0 0">Profil schématique d'un sol lessivé de climat tempéré ; épaisseurs typiques, très variables d'un sol à l'autre.</p>`);
}

/* ---------------------------------------------------------------- 3. la carte et les parts */
function chargerImage() {
  return new Promise(ok => {
    const im = new Image();
    im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
      IMG = g.getImageData(0, 0, im.width, im.height); PIX = IMG.data; ok(); };
    im.onerror = () => ok();
    im.src = S.image;
  });
}
const hex = (r, g, b) => "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
const famDe = o => { const h = hex(PIX[o], PIX[o + 1], PIX[o + 2]); return Object.entries(S.familles).find(([, f]) => f.couleur === h)?.[0]; };
// image où seule la famille choisie garde sa couleur
const cache = {};
function imageFocus(k) {
  if (!k) return S.image;
  if (cache[k]) return cache[k];
  const c = document.createElement("canvas"); c.width = IMG.width; c.height = IMG.height; const g = c.getContext("2d");
  const out = g.createImageData(IMG.width, IMG.height), d = out.data, col = S.familles[k].couleur;
  const [r, gg, b] = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
  for (let o = 0; o < PIX.length; o += 4) {
    if (PIX[o + 3] === 0 || (PIX[o] === 255 && PIX[o + 1] === 255 && PIX[o + 2] === 255)) continue;
    const on = PIX[o] === r && PIX[o + 1] === gg && PIX[o + 2] === b;
    d[o] = on ? r : 226; d[o + 1] = on ? gg : 228; d[o + 2] = on ? b : 232; d[o + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return (cache[k] = c.toDataURL());
}
function carte() {
  const el = $("#so-carte"); if (!el || !S) return;
  const [X0, Y0, X1, Y1] = S.bornes_3857, R = 6378137, w = Math.min(W(el), 560), h = Math.round(w * (Y1 - Y0) / (X1 - X0));
  const k = w / ((X1 - X0) / R), proj = d3.geoMercator().scale(k).translate([-k * X0 / R, k * Y1 / R]), path = d3.geoPath(proj);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  svg.append("image").attr("href", imageFocus(focus)).attr("width", w).attr("height", h).attr("preserveAspectRatio", "none").style("image-rendering", "pixelated");
  if (GEO) svg.append("path").attr("d", path({ type: "FeatureCollection", features: GEO.features.filter(f => !/^97/.test(f.properties.code)) })).attr("fill", "none").attr("stroke", "#fff").attr("stroke-width", .5).attr("stroke-opacity", .7);
  svg.append("rect").attr("width", w).attr("height", h).attr("fill", "transparent")
    .on("pointermove", e => {
      if (!PIX) return;
      const [mx, my] = d3.pointer(e), i = Math.floor(mx / w * S.taille[0]), j = Math.floor(my / h * S.taille[1]);
      const f = famDe(4 * (j * S.taille[0] + i)); if (!f) { untip(); return; }
      const F = S.familles[f];
      tip(`<b>${F.nom}</b><br>${F.texte}<br><span style="opacity:.75">${f1(F.part)} % de la surface</span>`, e);
    }).on("pointerleave", untip);
  el.replaceChildren(svg.node());
}
function parts() {
  const el = $("#so-parts"); if (!el || !S) return;
  const F = Object.entries(S.familles).sort((a, b) => b[1].part - a[1].part), w = W(el), bh = 20, gap = 6, m = { l: Math.min(200, w * .5), r: 44 };
  const x = d3.scaleLinear([0, d3.max(F, d => d[1].part)], [m.l, w - m.r]), h = F.length * (bh + gap);
  const svg = d3.create("svg").attr("viewBox", `0 0 ${w} ${h}`);
  F.forEach(([k, f], i) => {
    const y = i * (bh + gap), on = !focus || focus === k;
    const g = svg.append("g").style("cursor", "pointer").on("pointerenter", () => setFocus(k)).on("click", () => setFocus(focus === k ? null : k));
    g.append("rect").attr("x", 0).attr("y", y - 2).attr("width", w).attr("height", bh + 4).attr("fill", "transparent");
    g.append("text").attr("x", m.l - 8).attr("y", y + bh / 2).attr("dy", ".35em").attr("text-anchor", "end").attr("font-size", 11.5).attr("font-weight", focus === k ? 700 : 450).style("fill", css("--ink")).text(f.nom.length > 34 && w < 420 ? f.nom.slice(0, 32) + "…" : f.nom);
    g.append("rect").attr("x", m.l).attr("y", y).attr("width", Math.max(2, x(f.part) - m.l)).attr("height", bh).attr("rx", 3).attr("fill", f.couleur).attr("opacity", on ? 1 : .3);
    g.append("text").attr("x", x(f.part) + 5).attr("y", y + bh / 2).attr("dy", ".35em").attr("font-size", 11).style("fill", css("--muted")).text(f1(f.part) + " %");
  });
  svg.on("pointerleave", () => setFocus(null));
  el.replaceChildren(svg.node());
  const T = $("#so-fam"), f = focus && S.familles[focus];
  if (T) T.innerHTML = f ? `<b>${f.nom}</b> : ${f.texte}` : `<span class="muted">Survolez une famille pour la voir seule sur la carte.</span>`;
}
function setFocus(k) { if (focus === k) return; focus = k; carte(); parts(); }

/* ---------------------------------------------------------------- 4. réserve utile */
// [texture, mm d'eau disponible par cm de sol] : ordres de grandeur agronomiques
const TEX = [["Sable", .7], ["Sable limoneux", 1.1], ["Limon (Beauce, Picardie)", 1.8], ["Limon argileux", 1.9], ["Argile", 1.6]];
function ru() {
  const el = $("#so-ru"); if (!el) return;
  const [n, mm] = TEX[+$("#so-tex").value], ep = +$("#so-ep").value, cx = +$("#so-cx").value / 100;
  $("#so-ep-v").textContent = ep + " cm"; $("#so-cx-v").textContent = f0(cx * 100) + " %";
  const r = mm * ep * (1 - cx), jours = r / 4;
  const w = Math.min(W(el), 560), max = 1.9 * 150, x = d3.scaleLinear([0, max], [0, w - 70]);
  el.innerHTML = `<div style="display:flex;align-items:center;gap:10px;max-width:${w}px"><div style="flex:1;height:22px;border-radius:4px;background:var(--soft);overflow:hidden"><div style="width:${x(r) / (w - 70) * 100}%;height:100%;background:#2563eb;border-radius:4px"></div></div><b style="white-space:nowrap">${f0(r)} mm</b></div>
    <p style="margin:8px 0 0">${n}, ${ep} cm, ${f0(cx * 100)} % de cailloux : le sol tient <b>${f0(r)} mm</b> d'eau utile, soit ${f0(r * 10)} m³ par hectare. Sans pluie, une culture en plein été (environ 4 mm par jour) le vide en <b>${f0(jours)} jours</b>.</p>`;
}

/* ---------------------------------------------------------------- 6. carbone */
function carbone() {
  const el = $("#so-carb"); if (!el) return;
  const c = +$("#so-c").value, da = +$("#so-da").value, hc = +$("#so-h").value;
  $("#so-c-v").textContent = f1(c) + " %"; $("#so-da-v").textContent = da.toLocaleString("fr-FR", { minimumFractionDigits: 2 }) + " t/m³"; $("#so-h-v").textContent = hc + " cm";
  const st = c / 100 * da * hc / 100 * 1e4, co2 = st * 44 / 12, gain = st * .004 * 44 / 12;
  el.innerHTML = `<table class="cmp-t ro-t" style="max-width:560px"><tbody>
    <tr><td>Stock de carbone</td><td style="text-align:right !important"><b>${f0(st)} t de carbone par hectare</b></td></tr>
    <tr><td>Équivalent en CO<sub>2</sub> (× 44/12)</td><td style="text-align:right !important">${f0(co2)} t de CO<sub>2</sub> par hectare</td></tr>
    <tr><td>« 4 pour 1000 » : stockage supplémentaire par an</td><td style="text-align:right !important">${f1(gain)} t de CO<sub>2</sub> par hectare</td></tr></tbody></table>
    <p class="muted" style="font-size:.82rem;margin:6px 0 0">Pour comparaison : l’empreinte carbone d’un Français est de l’ordre de 8 à 9 t d’équivalent CO<sub>2</sub> par an. Il faudrait le « 4 pour 1000 » sur environ ${f0(8.5 / gain)} ha pour compenser une personne.</p>`;
}

async function init() {
  if (!window.d3 || !window.TH) { setTimeout(init, 100); return; }
  if (!$("#so-profil")) return;
  const t = $("#so-tex"); if (t && !t.options.length) { t.innerHTML = TEX.map(([n], i) => `<option value="${i}">${n}</option>`).join(""); t.value = 2; }
  ["#so-tex", "#so-ep", "#so-cx"].forEach(s => $(s)?.addEventListener("input", ru));
  ["#so-c", "#so-da", "#so-h"].forEach(s => $(s)?.addEventListener("input", carbone));
  profil(); ru(); carbone();
  try { [S, GEO] = await Promise.all(["data/sols_carte.json", "data/departements.geo.json"].map(u => fetch(u).then(r => r.json()))); await chargerImage(); } catch (e) { console.error(e); return; }
  const draw = () => { try { profil(); carte(); parts(); } catch (e) { console.error(e); } };
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
}
init();
})();
