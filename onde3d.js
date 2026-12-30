/* Télécoms 1.1 : l'onde électromagnétique plane en 3D, pas à pas (point, ligne, feuille, feuilles, E et B).
   Projection en perspective sur un canvas 2D, sans bibliothèque. Unités : c = 1, |E| = |B| = 1 ; l'onde avance selon x. */
(() => {
"use strict";
const COL = { E: "#fb923c", B: "#5eead4", haut: "239,68,68", bas: "59,130,246", axe: "#94a3b8", txt: "#e2e8f0", box: "#facc15" };
const LX = 190, R = 88, AMP = 60;      // demi-longueur de l'axe, demi-côté d'une feuille, longueur d'une flèche (ligne)
const ETAPES = [
  ["1. Un point", "point", 1, 0, "Un capteur posé à un seul endroit. Il ne bouge pas : la flèche donne ce qu'il mesure, un champ qui monte, s'annule, puis descend."],
  ["2. Une ligne", "ligne", 1, 0, "Des capteurs alignés dans le sens de l'onde. Chacun mesure la même chose que son voisin, avec un peu de retard. La courbe relie les pointes des flèches : ce n'est pas un objet, juste un graphique."],
  ["3. Une feuille", "feuille", 1, 0, "Des capteurs au-dessus, au-dessous et sur les côtés. À un instant donné, toute la feuille mesure la même chose : c'est ce qu'on appelle une onde plane."],
  ["4. Les feuilles", "feuilles", 1, 0, "Une feuille à chaque endroit de l'axe. Rouge : E vers le haut ; bleu : E vers le bas. Rien ne se déplace, sauf le motif, à la vitesse c."],
  ["5. E et B, ligne", "ligne", 1, 1, "Le dessin des manuels : en chaque point de la ligne, un champ E et un champ B, à angle droit, qui varient ensemble."],
  ["6. E et B, feuilles", "feuilles", 1, 1, "L'image complète : en chaque point de l'espace il y a un E et un B. Sur une même feuille, tous les E sont identiques et tous les B aussi. Le dessin des manuels n'en garde que la ligne centrale."],
  ["7. Petite source", "source", 1, 0, "D'où viennent les feuilles ? Une petite source (point jaune) émet régulièrement : les fronts d'onde sont des sphères qui grandissent. On suit une fenêtre de même taille sur chacune : bombée près de la source, presque plate au loin. Nos feuilles sont ces petits bouts de sphère. L'onde s'affaiblit en s'étalant."],
  ["8. Ampoule", "ampoule", 1, 0, "Une ampoule n'est pas un point : chaque petit morceau du filament ou de la LED émet de brèves bouffées, au hasard, chacune avec sa longueur d'onde (sa couleur). Chaque bouffée est une sphère qui grandit, toutes à la même vitesse c, mais sans accord entre elles. L'étape 7, elle, ressemble à une antenne : une seule onde, régulière."]
];
const hasard = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const TEINTES = ["#ef4444", "#fb923c", "#facc15", "#4ade80", "#60a5fa", "#a78bfa"];     // du rouge (λ longue) au violet (λ courte)
const VUES = [["3/4", -38, 22], ["De profil", 0, 0], ["De face", -90, 0], ["De dessus", 0, 89]];
const f2 = v => (Math.abs(v) < 0.005 ? 0 : v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace("-", "−");

function monter(hote) {
  hote.innerHTML = `
  <div class="seg o3-et" role="group" aria-label="Étape" style="display:flex;flex-wrap:wrap;margin-bottom:8px">${ETAPES.map((e, i) => `<button type="button" data-i="${i}">${e[0]}</button>`).join("")}</div>
  <p class="o3-txt" aria-live="polite" style="margin:0 0 8px;font-size:.9rem;min-height:4.6em"></p>
  <canvas class="o3-cv" role="img" aria-label="Vue en 3D d'une onde électromagnétique plane" style="width:100%;max-width:900px;border-radius:8px;display:block;touch-action:pan-y;cursor:grab"></canvas>
  <div style="display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:8px 0">
    <div class="seg"><button type="button" class="o3-play"></button></div>
    <div class="seg o3-vues" role="group" aria-label="Point de vue">${VUES.map((v, i) => `<button type="button" data-v="${i}">${v[0]}</button>`).join("")}</div>
    <div class="seg o3-pol" role="group" aria-label="Polarisation"><button type="button" data-p="0">E reste vertical</button><button type="button" data-p="1">E tourne</button></div>
  </div>
  <div class="o3-opt" style="display:flex;flex-wrap:wrap;gap:6px 16px;font-size:.9rem;margin-bottom:6px">
    <label><input type="checkbox" class="o3-E"> <b style="color:#c2540a">E</b> électrique</label>
    <label><input type="checkbox" class="o3-B"> <b style="color:#0f8a78">B</b> magnétique</label>
    <label><input type="checkbox" class="o3-box"> boîte (div E = 0)</label>
    <label><input type="checkbox" class="o3-far"> boucle de Faraday</label>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px 18px;font-size:.85rem;max-width:900px">
    ${[["yaw", "Tourner", -180, 180, 1], ["pit", "Incliner", -89, 89, 1], ["zoo", "Zoom", 0.6, 2, 0.05], ["lam", "Longueur d'onde", 90, 380, 10], ["nb", "Nombre de feuilles", 3, 21, 1], ["vit", "Vitesse du ralenti", 0.1, 2, 0.1]].map(([k, l, a, b, s]) => `<label>${l}<input type="range" class="o3-${k}" min="${a}" max="${b}" step="${s}" style="width:100%;display:block"></label>`).join("")}
  </div>`;
  const q = s => hote.querySelector(s), cv = q(".o3-cv"), g = cv.getContext("2d");
  const S = { i: 0, mode: "point", E: 1, B: 0, box: 0, far: 0, yaw: -38, pit: 22, zoo: .85, lam: 200, nb: 9, vit: .7, circ: 0, t: 0, T: 6 };
  let W = 800, H = 460, vu = false, boucle = false, last = 0;
  let joue = !matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- champs ---- */
  const phase = x => 2 * Math.PI * x / S.lam - S.t;
  const chE = x => { const p = phase(x); return [0, Math.cos(p), S.circ ? Math.sin(p) : 0]; };
  const chB = x => { const e = chE(x); return [0, -e[2], e[1]]; };          // B = x̂ × E (c = 1)

  /* ---- projection : y vers le haut, z vers l'observateur ---- */
  function P(x, y, z) {
    const a = S.yaw * Math.PI / 180, b = S.pit * Math.PI / 180;
    const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a);
    const Y = y * Math.cos(b) - Z * Math.sin(b), D = Z * Math.cos(b) + y * Math.sin(b);
    const k = 900 / (900 - D) * S.zoo * Math.min(W / 460, H / 300);
    return [W / 2 + X * k, H / 2 - Y * k, D, k];
  }
  const trait = (a, b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  function fleche(a, b, c, w) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 3) return;
    const h = Math.min(3 + 2.6 * w, l * .55), u = dx / l, v = dy / l, bx = b[0] - u * h, by = b[1] - v * h;
    g.strokeStyle = g.fillStyle = c; g.lineWidth = w; trait(a, [bx, by]);
    g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(bx - v * h * .5, by + u * h * .5); g.lineTo(bx + v * h * .5, by - u * h * .5); g.fill();
  }
  function capteur(x, y, z, L, w) {
    const o = P(x, y, z), l = [];
    if (S.E) l.push([chE(x), COL.E]); if (S.B) l.push([chB(x), COL.B]);
    l.map(([v, c]) => [P(x, y + L * v[1], z + L * v[2]), c]).sort((a, b) => a[0][2] - b[0][2]).forEach(([p, c]) => fleche(o, p, c, w));
    g.fillStyle = COL.txt; g.beginPath(); g.arc(o[0], o[1], Math.max(1.3, w * .7), 0, 7); g.fill();
  }
  function feuille(x, seule) {
    const v = chE(x)[1], c = [[-R, -R], [R, -R], [R, R], [-R, R]].map(([y, z]) => P(x, y, z));
    g.beginPath(); c.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.fillStyle = `rgba(${v > 0 ? COL.haut : COL.bas},${.05 + (seule ? .4 : .26) * Math.abs(v)})`; g.fill();
    g.strokeStyle = "rgba(148,163,184,.45)"; g.lineWidth = 1; g.stroke();
    for (const y of [-56, 0, 56]) for (const z of [-56, 0, 56]) capteur(x, y, z, seule ? 42 : 34, seule ? 2.6 : 1.7);
  }
  const loin = (a, b) => P(a, 0, 0)[2] - P(b, 0, 0)[2];
  const suite = (n, l) => Array.from({ length: n }, (_, i) => n === 1 ? 0 : -l + 2 * l * i / (n - 1));
  function courbe(ch, c) {
    g.strokeStyle = c; g.lineWidth = 1.4; g.globalAlpha = .75; g.beginPath();
    for (let x = -LX + 10; x <= LX - 10; x += 4) { const v = ch(x), p = P(x, AMP * v[1], AMP * v[2]); x === -LX + 10 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); }
    g.stroke(); g.globalAlpha = 1;
  }
  function etiquette(p, s, c) { g.fillStyle = c; g.font = "600 13px sans-serif"; const w = g.measureText(s).width; g.fillText(s, Math.max(4, Math.min(W - w - 4, p[0])), Math.max(14, Math.min(H - 6, p[1]))); }

  /* ---- sources : sphères d'une petite source, bouffées désordonnées d'une ampoule ---- */
  function point(p, r) { g.fillStyle = COL.box; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); }
  function source() {
    const x0 = -LX, fronts = [];
    for (let n = 0; n < 14; n++) { const r = S.lam / 2 * (n + (S.t / Math.PI) % 1), haut = (n + Math.floor(S.t / Math.PI)) % 2 === 0; if (r > 14 && r < 2 * LX) fronts.push([r, haut]); }
    fronts.sort((a, b) => loin(x0 + a[0], x0 + b[0])).forEach(([r, haut]) => {
      const c = haut ? COL.haut : COL.bas, f = Math.max(.3, Math.min(1, 80 / r)), o = P(x0, 0, 0);
      g.strokeStyle = `rgba(${c},${.55 * f})`; g.lineWidth = 1; g.beginPath(); g.arc(o[0], o[1], r * o[3], 0, 7); g.stroke();   // contour de la sphère
      const s = Math.min(50, .62 * r), N = 6, pt = (i, j) => { const y = -s + 2 * s * i / N, z = -s + 2 * s * j / N; return P(x0 + Math.sqrt(r * r - y * y - z * z), y, z); };
      const G = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => pt(i, j)));
      g.fillStyle = `rgba(${c},${.55 * f})`; g.strokeStyle = `rgba(226,232,240,${.2 + .35 * f})`; g.lineWidth = .7;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { g.beginPath(); [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]].forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke(); }
      if (S.E) fleche(P(x0 + r, 0, 0), P(x0 + r, (haut ? 1 : -1) * AMP * Math.min(1, 80 / r), 0), COL.E, 2.4);
    });
    point(P(x0, 0, 0), 6);
  }
  function ampoule() {
    const c = 60, vie = 4.5;                                 // vitesse commune, durée de vie d'une bouffée à l'écran
    for (let i = 0; i < 16; i++) {
      const u = 2 * hasard(i) - 1, a = 2 * Math.PI * hasard(i + 50), q = 20 * Math.cbrt(hasard(i + 90)), w = Math.sqrt(1 - u * u);
      const o = P(q * w * Math.cos(a), q * u, q * w * Math.sin(a)), per = vie * (1 + .5 * hasard(i + 130)), n = S.T / per + hasard(i + 170);
      const age = (n % 1) * per, k = Math.floor(6 * hasard(i * 7.3 + Math.floor(n) * 3.1)), l = 13 - 1.3 * k;
      g.strokeStyle = TEINTES[k]; g.lineWidth = 1.6;
      for (let m = 0; m < 3; m++) { const r = c * age - m * l; if (r < 2) continue; g.globalAlpha = Math.max(0, 1 - age / vie) * Math.min(1, 45 / r + .25); g.beginPath(); g.arc(o[0], o[1], r * o[3], 0, 7); g.stroke(); }
      g.globalAlpha = 1; point(o, 2.6);
    }
  }

  /* ---- vérifications ---- */
  const A = 45, HY = 50;                                   // demi-côtés de la boîte et de la boucle
  function boite() {
    g.strokeStyle = COL.box; g.lineWidth = 2;
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      trait(P(-A, a * HY, b * HY), P(A, a * HY, b * HY)); trait(P(a * A, -HY, b * HY), P(a * A, HY, b * HY)); trait(P(a * A, b * HY, -HY), P(a * A, b * HY, HY));
    }
    let m = 0; const n = 60; for (let i = 0; i < n; i++) m += chE(-A + (i + .5) * 2 * A / n)[1] / n;
    return `Boîte : flux de E par le bas ${f2(-m)}, par le haut ${f2(m)}, total ${f2(0)}. Ce qui entre ressort : div E = 0`;
  }
  function faraday() {
    const c = [[-A, -HY], [A, -HY], [A, HY], [-A, HY]].map(([x, y]) => P(x, y, 0));
    g.strokeStyle = "#f8fafc"; g.setLineDash([6, 4]); g.lineWidth = 2; g.beginPath(); c.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke(); g.setLineDash([]);
    const circ = chE(A)[1] - chE(-A)[1], n = 200, dt = 1e-4, t0 = S.t;                    // par unité de hauteur ; dérivée numérique du flux de B
    const flux = () => { let s = 0; for (let i = 0; i < n; i++) s += chB(-A + (i + .5) * 2 * A / n)[2] * 2 * A / n; return s; };
    S.t = t0 + dt; const p = flux(); S.t = t0 - dt; const m = flux(); S.t = t0;
    return `Boucle : circulation de E = ${f2(circ)} ; −dΦ(B)/dt = ${f2(-(p - m) / (2 * dt) * 2 * Math.PI / S.lam)}. Égales : c'est la loi de Faraday`;
  }
  function bandeau(l) {
    if (!l.length) return; g.font = "12.5px sans-serif"; const out = [];
    l.forEach(s => { let cur = ""; s.split(" ").forEach(m => { if (g.measureText(cur + " " + m).width > W - 20 && cur) { out.push(cur); cur = m; } else cur += (cur ? " " : "") + m; }); out.push(cur); });
    g.fillStyle = "rgba(15,23,42,.85)"; g.fillRect(0, 0, W, 18 * out.length + 8); g.fillStyle = COL.txt; out.forEach((s, i) => g.fillText(s, 10, 18 * (i + 1)));
  }
  function dessin() {
    g.fillStyle = "#0f172a"; g.fillRect(0, 0, W, H);
    if (S.mode === "ampoule") { ampoule(); return; }
    fleche(P(-LX, 0, 0), P(LX + 12, 0, 0), COL.axe, 1.3);
    if (S.mode === "point") capteur(0, 0, 0, 88, 4.5);
    if (S.mode === "ligne") { suite(19, LX - 10).sort(loin).forEach(x => capteur(x, 0, 0, AMP, 2.4)); if (S.E) courbe(chE, COL.E); if (S.B) courbe(chB, COL.B); }
    if (S.mode === "source") source();
    if (S.mode === "feuille") feuille(0, true);
    if (S.mode === "feuilles") suite(S.nb, LX - 15).sort(loin).forEach(x => feuille(x, false));
    const l = []; if (S.mode !== "source") { if (S.box) l.push(boite()); if (S.far) l.push(faraday()); }
    const e = P(LX + 12, 0, 0); if (Math.hypot(e[0] - W / 2, e[1] - H / 2) > 40) etiquette([e[0] - 20, e[1] + 20], "sens de l'onde", COL.axe);
    bandeau(l);
  }

  /* ---- commandes ---- */
  const presse = (sel, f) => hote.querySelectorAll(sel).forEach(b => b.setAttribute("aria-pressed", f(b)));
  function maj() {
    presse(".o3-et button", b => +b.dataset.i === S.i); presse(".o3-pol button", b => +b.dataset.p === S.circ);
    presse(".o3-vues button", b => { const v = VUES[+b.dataset.v]; return v[1] === Math.round(S.yaw) && v[2] === Math.round(S.pit); });
    for (const k of ["E", "B", "box", "far"]) q(".o3-" + k).checked = !!S[k];
    for (const k of ["yaw", "pit", "zoo", "lam", "nb", "vit"]) q(".o3-" + k).value = S[k];
    q(".o3-play").textContent = joue ? "Pause" : "Lecture";
    const src = S.i > 5;                                     // réglages sans objet pour les sources
    q(".o3-opt").style.display = src ? "none" : "flex"; q(".o3-pol").style.display = src ? "none" : "";
    q(".o3-nb").parentNode.style.display = S.mode === "feuilles" ? "" : "none"; q(".o3-lam").parentNode.style.display = S.mode === "ampoule" ? "none" : "";
    const s = ETAPES[S.i][4] + (S.circ && !src ? " <b>E tourne</b> (polarisation circulaire) : en un point donné, la flèche fait le tour du cercle sans changer de longueur. C'est e^(iωt), dessiné dans l'espace." : "");
    if (q(".o3-txt").innerHTML !== s) q(".o3-txt").innerHTML = s;
    if (!boucle) dessin();
  }
  function image(n) {
    if (!vu || !joue) { boucle = false; return; }
    if (last) S.T += Math.min(n - last, 50) / 1000 * S.vit;
    if (last) S.t = (S.t + Math.min(n - last, 50) / 1000 * S.vit * 2) % (2 * Math.PI);
    last = n; dessin(); requestAnimationFrame(image);
  }
  const lancer = () => { if (!boucle && vu && joue) { boucle = true; last = 0; requestAnimationFrame(image); } };
  hote.querySelectorAll(".o3-et button").forEach(b => b.onclick = () => { S.i = +b.dataset.i;[, S.mode, S.E, S.B] = ETAPES[S.i]; maj(); });
  hote.querySelectorAll(".o3-pol button").forEach(b => b.onclick = () => { S.circ = +b.dataset.p; maj(); });
  hote.querySelectorAll(".o3-vues button").forEach(b => b.onclick = () => { [, S.yaw, S.pit] = VUES[+b.dataset.v]; maj(); });
  for (const k of ["E", "B", "box", "far"]) q(".o3-" + k).onchange = e => { S[k] = e.target.checked ? 1 : 0; maj(); };
  for (const k of ["yaw", "pit", "zoo", "lam", "nb", "vit"]) q(".o3-" + k).oninput = e => { S[k] = +e.target.value; maj(); };
  q(".o3-play").onclick = () => { joue = !joue; maj(); lancer(); };
  let d = null;
  cv.onpointerdown = e => { d = [e.clientX, e.clientY, S.yaw, S.pit]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => {
    if (!d) return;
    S.yaw = ((d[2] + (e.clientX - d[0]) * .5 + 540) % 360) - 180;
    if (e.pointerType === "mouse") S.pit = Math.max(-89, Math.min(89, d[3] + (e.clientY - d[1]) * .4));   // au doigt, le vertical fait défiler la page
    maj();
  };
  cv.onpointerup = cv.onpointercancel = () => { d = null; };
  function taille() {
    const w = Math.min(900, hote.clientWidth || 800), r = window.devicePixelRatio || 1; if (!w) return;
    const st = getComputedStyle(hote), l = Math.min(900, w - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight));
    W = l; H = Math.round(Math.max(300, l * .55)); cv.style.height = H + "px"; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); dessin();
  }
  new ResizeObserver(taille).observe(hote);
  new IntersectionObserver(es => { vu = es[es.length - 1].isIntersecting; lancer(); }).observe(cv);
  taille(); maj();
}
const init = () => { const h = document.querySelector("#o3-hote"); if (h && !h.dataset.pret) { h.dataset.pret = "1"; monter(h); } };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
