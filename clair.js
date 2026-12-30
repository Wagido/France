/* Télécoms : le voyage d'un « bonjour », le filet de l'antenne (2.2), les niveaux de Shannon (5), écouter l'AM et la FM (6), l'écho et l'OFDM (7), l'addition qui sort le GPS du bruit (14). */
(() => {
"use strict";
const $ = s => document.querySelector(s), PI = Math.PI;
const fr = (v, d = 0) => v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = v => v.toLocaleString("fr-FR", { maximumSignificantDigits: 2 });
const svg = (el, w, h, c) => { const l = el.clientWidth || w; el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="overflow:hidden;font-size:${Math.max(12, Math.min(22, 11 * w / l)).toFixed(1)}px">${c}</svg>`; };
const petit = el => (el.clientWidth || 700) < 480;
const tire = g => { let a = g; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * PI * r());
const lie = (id, f) => { const e = $(id); if (e) { e.addEventListener("input", f); f(); addEventListener("resize", f); } };
const OR = "#f97316", BL = "#2563eb", VE = "#16a34a", RO = "#dc2626", GR = "#94a3b8", VI = "#7c3aed";

/* ---------------- le voyage d'un « bonjour » ---------------- */
const voix = t => { const e = t < .42 ? Math.sin(PI * t / .42) ** .8 : Math.sin(PI * (t - .42) / .58) ** .7 * .85; return e * (.6 * Math.sin(2 * PI * 9 * t) + .3 * Math.sin(2 * PI * 21 * t + 1) + .22 * Math.sin(2 * PI * 38 * t)); };
const trace = (x0, w, y, h, f, c, e = 2) => { let d = ""; for (let i = 0; i <= 240; i++) d += (i ? "L" : "M") + (x0 + w * i / 240).toFixed(1) + "," + (y - h * f(i / 240)).toFixed(1); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}"/>`; };
const T = (x, y, s, a = "middle", p = "") => `<text x="${x}" y="${y}" text-anchor="${a}" ${p}>${s}</text>`;
const lien = (id, t) => `<a href="#telecom" data-to="${id}">${t}</a>`;
const VOY = [
  ["Votre bouche", "une vibration de l'air", "Vous dites « bonjour ». Vos cordes vocales poussent l'air, puis le relâchent, quelques centaines de fois par seconde. Des zones d'air un peu serré et un peu détendu s'éloignent de vous à 340 m/s. C'est encore du son : une onde, mais mécanique.", "", () => { let s = ""; const r = tire(3); for (let i = 0; i < 900; i++) { const x = r() * 660, dx = 13 * Math.sin(2 * PI * x / 110); s += `<circle cx="${(20 + x + dx).toFixed(1)}" cy="${(20 + r() * 130).toFixed(1)}" r="1.7" fill="${BL}"/>`; } return s + T(350, 178, "les molécules d'air, serrées puis détendues"); }],
  ["Le micro", "une tension électrique", "L'air fait bouger une membrane plus fine qu'un cheveu. Ce mouvement devient une tension : quand la membrane avance, la tension monte ; quand elle recule, elle descend. La courbe électrique est le portrait du son.", "", () => `<line x1="20" x2="680" y1="85" y2="85" stroke="${GR}"/>` + trace(20, 660, 85, 66, voix, OR, 2.5) + T(350, 178, "la tension du micro pendant le mot")],
  ["Les nombres", "256 000 bits par seconde", "Un téléphone ne garde pas une courbe, il garde des nombres. Il mesure la tension 16 000 fois par seconde et arrondit chaque mesure sur 16 bits. Une seconde de voix : 16 000 × 16 = 256 000 bits.", lien("tc-fourier", "chapitre 4 : l'échantillonnage"), () => { let s = trace(20, 660, 85, 62, t => voix(.1 + t * .1), "#cbd5e1", 2); for (let i = 0; i <= 33; i++) { const x = 20 + 20 * i, y = 85 - 62 * voix(.1 + i / 33 * .1); s += `<line x1="${x}" x2="${x}" y1="85" y2="${y}" stroke="${VI}"/><circle cx="${x}" cy="${y}" r="4" fill="${VI}"/>`; } return s + T(350, 178, "un petit morceau du mot : une mesure par point"); }],
  ["La compression", "20 000 bits par seconde", "Le téléphone jette ce que votre oreille n'entendra pas, et décrit le reste : « telle note, telle force, tel souffle ». Il reste environ 20 000 bits par seconde, douze fois moins. Votre seconde de voix tient dans 2,5 kilooctets, moins qu'une petite icône.", "", () => `<rect x="30" y="34" width="640" height="34" rx="4" fill="${VI}"/><rect x="30" y="104" width="50" height="34" rx="4" fill="${VE}"/>` + T(350, 57, "avant : 256 000 bits", "middle", 'style="fill:#fff"') + T(92, 127, "après : 20 000 bits", "start") + T(350, 178, "les deux barres sont à la même échelle")],
  ["Les paquets", "2 enveloppes chiffrées", "Le message est chiffré : seul le téléphone de votre ami a la clé. Puis il est coupé en paquets d'environ 1 400 octets, chacun avec l'adresse du destinataire et un numéro. Ils peuvent prendre des chemins différents : on les remettra dans l'ordre.", lien("tc-internet", "chapitre 13 : internet"), () => [1, 2].map((n, i) => `<g transform="translate(${120 + i * 250},28)"><rect width="210" height="112" rx="6" fill="#fef9c3" stroke="#a16207" stroke-width="2"/><path d="M0 4L105 62L210 4" fill="none" stroke="#a16207" stroke-width="2"/><text x="105" y="88" text-anchor="middle" style="fill:#713f12">paquet ${n} sur 2</text></g>`).join("") + T(350, 178, "le contenu est illisible en route, l'adresse ne l'est pas")],
  ["L'onde", "environ 5 000 symboles", "On ajoute des bits de secours pour réparer les erreurs. Puis on dessine les bits sur une onde radio : par groupes de 6, chaque groupe choisit une force et un décalage de l'onde. C'est un symbole. Le mot est maintenant un motif dans une onde à 800 MHz.", lien("tc-modul", "chapitre 6 : les modulations") + ", " + lien("tc-ofdm", "7 : l'OFDM"), () => { const g = ["011010", "110001", "000111", "101100"], a = [.95, .45, .75, .3], p = [0, 2, 4, 1]; let s = ""; g.forEach((b, i) => { s += trace(20 + 165 * i, 165, 80, 52, t => a[i] * Math.sin(2 * PI * 3 * t + p[i]), OR, 2.5) + T(102 + 165 * i, 160, b) + `<line x1="${20 + 165 * i}" x2="${20 + 165 * i}" y1="20" y2="140" stroke="${GR}" stroke-dasharray="4 4"/>`; }); return s; }],
  ["L'antenne", "une onde dans l'air", "Le courant fait danser les électrons de l'antenne, et l'onde part dans toutes les directions à 300 000 km/s. L'antenne-relais, à 800 m, la reçoit 3 millionièmes de seconde plus tard. Il ne lui parvient qu'une part infime de la puissance émise : elle suffit.", lien("tc-capte", "chapitre 2 : l'antenne") + ", " + lien("tc-propag", "3 : la propagation"), () => { let s = `<clipPath id="vo-cl"><rect width="700" height="156"/></clipPath><g clip-path="url(#vo-cl)">`; for (let i = 1; i < 12; i++) s += `<circle cx="70" cy="85" r="${i * 50}" fill="none" stroke="${i % 2 ? RO : BL}" stroke-width="3" stroke-opacity="${(1 / (1 + i * .35)).toFixed(2)}"/>`; return s + `</g><rect x="58" y="63" width="24" height="44" rx="5" fill="#334155"/><path d="M600 150L620 40L640 150M607 112H633M612 84H628" fill="none" stroke="#334155" stroke-width="4"/><rect x="608" y="22" width="24" height="26" rx="3" fill="#334155"/>` + T(350, 178, "votre téléphone, et l'antenne-relais à 800 m"); }],
  ["La fibre", "des éclairs de lumière", "Au pied de l'antenne-relais, tout change de forme : les bits deviennent des variations d'une lumière infrarouge dans un fil de verre fin comme un cheveu. Mêmes équations de Maxwell, fréquence 240 000 fois plus élevée. Votre mot file vers la côte atlantique.", lien("tc-fibre", "chapitre 11 : la fibre"), () => { let s = `<rect x="0" y="52" width="700" height="66" fill="#bae6fd" fill-opacity=".55"/><rect x="0" y="70" width="700" height="30" fill="#7dd3fc" fill-opacity=".8"/>`, d = "M0,85"; for (let i = 0; i < 12; i++) d += `L${30 + 60 * i},${i % 2 ? 99 : 71}`; s += `<path d="${d}" fill="none" stroke="${RO}" stroke-width="3"/>`; return s + T(350, 178, "la lumière rebondit et reste prisonnière du cœur de la fibre"); }],
  ["L'océan", "6 500 km en 33 millisecondes", "Un câble gros comme un tuyau d'arrosage, posé au fond de l'Atlantique. Tous les 80 km environ, un amplificateur redonne de la force à la lumière. La traversée dure 33 millisecondes : pendant ce temps, le son de votre voix a parcouru 11 mètres. Votre mot est à New York avant d'avoir traversé la rue.", lien("tc-cables", "chapitre 12 : câbles et satellites"), () => { let s = `<path d="M0 40L60 40L110 130L590 130L640 40L700 40V190H0Z" fill="#a8a29e"/><path d="M52 48L110 130H590L648 48Z" fill="#38bdf8" fill-opacity=".45"/><path d="M50 40L108 126H592L650 40" fill="none" stroke="#1e293b" stroke-width="4"/>`; for (let x = 140; x < 590; x += 45) s += `<rect x="${x}" y="121" width="14" height="10" rx="3" fill="${OR}"/>`; return s + T(4, 28, "Brest", "start") + T(696, 28, "New York", "end") + T(350, 178, "les amplificateurs, en orange (il y en a en vrai environ 80)", "middle", 'style="fill:#1c1917"'); }],
  ["Les serveurs", "stocké, puis redirigé", "Le message ne va pas directement chez votre ami : il passe par les ordinateurs du service de messagerie. Si son téléphone est éteint, il y attend, toujours chiffré. Sinon, il repart aussitôt vers l'antenne-relais la plus proche de lui.", lien("tc-mobile", "chapitre 10 : le téléphone mobile"), () => [0, 1, 2, 3, 4].map(i => `<g transform="translate(${130 + 90 * i},24)"><rect width="76" height="122" rx="5" fill="#334155"/>${[0, 1, 2, 3, 4].map(j => `<rect x="8" y="${10 + 22 * j}" width="60" height="13" rx="2" fill="#64748b"/><circle cx="60" cy="${16.5 + 22 * j}" r="3" fill="${(i * 3 + j) % 4 ? "#4ade80" : "#facc15"}"/>`).join("")}</g>`).join("") + T(350, 178, "un centre de données")],
  ["L'autre téléphone", "le même chemin, à l'envers", "L'onde fait bouger les électrons de son antenne. Il retrouve les symboles, répare les bits abîmés, remet les paquets dans l'ordre, déchiffre, reconstruit la courbe. Cette courbe pousse la membrane du haut-parleur, qui pousse l'air.", lien("tc-shannon", "chapitre 5 : jusqu'où peut-on aller ?"), () => trace(20, 200, 85, 45, t => (.2 + .8 * Math.sin(PI * t)) * Math.sin(2 * PI * 9 * t), OR) + T(250, 91, "→") + T(330, 91, "0110 1001") + T(415, 91, "→") + trace(450, 230, 85, 50, voix, BL, 2.5) + T(120, 160, "l'onde") + T(330, 160, "les bits") + T(565, 160, "le son")],
  ["Son oreille", "« bonjour »", "Du départ à l'arrivée : un à deux dixièmes de seconde, presque tout en calculs et en files d'attente, pas en voyage. Le mot a sans cesse changé de forme : air, tension, nombres, onde radio, lumière, puis tout le chemin inverse jusqu'à l'air. Une seule chose est restée la même d'un bout à l'autre : l'information.", "", () => trace(20, 300, 80, 50, voix, OR, 2.5) + trace(380, 300, 80, 50, voix, BL, 2.5) + T(170, 160, "ce que vous avez dit") + T(530, 160, "ce qu'il entend")]
];
function voyage() {
  const h = $("#vo-hote"); if (!h) return; let i = 0;
  h.innerHTML = `<div class="vo-fr" style="display:flex;gap:3px;margin-bottom:10px" role="group" aria-label="Étapes du voyage">${VOY.map((v, k) => `<button type="button" data-i="${k}" aria-label="Étape ${k + 1} : ${v[0]}" title="${v[0]}" style="flex:1;min-width:0;height:28px;border:0;border-radius:5px;cursor:pointer;font:inherit;font-size:.75rem;padding:0"></button>`).join("")}</div>
  <div aria-live="polite"><p class="vo-t" style="margin:0 0 2px;font-size:1.05rem"></p><p class="vo-f muted" style="margin:0 0 6px;font-size:.88rem"></p></div>
  <div class="vo-d chart" style="max-width:760px"></div><p class="vo-x" style="margin:8px 0 6px;min-height:6.2em"></p>
  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="seg"><button type="button" class="vo-a">← avant</button><button type="button" class="vo-b">étape suivante →</button></div><span class="vo-l" style="font-size:.88rem"></span></div>`;
  const q = s => h.querySelector(s);
  const m = () => { const v = VOY[i]; q(".vo-t").innerHTML = `<b>${i + 1}. ${v[0]}</b>`; q(".vo-f").innerHTML = `Forme du message : <b>${v[1]}</b>`; svg(q(".vo-d"), 700, 190, v[4]()); q(".vo-x").textContent = v[2]; q(".vo-l").innerHTML = v[3] ? "Pour comprendre : " + v[3] : "";
    h.querySelectorAll(".vo-fr button").forEach((b, k) => { b.style.background = k === i ? OR : k < i ? "#fdba74" : "var(--line)"; b.style.color = k <= i ? "#431407" : "var(--muted)"; b.textContent = k + 1; b.setAttribute("aria-current", k === i ? "step" : "false"); });
    q(".vo-a").style.visibility = i ? "visible" : "hidden"; q(".vo-b").textContent = i === VOY.length - 1 ? "recommencer" : "étape suivante →"; };
  h.querySelectorAll(".vo-fr button").forEach(b => b.onclick = () => { i = +b.dataset.i; m(); });
  q(".vo-a").onclick = () => { i = Math.max(0, i - 1); m(); }; q(".vo-b").onclick = () => { i = (i + 1) % VOY.length; m(); };
  m(); addEventListener("resize", m);
}

/* ---------------- 2.2 le filet ---------------- */
function filet() {
  const el = $("#fi-d"), f = 10 ** +$("#fi-f").value * 1e9, l = 29.979 / (f / 1e9), A = l * l / (4 * PI), c = Math.sqrt(A), k = 14;
  $("#fi-v").textContent = f < 1e9 ? fr(f / 1e6) + " MHz" : fr(f / 1e9, 1) + " GHz";
  const s = c * k;
  svg(el, 700, 200, `<rect x="${200 - s / 2}" y="${90 - s / 2}" width="${s}" height="${s}" fill="${OR}" fill-opacity=".45" stroke="${OR}" stroke-width="2"/>` + T(200, 192, `le filet : ${sg(A)} cm²`) + `<rect x="${480 - 8.56 * k / 2}" y="${90 - 5.4 * k / 2}" width="${8.56 * k}" height="${5.4 * k}" rx="7" fill="${VI}" fill-opacity=".75"/><rect x="${480 - 8.56 * k / 2 + 12}" y="78" width="18" height="14" rx="3" fill="#facc15"/>` + T(480, 192, "une carte bancaire : 46 cm²"));
  $("#fi-t").innerHTML = `À cette fréquence, λ = ${sg(l)} cm. Une petite antenne ordinaire ramasse l'énergie qui passe dans <b>${sg(A)} cm²</b>, ${A < 95 ? `soit <b>${fr(112 / A)} fois moins</b> qu'à 800 MHz. Même onde à l'arrivée, filet plus petit.` : "un carré d'environ 11 cm de côté ou plus, bien plus grand que l'antenne elle-même : elle capte l'onde tout autour d'elle."}`;
}

/* ---------------- 5. les niveaux ---------------- */
function niveaux() {
  const el = $("#ni-d"), M = 2 ** +$("#ni-m").value, snr = 10 ** (+$("#ni-s").value / 10), H = 230, n = petit(el) ? 60 : 130, r = tire(11);
  const P = (M + 1) / (3 * (M - 1)), sig = Math.sqrt(P / snr), pas = 2 / (M - 1), Y = v => H / 2 - 82 * v; let s = "", ko = 0;
  for (let i = 0; i < M; i++) { const y = Y(-1 + i * pas); s += `<line x1="70" x2="690" y1="${y}" y2="${y}" stroke="${GR}" stroke-opacity=".7"/>` + (M <= 8 ? T(62, y + 4, i.toString(2).padStart(Math.log2(M), "0"), "end") : ""); }
  let faux = 0; const essai = () => { const k = Math.floor(r() * M), v = -1 + k * pas + sig * gauss(r), d = Math.max(0, Math.min(M - 1, Math.round((v + 1) / pas))); return [v, d !== k]; };
  for (let i = 0; i < n; i++) { const [v, e] = essai(); s += `<circle cx="${80 + 605 * i / n}" cy="${Math.max(6, Math.min(H - 6, Y(v)))}" r="${e ? 5 : 3.4}" fill="${e ? RO : BL}"/>`; }
  for (let i = 0; i < 6000; i++) if (essai()[1]) faux++;
  ko = faux / 6000; svg(el, 700, H, s);
  $("#ni-mv").textContent = `${M} niveaux`; $("#ni-sv").textContent = `${fr(snr)} fois le bruit`;
  const max = Math.sqrt(1 + snr);
  $("#ni-t").innerHTML = `Chaque mesure porte <b>${Math.log2(M)} bit${M > 2 ? "s" : ""}</b>. Niveaux confondus : <b style="color:${ko > .02 ? RO : VE}">${ko < .0005 ? "presque aucun" : fr(ko * 100, ko < .1 ? 1 : 0) + " %"}</b>. Avec un signal ${fr(snr)} fois plus fort que le bruit, Shannon dit qu'on peut distinguer au mieux √(1 + ${fr(snr)}) ≈ <b>${fr(max, max < 10 ? 1 : 0)} niveaux</b>${M > max ? " : vous en demandez trop, aucun codage ne pourra réparer." : ko > .001 ? " : vous êtes sous la limite, un bon code correcteur réparera les erreurs restantes." : " : vous avez de la marge."}`;
}

/* ---------------- 6. écouter l'AM et la FM ---------------- */
const FS = 48000, UP = 5;
function rif(fc, fs, n) { const h = new Float32Array(n), m = (n - 1) / 2; let s = 0; for (let i = 0; i < n; i++) { const x = i - m, w = .54 - .46 * Math.cos(2 * PI * i / (n - 1)); h[i] = w * (x ? Math.sin(2 * PI * fc / fs * x) / (PI * x) : 2 * fc / fs); s += h[i]; } return h.map(v => v / s); }
function filtre(x, h, pas = 1) { const n = Math.floor(x.length / pas), m = (h.length - 1) / 2, y = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; const c = i * pas; for (let k = 0; k < h.length; k++) { const j = c + k - m; if (j >= 0 && j < x.length) s += h[k] * x[j]; } y[i] = s; } return y; }
function melodie() {                                          // « Frère Jacques », air traditionnel, timbre un peu vocal
  const no = [0, 2, 4, 0, 0, 2, 4, 0, 4, 5, 7, 7], du = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 0], b = .3, x = new Float32Array(Math.round(FS * 12.4 * b)); let t0 = 0;
  no.forEach((n, i) => { const f = 294 * 2 ** (n / 12), d = du[i] * b; if (!d) return; for (let k = 0; k < d * FS; k++) { const t = k / FS, e = Math.min(1, t / .02) * Math.min(1, (d - t) / .05), a = 2 * PI * f * t + .25 * Math.sin(2 * PI * 5.5 * t); let v = 0; for (let j = 1; j <= 14; j++) v += Math.sin(j * a) / j ** 1.15; x[Math.round(t0 * FS) + k] += .3 * e * v; } t0 += d; });
  return x;
}
const norme = x => { let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); return x.map(v => v / m); };
function moyZero(x) { let s = 0; for (const v of x) s += v; s /= x.length; return x.map(v => v - s); }
function radio(src, cnr, eclair) {                            // cnr : porteuse / bruit dans 200 kHz (dB) ; même porteuse et même densité de bruit pour les deux
  const r = tire(77), den = 10 ** (-cnr / 10) / 200000, N = src.length;
  const coups = []; if (eclair) for (let t = .35; t < N / FS; t += .55) coups.push(t);
  const hb = rif(4500, FS, 121), s = norme(filtre(src, hb));
  // AM : enveloppe, 9 kHz de bande
  const I = new Float32Array(N), Q = new Float32Array(N), g = Math.sqrt(den * FS / 2);
  for (let i = 0; i < N; i++) { I[i] = 1 + .8 * s[i] + g * gauss(r); Q[i] = g * gauss(r); }
  for (const t of coups) for (let k = 0; k < 900; k++) { const j = Math.round(t * FS) + k; if (j < N) { const a = 9 * Math.exp(-k / 220); I[j] += a * gauss(r); Q[j] += a * gauss(r); } }
  const If = filtre(I, hb), Qf = filtre(Q, hb), am = new Float32Array(N); for (let i = 0; i < N; i++) am[i] = Math.hypot(If[i], Qf[i]);
  const amz = moyZero(am).map(v => v / .8); for (let i = 0; i < 200; i++) amz[i] = amz[N - 1 - i] = 0;
  // FM : excursion de 75 kHz, préaccentuation de 50 µs, 200 kHz de bande
  const h15 = rif(14000, FS, 81), a0 = norme(filtre(src, h15)), k0 = 50e-6 * FS, pre = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { pre[i] = a0[i] + k0 * (a0[i] - p); p = a0[i]; }
  let mx = 0; for (const v of pre) mx = Math.max(mx, Math.abs(v)); const F = FS * UP, M = N * UP, dm = new Float32Array(M), gf = Math.sqrt(den * 200000 / 2), kf = 2 * PI * 75000 / F; let ph = 0, x1 = 1, y1 = 0, ic = 0;
  for (let i = 0; i < M; i++) { const j = Math.floor(i / UP), u = (i % UP) / UP, v = (pre[j] * (1 - u) + (pre[j + 1] || 0) * u) / mx; ph += kf * v; if (ph > PI) ph -= 2 * PI; if (ph < -PI) ph += 2 * PI;
    let x = Math.cos(ph) + gf * gauss(r), y = Math.sin(ph) + gf * gauss(r); while (ic < coups.length && i / F > coups[ic] + .02) ic++; if (ic < coups.length && i / F >= coups[ic]) { const a = .35 * Math.exp(-(i / F - coups[ic]) / .0045); x += a * gauss(r); y += a * gauss(r); }
    dm[i] = Math.atan2(y * x1 - x * y1, x * x1 + y * y1) / kf * mx; x1 = x; y1 = y; }
  const d = filtre(dm, rif(15000, F, 91), UP), fm = new Float32Array(N); let z = 0; for (let i = 0; i < N; i++) { z = (d[i] + k0 * z) / (1 + k0); fm[i] = z; }
  const q = (o, ref) => { let ab = 0, bb = 0, aa = 0; for (let i = 400; i < N - 400; i++) { ab += o[i] * ref[i]; bb += ref[i] ** 2; aa += o[i] ** 2; } return 10 * Math.log10(ab * ab / bb / Math.max(1e-9, aa - ab * ab / bb)); };
  return { orig: a0, am: amz, fm, qam: q(amz, s), qfm: q(fm, a0) };
}
function ecoute() {
  if (!$("#ec-b")) return;
  let src = null, R = null, cle = "", ctx = null, no = null, ver = 0, bouton = null; const dire = t => { $("#ec-e").textContent = t; };
  const calc = () => { const c = 42 - +$("#ec-b").value, e = $("#ec-o").checked, k = `${c}|${e}|${ver}`; if (k !== cle) { src = src || melodie(); R = radio(src, c, e); cle = k; } return R; };
  const etat = v => v > 38 ? ["impeccable", VE] : v > 24 ? ["un léger souffle", VE] : v > 13 ? ["un souffle gênant", OR] : v > 4 ? ["très abîmé", RO] : ["inaudible", RO];
  function vue() {
    const r = calc(), n = 480, o = Math.round(r.orig.length * .3); let s = "";
    [["l'original", r.orig, GR], ["AM", r.am, OR], ["FM", r.fm, BL]].forEach(([t, x, c], j) => { const y = 34 + 62 * j; let d = ""; for (let i = 0; i < n; i++) d += (i ? "L" : "M") + (110 + 580 * i / n).toFixed(1) + "," + (y - 25 * Math.max(-1.15, Math.min(1.15, x[o + i]))).toFixed(1); s += T(100, y + 4, t, "end") + `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8"/>`; });
    svg($("#ec-d"), 700, 192, s); const a = etat(r.qam), f = etat(r.qfm);
    $("#ec-t").innerHTML = `AM : <b style="color:${a[1]}">${a[0]}</b>. FM : <b style="color:${f[1]}">${f[0]}</b>. Les courbes montrent un centième de seconde du son reçu.`;
  }
  const stop = () => { if (no) { try { no.stop(); } catch (e) { /* déjà fini */ } no = null; } if (bouton) { bouton.setAttribute("aria-pressed", "false"); bouton = null; } };
  const contexte = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); return ctx; };
  document.querySelectorAll("#ec-j button").forEach(b => b.onclick = () => { const meme = bouton === b; stop(); if (meme) return; contexte(); dire("calcul…"); setTimeout(() => {
    const x = calc()[b.dataset.k], u = ctx.createBuffer(1, x.length, FS), c = u.getChannelData(0); for (let i = 0; i < x.length; i++) c[i] = .35 * Math.max(-1.2, Math.min(1.2, x[i]));
    no = ctx.createBufferSource(); no.buffer = u; no.connect(ctx.destination); no.onended = () => { if (bouton === b) { b.setAttribute("aria-pressed", "false"); bouton = null; } }; no.start(); bouton = b; b.setAttribute("aria-pressed", "true"); dire(""); vue(); }, 20); });
  let at = 0; const change = () => { stop(); $("#ec-bv").textContent = ["tout près de l'émetteur", "à quelques kilomètres", "assez loin", "très loin", "en limite de portée"][Math.min(4, Math.floor(+$("#ec-b").value / 9))]; clearTimeout(at); at = setTimeout(vue, 180); };
  $("#ec-b").oninput = change; $("#ec-o").onchange = change; addEventListener("resize", () => R && vue());
  $("#ec-m").onclick = async () => {
    if (!navigator.mediaDevices || !window.MediaRecorder) { dire("L'enregistrement n'est pas possible dans ce navigateur."); return; }
    stop(); let f; try { f = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { dire("Micro refusé : la mélodie reste disponible."); return; }
    const m = new MediaRecorder(f), p = []; m.ondataavailable = e => p.push(e.data); m.onstop = async () => { f.getTracks().forEach(t => t.stop()); try { const b = await contexte().decodeAudioData(await new Blob(p, { type: m.mimeType }).arrayBuffer()), N = Math.round(b.duration * FS), o = new OfflineAudioContext(1, N, FS), n = o.createBufferSource(); n.buffer = b; n.connect(o.destination); n.start(); src = (await o.startRendering()).getChannelData(0).slice(); ver++; dire("C'est votre voix. Écoutez-la en AM, puis en FM."); vue(); } catch (e) { dire("Enregistrement illisible, réessayez."); } };
    m.start(); dire("Parlez… (4 secondes)"); setTimeout(() => m.stop(), 4000);
  };
  change(); let fait = false; new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !fait) { fait = true; vue(); o.disconnect(); } }, { rootMargin: "400px" }).observe($("#ec-d")); clearTimeout(at);
  svg($("#ec-d"), 700, 192, T(350, 96, "…"));
}

/* ---------------- 7. l'écho ---------------- */
function echo() {
  const el = $("#eo-d"), D = +$("#eo-x").value, us = D / 299.79, C = ["#93c5fd", "#fdba74", "#86efac", "#d8b4fe"]; $("#eo-v").textContent = `${fr(D)} m de détour, soit ${fr(us, 2)} µs de retard`;
  const x0 = 20, w = 660; let s = T(x0, 16, "Une seule onde, symboles de 0,05 µs (on voit 1,5 µs)", "start");
  const bande = (y, d, tot, dec, g = 0) => { let o = ""; for (let i = -1; i * d < tot; i++) { const a = Math.max(0, i * d + dec), b = Math.min(tot, (i + 1) * d + dec); if (i < 0 || b <= a) continue; o += `<rect x="${x0 + w * a / tot}" y="${y}" width="${w * (b - a) / tot}" height="22" fill="${C[i % 4]}" stroke="#fff" stroke-width=".6"/>`; if (g) o += `<rect x="${x0 + w * a / tot}" y="${y}" width="${w * Math.min(g, b - a) / tot}" height="22" fill="#475569"/>`; } return o; };
  s += bande(24, .05, 1.5, 0) + bande(48, .05, 1.5, us); s += T(x0, 108, "1 200 ondes côte à côte, symboles de 71 µs (on voit 150 µs)", "start") + bande(116, 71.4, 150, 0, 4.7) + bande(140, 71.4, 150, us, 4.7);
  s += `<rect x="${x0}" y="172" width="16" height="12" fill="#475569"/>` + T(x0 + 24, 183, "temps de garde : le récepteur n'écoute pas", "start"); svg(el, 700, 192, s);
  const n = us / .05; $("#eo-t").innerHTML = `En haut de chaque paire, l'onde directe ; en dessous, son écho. <b>Une seule onde rapide :</b> ${n < .5 ? "l'écho arrive presque en même temps, tout va bien." : `l'écho tombe <b style="color:${RO}">${fr(n)} symbole${n >= 1.5 ? "s" : ""} plus loin</b> et se mélange à d'autres bits.`} <b>Ondes lentes :</b> ${us <= 4.7 ? `le retard se perd dans le temps de garde. <b style="color:${VE}">Aucun mélange entre symboles.</b>` : `<b style="color:${RO}">l'écho dépasse le temps de garde</b> : le système commence à se tromper. D'où sa durée, choisie pour des détours de 1 400 m au plus.`}`;
}

/* ---------------- 14. l'addition ---------------- */
function somme() {
  const el = $("#so-d"), N = Math.round(1023 * 10 ** +$("#so-n").value), a = .1 * N, b = Math.sqrt(N), m = Math.max(a, b), w = v => 440 * v / m;
  $("#so-v").textContent = `${fr(N)} (${fr(N / 1.023e6 * 1000, N < 5000 ? 2 : 0)} ms)`;
  svg(el, 700, 116, T(150, 38, "le signal", "end") + `<rect x="160" y="18" width="${w(a)}" height="30" rx="3" fill="${VE}"/>` + T(168 + w(a), 38, fr(a), "start") + T(150, 88, "le bruit", "end") + `<rect x="160" y="68" width="${w(b)}" height="30" rx="3" fill="${GR}"/>` + T(168 + w(b), 88, fr(b), "start"));
  $("#so-t").innerHTML = a < b ? "Le bruit est encore devant : on n'entend rien. Continuez à additionner." : `Le satellite sort du bruit : <b>${fr(a / b, 1)} fois plus fort</b>. ${a / b > 3 ? "On peut l'affirmer sans se tromper." : "C'est encore un peu juste."}`;
}
function init() {
  voyage(); ecoute();
  if ($("#fi-f")) lie("#fi-f", filet); if ($("#ni-m")) { lie("#ni-m", niveaux); lie("#ni-s", niveaux); } if ($("#eo-x")) lie("#eo-x", echo); if ($("#so-n")) lie("#so-n", somme);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
