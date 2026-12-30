/* Télécoms 1.2, scène « l'onde » : résolution directe des équations de Maxwell en 2D (FDTD, schéma de Yee, mode TM : Ez, Hx, Hy).
   Unités de grille : c = 1, pas de temps S = 0,5 (stable en 2D si S <= 0,707). Métal : Ez = 0. Verre : indice n. Bords : couche absorbante. */
(() => {
"use strict";
const NX = 260, NY = 156, N = NX * NY, S = 0.5, MX = 150, CX = 16, CY = 10, VX = NX - 2 * CX, VY = NY - 2 * CY;   // MX : murs à fentes ; CX, CY : bords absorbants non montrés
const fr = (v, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const SC = {
  antenne: ["Une antenne", 26, [185, 78], "Un fil vu par la pointe, dans lequel on fait osciller un courant. Rouge : E pointe vers vous ; bleu : vers l'arrière.",
    ["Suivez un anneau rouge : il s'éloigne, mais le capteur, lui, ne bouge pas. Sa courbe monte et descend.", "Plus on s'éloigne, plus l'onde est faible : la même énergie s'étale sur un cercle plus grand.", "Loin de l'antenne, un petit bout de cercle est presque droit : c'est la « feuille » du chapitre 1.1."], "un émetteur de radio, une box wifi"],
  duo: ["Deux antennes", 20, [200, 78], "Deux fils qui oscillent ensemble. En chaque point, les deux ondes s'ajoutent.",
    ["Certaines directions restent toujours calmes : une onde y arrive en haut quand l'autre arrive en bas, et 1 − 1 = 0.", "Passez en vue « énergie » : les faisceaux apparaissent.", "Changez la longueur d'onde : les faisceaux tournent. C'est ainsi qu'une antenne 5G vise un téléphone sans bouger."], "les antennes réseau (chapitre 2.2), un casque antibruit"],
  mur: ["Un mur de métal", 32, [100, 78], "Une onde plane arrive de la gauche sur une plaque de métal.",
    ["Attendez que l'onde revienne : devant le mur, elle ne semble plus avancer, elle clignote sur place. C'est une onde stationnaire.", "Vue « énergie » : des bandes brillantes, espacées de λ/2, et des bandes noires où il n'y a jamais rien.", "Déplacez le capteur d'une bande à l'autre : sa courbe passe du maximum à zéro."], "les points chauds du micro-ondes (chapitre 1.4)"],
  fente: ["Une fente", 20, [215, 78], "Le même mur, percé d'une ouverture.",
    ["L'onde ne sort pas en ligne droite : elle s'étale en éventail. C'est la diffraction.", "Augmentez λ : l'éventail s'ouvre, puis presque plus rien ne passe quand la fente devient plus petite que λ/2.", "Diminuez λ : le faisceau devient étroit, presque un rayon de lumière."], "le wifi qui passe par une porte et tourne dans le couloir"],
  young: ["Deux fentes", 14, [225, 78], "L'expérience de Young (1801) : elle a convaincu que la lumière est une onde.",
    ["Chaque fente se comporte comme une petite antenne.", "Vue « énergie » : une alternance de rayons brillants et sombres. Deux lumières qui s'ajoutent peuvent donner du noir.", "Avec des grains, on n'aurait que deux taches."], "les reflets colorés d'un CD ou d'une bulle de savon"],
  cage: ["Une cage", 40, [165, 78], "Une boîte de métal avec une petite ouverture sur la gauche. L'antenne est dehors, le capteur dedans.",
    ["Avec cette grande longueur d'onde, le capteur ne reçoit presque rien : l'ouverture est plus petite que λ/2.", "Baissez λ vers 14 : l'onde entre et rebondit partout à l'intérieur.", "Même boîte, même trou : c'est le rapport entre le trou et λ qui décide."], "la porte du micro-ondes, le téléphone dans l'aluminium (chapitre 1.4)"],
  lentille: ["Une lentille", 12, [152, 78], "Un morceau de verre. L'onde y va 1,6 fois moins vite que dans le vide.",
    ["Regardez dans le verre : les bandes sont plus serrées. Même fréquence, vitesse plus faible, donc λ plus courte.", "Le milieu, plus épais, retarde davantage l'onde : elle ressort creusée et converge vers un point.", "Vue « énergie » : le foyer brille."], "les lunettes, l'œil, la loupe"],
  libre: ["À vous de dessiner", 18, [200, 78], "Une antenne et un espace vide : choisissez « dessiner du métal » et tracez ce que vous voulez avec la souris ou le doigt.",
    ["Un arc de cercle ouvert vers l'antenne, à sa gauche : vous venez de fabriquer une parabole.", "Deux murs parallèles : l'onde est guidée, comme dans un tunnel.", "Un petit objet, plus petit que λ : l'onde le contourne comme s'il n'existait pas."], "un plan de votre appartement, avec la box"]
};
function monter(h) {
  h.innerHTML = `
  <div class="seg o2-sc" role="group" aria-label="Scène" style="display:flex;flex-wrap:wrap;margin-bottom:8px">${Object.entries(SC).map(([k, v]) => `<button type="button" data-k="${k}">${v[0]}</button>`).join("")}</div>
  <p class="o2-in" aria-live="polite" style="margin:0 0 8px;font-size:.9rem"></p>
  <div style="display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin-bottom:8px">
    <div class="seg o2-vue" role="group" aria-label="Vue"><button type="button" data-v="0">le champ E</button><button type="button" data-v="1">l'énergie (moyenne)</button></div>
    <label style="font-size:.9rem"><input type="checkbox" class="o2-B"> champ magnétique</label>
    <div class="seg"><button type="button" class="o2-play"></button><button type="button" class="o2-pas">un pas</button><button type="button" class="o2-re">recommencer</button></div>
  </div>
  <canvas class="o2-cv" role="img" aria-label="Simulation d'une onde vue en coupe" style="width:100%;border-radius:8px 8px 0 0;display:block;cursor:crosshair"></canvas>
  <canvas class="o2-g" role="img" aria-label="Ce que mesure le capteur au cours du temps, et l'onde le long de la ligne pointillée" style="width:100%;border-radius:0 0 8px 8px;display:block"></canvas>
  <div style="display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:8px 0">
    <span style="font-size:.9rem">Sur l'image, je veux :</span>
    <div class="seg o2-ou" role="group" aria-label="Outil" style="display:flex;flex-wrap:wrap"><button type="button" data-o="capteur">déplacer le capteur</button><button type="button" data-o="metal">dessiner du métal</button><button type="button" data-o="verre">dessiner du verre</button><button type="button" data-o="gomme">effacer</button><button type="button" data-o="choc">lancer une impulsion</button></div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px 18px;font-size:.85rem">
    <label>Longueur d'onde : <b class="o2-lv"></b><input type="range" class="o2-l" min="12" max="44" step="1" style="width:100%;display:block"></label>
    <label>Vitesse du film<input type="range" class="o2-vi" min="1" max="5" step="1" value="2" style="width:100%;display:block"></label>
  </div>
  <p class="o2-ech muted" style="font-size:.8rem;margin:6px 0"></p>
  <p style="margin:8px 0 2px;font-size:.9rem"><b>Ce qu'il faut regarder</b></p><ol class="o2-rg" style="margin:0 0 6px;padding-left:1.4em;font-size:.9rem"></ol>
  <p class="o2-ex" style="margin:0;font-size:.9rem"></p>`;
  const q = s => h.querySelector(s), cv = q(".o2-cv"), g = cv.getContext("2d"), cg = q(".o2-g"), gg = cg.getContext("2d");
  const E = new Float32Array(N), Hx = new Float32Array(N), Hy = new Float32Array(N), M = new Float32Array(N), am = new Float32Array(N), ce = new Float32Array(N), mat = new Uint8Array(N);
  const TR = 420, tr = new Float32Array(TR); let ti = 0, tn = 0;
  let k = "antenne", lam = 26, src = [], plan = 0, pas = 0, vue = 0, outil = "capteur", cap = [185, 78], ref = .1, W = 800, H = 480, GH = 120;
  let joue = !matchMedia("(prefers-reduced-motion: reduce)").matches, vu = false, boucle = false, change = 0;
  const off = document.createElement("canvas"); off.width = NX; off.height = NY; const oc = off.getContext("2d"), im = oc.createImageData(NX, NY);
  const poser = (i, j, m) => { if (i < 0 || j < 0 || i >= NX || j >= NY) return; const c = i + j * NX; mat[c] = m; ce[c] = m === 1 ? 0 : S / (m === 2 ? 2.56 : 1); if (m === 1) E[c] = 0; };   // 2,56 = 1,6²
  function vider() { E.fill(0); Hx.fill(0); Hy.fill(0); M.fill(0); tr.fill(0); ti = tn = pas = 0; ref = .05; }
  function scene(n) {
    k = n; lam = SC[k][1]; cap = SC[k][2].slice(); mat.fill(0); ce.fill(S); vider();
    plan = k === "mur" || k === "fente" || k === "young" || k === "lentille" ? 1 : 0;
    src = k === "antenne" ? [[104, 78]] : k === "duo" ? [[90, 62], [90, 94]] : k === "cage" ? [[52, 78]] : k === "libre" ? [[90, 78]] : [];
    const P = 26;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const dx = Math.min(i, NX - 1 - i), dy = plan && (k === "mur" || i < MX - 30 || (k === "lentille" && i < 105)) ? 99 : Math.min(j, NY - 1 - j), d = Math.min(dx, dy);
      am[i + j * NX] = d < P ? 1 - .28 * ((P - d) / P) ** 3 : 1;
      if (k === "mur" && i >= 190 && i < 194) poser(i, j, 1);
      if (k === "fente" && i >= MX && i < MX + 3 && Math.abs(j - 77.5) > 9) poser(i, j, 1);
      if (k === "young" && i >= MX && i < MX + 3 && Math.abs(Math.abs(j - 77.5) - 17) > 4) poser(i, j, 1);
      if (k === "cage" && i >= 125 && i <= 205 && j >= 43 && j <= 113 && (i < 128 || i > 202 || j < 46 || j > 110) && !(i < 128 && Math.abs(j - 78) < 7)) poser(i, j, 1);
      if (k === "lentille" && Math.hypot(i - 145, j - 77.5) < 75 && Math.hypot(i - 34, j - 77.5) < 75) poser(i, j, 2);
    }
    maj(true);
  }
  function calcul() {
    for (let j = 0; j < NY - 1; j++) for (let c = j * NX, f = c + NX; c < f; c++) Hx[c] = (Hx[c] - S * (E[c + NX] - E[c])) * am[c];
    for (let j = 0; j < NY; j++) for (let c = j * NX, f = c + NX - 1; c < f; c++) Hy[c] = (Hy[c] + S * (E[c + 1] - E[c])) * am[c];
    for (let j = 0; j < NY; j++) for (let i = 1; i < NX; i++) { const c = i + j * NX; E[c] = (E[c] + ce[c] * (Hy[c] - Hy[c - 1] - Hx[c] + (j ? Hx[c - NX] : 0))) * am[c]; }
    pas++;
    const s = Math.sin(2 * Math.PI * S / lam * pas) * Math.min(1, pas / 60);
    for (const [x, y] of src) if (mat[x + y * NX] !== 1) E[x + y * NX] += .8 * s;
    if (plan) for (let j = 0; j < NY; j++) E[28 + j * NX] += .12 * s;
    const a = 1 / (4 * lam); for (let c = 0; c < N; c++) M[c] += a * (E[c] * E[c] - M[c]);
    tr[ti] = E[cap[0] + cap[1] * NX]; ti = (ti + 1) % TR; tn = Math.min(TR, tn + 1);
  }
  function image() {
    let s = 0, n = 0; for (let c = 3; c < N; c += 11) if (E[c] !== 0) { s += vue ? M[c] : E[c] * E[c]; n++; }
    const r = Math.max(.004, 2.4 * Math.sqrt(s / Math.max(1, n))); ref += (r - ref) * (pas < 200 ? .2 : .04);
    const d = im.data;
    for (let c = 0, p = 0; c < N; c++, p += 4) {
      let R, G, B;
      if (mat[c] === 1) { R = 203; G = 213; B = 225; }
      else if (vue) { const v = Math.min(1, M[c] / (ref * ref) * .8), w = Math.sqrt(v); R = 12 + 243 * Math.min(1, w * 1.25); G = 18 + 215 * w * w; B = 40 + 90 * w * (1 - w) + 120 * w ** 4; }
      else { const v = Math.max(-1, Math.min(1, E[c] / ref)), w = Math.abs(v) ** .75; if (v > 0) { R = 14 + 241 * w; G = 20 + 95 * w; B = 38 + 32 * w; } else { R = 14 + 40 * w; G = 20 + 140 * w; B = 38 + 217 * w; } }
      if (mat[c] === 2) { R = R * .8 + 40; G = G * .8 + 52; B = B * .8 + 50; }
      d[p] = R; d[p + 1] = G; d[p + 2] = B; d[p + 3] = 255;
    }
    oc.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(off, CX, CY, VX, VY, 0, 0, W, H);
    const X = x => (x - CX + .5) / VX * W, Y = y => (y - CY + .5) / VY * H;
    if (q(".o2-B").checked) {
      g.lineWidth = 1.3;
      for (let j = 8; j < NY; j += 10) for (let i = 8; i < NX; i += 10) {
        const c = i + j * NX, hx = Hx[c], hy = Hy[c], m = Math.hypot(hx, hy); if (mat[c] === 1 || m < ref * .08) continue;
        const L = Math.min(1, m / ref) * W / 34, u = hx / m, v = hy / m, x = X(i) + u * L / 2, y = Y(j) + v * L / 2, t = Math.min(5, L * .45);
        g.strokeStyle = "#6ee7b7"; g.beginPath(); g.moveTo(x - u * L, y - v * L); g.lineTo(x, y); g.lineTo(x - (u + v * .6) * t, y - (v - u * .6) * t); g.moveTo(x, y); g.lineTo(x - (u - v * .6) * t, y - (v + u * .6) * t); g.stroke();
      }
    }
    g.fillStyle = "#fde047"; for (const [x, y] of src) { g.beginPath(); g.arc(X(x), Y(y), 4, 0, 7); g.fill(); }
    if (plan) { g.fillStyle = "rgba(253,224,71,.6)"; g.fillRect(X(28) - 1, 0, 2, H); }
    g.setLineDash([5, 5]); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, Y(cap[1])); g.lineTo(W, Y(cap[1])); g.stroke(); g.setLineDash([]);
    g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.arc(X(cap[0]), Y(cap[1]), 8, 0, 7); g.stroke(); g.fillStyle = "#22c55e"; g.beginPath(); g.arc(X(cap[0]), Y(cap[1]), 4.5, 0, 7); g.fill();
    // règle : une longueur d'onde dans le vide
    const l = lam / VX * W; g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(14, H - 14); g.lineTo(14 + l, H - 14); g.moveTo(14, H - 19); g.lineTo(14, H - 9); g.moveTo(14 + l, H - 19); g.lineTo(14 + l, H - 9); g.stroke(); g.font = "600 13px sans-serif"; g.fillText("λ", 14 + l / 2 - 4, H - 20);
    courbes();
  }
  function courbes() {
    const et = W < 520, w = et ? W : W / 2, hh = 100;
    gg.fillStyle = "#0b1220"; gg.fillRect(0, 0, W, GH); gg.font = "12px sans-serif";
    const cadre = (x, y, t) => { gg.strokeStyle = "#334155"; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(x + 8, y + 62); gg.lineTo(x + w - 8, y + 62); gg.stroke(); gg.fillStyle = "#cbd5e1"; gg.fillText(t, x + 10, y + 16); };
    let ec = ref; for (let n = 0; n < tn; n++) ec = Math.max(ec, Math.abs(tr[(ti - tn + n + TR) % TR]));   // échelle commune : jamais écrêtée au capteur
    const y = v => 62 - 32 * Math.max(-1.15, Math.min(1.15, v / ec));
    cadre(0, 0, "Le capteur vert, au fil du temps"); gg.strokeStyle = "#4ade80"; gg.lineWidth = 2; gg.beginPath();
    for (let n = 0; n < tn; n++) { const v = tr[(ti - tn + n + TR) % TR], x = 8 + (w - 16) * (TR - tn + n) / TR; n ? gg.lineTo(x, y(v)) : gg.moveTo(x, y(v)); } gg.stroke();
    const x0 = et ? 0 : w, y0 = et ? hh : 0; cadre(x0, y0, "L'onde le long du pointillé, à cet instant"); gg.strokeStyle = "#fb923c"; gg.beginPath();
    for (let i = CX; i < NX - CX; i++) { const x = x0 + 8 + (w - 16) * (i - CX) / VX, v = y0 + y(E[i + cap[1] * NX]); i > CX ? gg.lineTo(x, v) : gg.moveTo(x, v); } gg.stroke();
    gg.fillStyle = "#4ade80"; gg.beginPath(); gg.arc(x0 + 8 + (w - 16) * (cap[0] - CX) / VX, y0 + y(E[cap[0] + cap[1] * NX]), 4, 0, 7); gg.fill();
  }
  function maj(texte) {
    const pr = (s, f) => h.querySelectorAll(s).forEach(b => b.setAttribute("aria-pressed", f(b.dataset)));
    pr(".o2-sc button", d => d.k === k); pr(".o2-vue button", d => +d.v === vue); pr(".o2-ou button", d => d.o === outil);
    q(".o2-play").textContent = joue ? "Pause" : "Lecture"; q(".o2-l").value = lam; q(".o2-lv").textContent = `${lam} cases`;
    q(".o2-ech").innerHTML = `La règle blanche mesure une longueur d'onde. L'image fait ${fr(VX / lam, 1)} λ de large : <b>${fr(VX / lam * .125, 1)} m</b> si c'est du wifi à 2,4 GHz (λ = 12,5 cm), ou <b>${fr(VX / lam * .55, 0)} millièmes de millimètre</b> si c'est de la lumière verte. Les équations sont les mêmes.`;
    cv.style.touchAction = outil === "metal" || outil === "verre" || outil === "gomme" ? "none" : "pan-y";
    if (texte) { const s = SC[k]; q(".o2-in").textContent = s[3]; q(".o2-rg").innerHTML = s[4].map(x => `<li>${x}</li>`).join(""); q(".o2-ex").innerHTML = `<b>Dans la vraie vie :</b> ${s[5]}.`; }
    if (!boucle) image();
  }
  function film() { if (!vu || !joue) { boucle = false; return; } const n = +q(".o2-vi").value; for (let i = 0; i < n; i++) calcul(); image(); requestAnimationFrame(film); }
  const lancer = () => { if (!boucle && vu && joue) { boucle = true; requestAnimationFrame(film); } };
  h.querySelectorAll(".o2-sc button").forEach(b => b.onclick = () => scene(b.dataset.k));
  h.querySelectorAll(".o2-vue button").forEach(b => b.onclick = () => { vue = +b.dataset.v; maj(); });
  h.querySelectorAll(".o2-ou button").forEach(b => b.onclick = () => { outil = b.dataset.o; maj(); });
  q(".o2-B").onchange = () => maj(); q(".o2-l").oninput = e => { lam = +e.target.value; pas = 0; maj(); };
  q(".o2-play").onclick = () => { joue = !joue; maj(); lancer(); }; q(".o2-pas").onclick = () => { joue = false; for (let i = 0; i < 3; i++) calcul(); boucle = false; maj(); }; q(".o2-re").onclick = () => { vider(); maj(); };
  let bas = false, av = null;
  const agir = e => {
    const r = cv.getBoundingClientRect(), i = CX + Math.floor((e.clientX - r.left) / r.width * VX), j = CY + Math.floor((e.clientY - r.top) / r.height * VY);
    if (outil === "capteur") { cap = [Math.max(CX, Math.min(NX - CX - 1, i)), Math.max(CY, Math.min(NY - CY - 1, j))]; tn = 0; }
    else if (outil === "choc") { for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) { const x = i + a, y = j + b; if (x > 1 && y > 1 && x < NX - 2 && y < NY - 2 && mat[x + y * NX] !== 1) E[x + y * NX] += ref * 6 * Math.exp(-(a * a + b * b) / 8); } }
    else { const m = outil === "metal" ? 1 : outil === "verre" ? 2 : 0, R = m === 1 ? 1 : 4, [px, py] = av || [i, j], n = Math.max(1, Math.abs(i - px), Math.abs(j - py)); for (let s = 0; s <= n; s++) { const x = Math.round(px + (i - px) * s / n), y = Math.round(py + (j - py) * s / n); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) poser(x + a, y + b, m); } av = [i, j]; }
    if (!boucle) image();
  };
  cv.onpointerdown = e => { bas = true; av = null; cv.setPointerCapture(e.pointerId); agir(e); };
  cv.onpointermove = e => { if (bas && outil !== "choc") agir(e); };
  cv.onpointerup = cv.onpointercancel = () => { bas = false; av = null; };
  function taille() { const w = Math.min(900, h.clientWidth); if (w < 50) return; const r = devicePixelRatio || 1; W = w; H = Math.round(w * VY / VX); GH = w < 520 ? 204 : 104; for (const [c, x, hh] of [[cv, g, H], [cg, gg, GH]]) { c.style.height = hh + "px"; c.style.maxWidth = "900px"; c.width = W * r; c.height = hh * r; x.setTransform(r, 0, 0, r, 0, 0); } image(); }
  new ResizeObserver(taille).observe(h);
  new IntersectionObserver(es => { vu = es[es.length - 1].isIntersecting; lancer(); }).observe(cv);
  scene("antenne"); taille();

}
window.Onde2D = { monter };
})();
