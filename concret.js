/* Télécoms : l'antenne qui capte (2.1) et les expériences à la maison (1.4).
   Antenne : dipôle mince de longueur L, courant sinusoïdal ; impédance par la méthode des f.é.m. induites (Balanis, Antenna Theory, chap. 8),
   fil de rayon λ/1000, récepteur de 73 Ω branché au centre. */
(() => {
"use strict";
const $ = s => document.querySelector(s), PI = Math.PI, C = 299792458;
const fr = (v, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const sig = v => v.toLocaleString("fr-FR", { maximumSignificantDigits: 2 });
const ouvre = (el, w, h) => { const l = el.clientWidth || w; return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="overflow:hidden;font-size:${Math.max(12, Math.min(23, 11 * w / l)).toFixed(1)}px">`; };   // texte lisible sur téléphone
const etroit = el => (el.clientWidth || 700) < 480;
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- 2.1 l'antenne qui capte ---------------- */
function Si(x) { let s = 0, t = x; for (let n = 0; n < 60; n++) { s += t / (2 * n + 1); t *= -x * x / ((2 * n + 2) * (2 * n + 3)); } return s; }
function Ci(x) { let s = 0.5772156649 + Math.log(x), t = 1; for (let n = 1; n < 60; n++) { t *= -x * x / ((2 * n - 1) * (2 * n)); s += t / (2 * n); } return s; }
const memo = {};
function dipole(u) {                                  // u = L/λ ; renvoie R, X (Ω) au centre et la longueur efficace / λ
  if (memo[u]) return memo[u];
  const k = 2 * PI * u, s2 = Math.sin(k / 2) ** 2, a2 = 2 * k * 1e-6 / (u * u) , n = 400; let r = 0;
  for (let i = 0; i < n; i++) { const th = (i + .5) * PI / n; r += (Math.cos(k / 2 * Math.cos(th)) - Math.cos(k / 2)) ** 2 / Math.sin(th) * PI / n; }
  const X = 30 * (2 * Si(k) + Math.cos(k) * (2 * Si(k) - Si(2 * k)) - Math.sin(k) * (2 * Ci(k) - Ci(2 * k) - Ci(a2)));
  return memo[u] = { R: 60 * r / s2, X: X / s2, h: Math.tan(k / 4) / PI };
}
const RL = 73;
function recu(u, ang, lam, E) {                       // courant (A) au centre, sa phase, puissance (W) dans le récepteur
  const d = dipole(u), V = E * d.h * lam * Math.cos(ang), z2 = (d.R + RL) ** 2 + d.X ** 2;
  return { I: V / Math.sqrt(z2), ph: -Math.atan2(d.X, d.R + RL), P: V * V * RL / (2 * z2), d };
}
function antenne() {
  const cv = $("#an-cv"); if (!cv) return;
  const g = cv.getContext("2d"), S = { ang: 0, u: .48, f: 800e6, t: 0 };
  let W = 800, H = 360, vu = false, boucle = false, last = 0, joue = !calme();
  let Pmax = 0, umax = 0; for (let i = 5; i <= 85; i++) { const p = recu(i / 100, 0, 1, 1).P; if (p > Pmax) { Pmax = p; umax = i / 100; } }
  function fl(x, y, dy, c, w) { if (Math.abs(dy) < 5) return; const h = Math.min(7, Math.abs(dy) * .5) * Math.sign(dy); g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + dy - h); g.stroke(); g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x - 4, y + dy - h); g.lineTo(x + 4, y + dy - h); g.fill(); }
  function dessin() {
    const r = recu(S.u, S.ang, 1, 1), q = Math.sqrt(r.P / Pmax), e = Math.cos(S.t), cx = W / 2, cy = H / 2;
    g.fillStyle = "#0f172a"; g.fillRect(0, 0, W, H);
    g.fillStyle = `rgba(${e > 0 ? "239,68,68" : "59,130,246"},${.16 * Math.abs(e)})`; g.fillRect(0, 0, W, H);
    for (let x = 28; x < W; x += 48) for (let y = 34; y < H; y += 58) fl(x, y + 17 * e, -34 * e, "rgba(251,146,60,.55)", 1.5);
    const demi = S.u * (H - 40) / .85 / 2, ux = Math.sin(S.ang), uy = -Math.cos(S.ang), k = 2 * PI * S.u;
    g.strokeStyle = "#cbd5e1"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(cx - ux * demi, cy - uy * demi); g.lineTo(cx + ux * demi, cy + uy * demi); g.stroke(); g.lineCap = "butt";
    let m = 0; for (let i = 0; i <= 20; i++) m = Math.max(m, Math.abs(Math.sin(k / 2 * (1 - i / 20))));
    const N = 26, dep = 13 * q * Math.sin(S.t + r.ph);                     // déplacement des électrons, très exagéré (charge négative : vitesse opposée au courant)
    for (let i = 0; i < N; i++) { const s = -1 + 2 * (i + .5) / N, d = s * demi - dep * Math.sin(k / 2 * (1 - Math.abs(s))) / m; g.fillStyle = "#1d4ed8"; g.beginPath(); g.arc(cx + ux * d, cy + uy * d, 3, 0, 7); g.fill(); }
    const lum = q * q * Math.cos(S.t + r.ph) ** 2;                         // récepteur, au centre
    g.fillStyle = "#0f172a"; g.strokeStyle = "#facc15"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 13, 0, 7); g.fill(); g.stroke();
    g.fillStyle = `rgba(250,204,21,${lum})`; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.fill();
  }
  function courbe() {
    const el = $("#an-courbe"), w = etroit(el) ? 480 : 900, h = 170, x = u => 50 + (u - .05) / .8 * (w - 70), y = p => 130 - 110 * p, c2 = Math.cos(S.ang) ** 2;
    let s = ouvre(el, w, h) + `<path d="`;
    for (let i = 10; i <= 170; i++) { const u = i / 200; s += (i === 10 ? "M" : "L") + x(u).toFixed(1) + "," + y(recu(u, S.ang, 1, 1).P / Pmax).toFixed(1); }
    s += `" fill="none" stroke="#f97316" stroke-width="2.5"/><line x1="50" x2="${w - 20}" y1="130" y2="130" stroke="#94a3b8"/>`;
    for (const [u, l] of [[.1, "λ/10"], [.25, "λ/4"], [.5, "λ/2"], [.75, "3λ/4"]]) s += `<line x1="${x(u)}" x2="${x(u)}" y1="130" y2="135" stroke="#94a3b8"/><text x="${x(u)}" y="150" text-anchor="middle">${l}</text>`;
    s += `<text x="46" y="24" text-anchor="end">max</text><text x="44" y="134" text-anchor="end">0</text><text x="${w - 20}" y="166" text-anchor="end">longueur du fil</text>`;
    s += `<circle cx="${x(S.u)}" cy="${y(recu(S.u, S.ang, 1, 1).P / Pmax)}" r="6" fill="#dc2626"/></svg>`;
    el.innerHTML = s;
  }
  function maj() {
    const lam = C / S.f, r = recu(S.u, S.ang, lam, 1e-3), p = r.P / (Pmax * lam * lam * 1e-6), a = Math.round(S.ang * 180 / PI), L = S.u * lam;
    $("#an-ang-v").textContent = a + "°"; $("#an-l-v").textContent = `${fr(S.u, 2)} λ, soit ${L >= 1 ? fr(L, 2) + " m" : fr(L * 100, 1) + " cm"}`;
    document.querySelectorAll("#an-f button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.f === S.f)); $("#an-play").textContent = joue ? "Pause" : "Lecture";
    const w = r.P, tx = w < 1e-15 ? "presque rien" : w >= 1e-9 ? sig(w * 1e9) + " nW" : w >= 1e-12 ? sig(w * 1e12) + " pW" : sig(w * 1e15) + " fW";
    $("#an-txt").innerHTML = `Puissance reçue : <b>${fr(p * 100, p < .01 ? 2 : 0)} %</b> du maximum, soit <b>${tx}</b> pour un champ de 1 mV/m. ` +
      (a >= 80 ? "Le fil est presque perpendiculaire à E : les électrons sont poussés en travers du fil, où ils n'ont pas la place de bouger. Presque aucun courant." :
       a >= 25 ? `Seule la part de E qui est le long du fil compte : cos ${a}° = ${fr(Math.cos(S.ang), 2)}. La puissance varie comme son carré.` :
       S.u < .3 ? "Fil trop court : les charges s'accumulent aussitôt aux extrémités et repoussent les suivantes. Le va-et-vient reste minuscule." :
       S.u > .6 ? "Fil trop long pour ce récepteur : le va-et-vient n'est plus en rythme avec l'onde." :
       "Le fil est aligné sur E, et sa longueur est proche de λ/2 : le va-et-vient des électrons est en rythme avec l'onde. C'est la résonance.");
    courbe(); if (!boucle) dessin();
  }
  function image(n) { if (!vu || !joue) { boucle = false; return; } if (last) S.t += Math.min(n - last, 50) / 1000 * 2.4; last = n; dessin(); requestAnimationFrame(image); }
  const lancer = () => { if (!boucle && vu && joue) { boucle = true; last = 0; requestAnimationFrame(image); } };
  $("#an-ang").oninput = e => { S.ang = +e.target.value * PI / 180; maj(); };
  $("#an-l").oninput = e => { S.u = +e.target.value; maj(); };
  document.querySelectorAll("#an-f button").forEach(b => b.onclick = () => { S.f = +b.dataset.f; maj(); });
  $("#an-play").onclick = () => { joue = !joue; maj(); lancer(); };
  const taille = () => { const w = Math.min(900, cv.parentElement.clientWidth - 36), r = devicePixelRatio || 1; if (w < 50) return; W = w; H = Math.round(Math.max(280, w * .42)); cv.style.height = H + "px"; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); dessin(); };
  new ResizeObserver(taille).observe(cv.parentElement);
  new IntersectionObserver(es => { vu = es[es.length - 1].isIntersecting; lancer(); }).observe(cv);
  taille(); maj();
}

/* ---------------- 1.4 les expériences ---------------- */
function four() {
  const el = $("#ex-four"); if (!el) return;
  const d = +$("#ex-four-d").value, c = 2 * d / 100 * 2.45e9, w = 700, x0 = 30, k = 40;            // 40 unités par cm
  $("#ex-four-v").textContent = fr(d, 1) + " cm";
  let s = ouvre(el, w, 156) + `<rect x="${x0}" y="86" width="640" height="34" rx="5" fill="#7c4a21"/>`, a = "", b = "";
  for (let i = 0; i <= 640; i += 4) { const v = 30 * Math.sin(PI * i / (d * k)); a += (i ? "L" : "M") + (x0 + i) + "," + (46 - v).toFixed(1); b += (i ? "L" : "M") + (x0 + i) + "," + (46 + v).toFixed(1); }
  s += `<path d="${a}" fill="none" stroke="#f97316" stroke-width="2"/><path d="${b}" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="4 4"/>`;
  const p = []; for (let i = d * k / 2; i < 640; i += d * k) { p.push(x0 + i); s += `<ellipse cx="${x0 + i}" cy="103" rx="20" ry="12" fill="#c98a4b"/>`; }
  if (p[1]) s += `<line x1="${p[0]}" x2="${p[1]}" y1="132" y2="132" stroke="#64748b"/><text x="${(p[0] + p[1]) / 2}" y="151" text-anchor="middle">${fr(d, 1)} cm = λ/2</text>`;
  el.innerHTML = s + "</svg>";
  $("#ex-four-t").innerHTML = `c = λ × f = 2 × ${fr(d / 100, 3)} m × 2,45 × 10⁹ Hz = <b>${fr(c / 1000)} km/s</b>, soit ${fr(Math.abs(c / C - 1) * 100, 1)} % d'écart avec la vraie valeur (299 792 km/s).`;
}
function pola() {
  const el = $("#ex-pola"); if (!el) return;
  const a = +$("#ex-pola-a").value, i = Math.cos(a * PI / 180) ** 2; $("#ex-pola-v").textContent = a + "°";
  const grille = (cx, r, rot, f) => { let l = ""; for (let y = -r + 8; y < r; y += 10) { const h = Math.sqrt(r * r - y * y); l += `<line x1="${y}" x2="${y}" y1="${-h}" y2="${h}" stroke="#94a3b8" stroke-width="1.4"/>`; } return `<g transform="translate(${cx},75) rotate(${rot})"><circle r="${r}" fill="${f}" stroke="#475569" stroke-width="2"/>${l}</g>`; };
  const v = Math.round(20 + 235 * Math.sqrt(i));
  const n = etroit(el);
  el.innerHTML = ouvre(el, 700, 165) + `<rect x="60" y="20" width="170" height="110" rx="6" fill="#e0f2fe" stroke="#475569" stroke-width="2"/><line x1="145" x2="145" y1="40" y2="110" stroke="#f97316" stroke-width="4"/><path d="M145 32l-6 11h12zM145 118l-6-11h12z" fill="#f97316"/><text x="145" y="152" text-anchor="middle">${n ? "l'écran" : "l'écran : E dans une seule direction"}</text>${grille(350, 52, a, "#f1f5f9")}<text x="350" y="152" text-anchor="middle">${n ? "le verre" : "le verre polarisant"}</text><circle cx="555" cy="75" r="52" fill="rgb(${v},${v},${v})" stroke="#475569" stroke-width="2"/><text x="555" y="152" text-anchor="middle">${n ? "vu" : "ce que vous voyez"} : ${fr(i * 100)} %</text></svg>`;
}
function ciel() {
  const el = $("#ex-ciel"); if (!el) return;
  const h = +$("#ex-ciel-h").value; $("#ex-ciel-v").textContent = h + "°";
  const m = 1 / (Math.sin(h * PI / 180) + 0.50572 * (h + 6.07995) ** -1.6364);                    // masse d'air (Kasten et Young, 1989)
  const L = [["rouge", .65, "#dc2626"], ["vert", .55, "#16a34a"], ["bleu", .45, "#2563eb"]], T = L.map(([, l]) => Math.exp(-0.00864 * l ** -4.08 * m));   // diffusion par l'air pur seul
  const mx = Math.max(...T), rgb = T.map(t => Math.round(255 * (t / mx) ** (1 / 2.2)));
  let s = ouvre(el, 700, 130) + `<rect width="150" height="130" rx="6" fill="#0f172a"/><circle cx="75" cy="58" r="34" fill="rgb(${rgb})"/><text x="75" y="118" text-anchor="middle" style="fill:#e2e8f0">le Soleil</text>`;
  L.forEach(([n, , c], i) => { const y = 14 + i * 38; s += `<text x="175" y="${y + 17}">${n}</text><rect x="245" y="${y}" width="360" height="24" rx="4" fill="#94a3b8" fill-opacity=".25"/><rect x="245" y="${y}" width="${360 * T[i]}" height="24" rx="4" fill="${c}"/><text x="615" y="${y + 17}">${fr(T[i] * 100, T[i] < .1 ? 1 : 0)} %</text>`; });
  el.innerHTML = s + "</svg>";
  $("#ex-ciel-t").innerHTML = `La lumière traverse <b>${fr(m, 1)} fois</b> l'épaisseur d'air qu'elle traverse au zénith. Les barres montrent ce qui arrive tout droit jusqu'à vous ; le reste, surtout du bleu, part dans toutes les directions : c'est le ciel.`;
}
function badge() {
  const el = $("#ex-nfc"); if (!el) return;
  const d = +$("#ex-nfc-d").value, R = 3.5, q = (R * R / (R * R + d * d)) ** 1.5; $("#ex-nfc-v").textContent = fr(d, 1) + " cm";
  let s = ouvre(el, 700, 176) + `<rect x="250" y="136" width="200" height="16" rx="4" fill="#475569"/><text x="350" y="172" text-anchor="middle">le terminal</text>`;
  for (let i = 1; i <= 5; i++) s += `<ellipse cx="${350 - 18 * i}" cy="130" rx="${15 * i}" ry="${22 * i}" fill="none" stroke="#14b8a6" stroke-opacity="${.9 - .14 * i}" stroke-width="1.6"/><ellipse cx="${350 + 18 * i}" cy="130" rx="${15 * i}" ry="${22 * i}" fill="none" stroke="#14b8a6" stroke-opacity="${.9 - .14 * i}" stroke-width="1.6"/>`;
  const y = 122 - d * 9.5;
  el.innerHTML = s + `<rect x="275" y="${y}" width="150" height="9" rx="3" fill="#7c3aed"/><text x="440" y="${y + 9}">la carte</text><circle cx="600" cy="75" r="26" fill="#facc15" fill-opacity="${q * q}" stroke="#a16207" stroke-width="2"/><text x="600" y="120" text-anchor="middle">puissance</text></svg>`;
  $("#ex-nfc-t").innerHTML = `Tension créée dans la carte : <b>${fr(q * 100)} %</b> de sa valeur au contact ; puissance : <b>${fr(q * q * 100, q * q < .1 ? 1 : 0)} %</b>.`;
}
function init() {
  antenne();
  for (const [f, id] of [[four, "#ex-four-d"], [pola, "#ex-pola-a"], [ciel, "#ex-ciel-h"], [badge, "#ex-nfc-d"]]) { const e = $(id); if (e) { e.oninput = f; f(); addEventListener("resize", f); } }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
