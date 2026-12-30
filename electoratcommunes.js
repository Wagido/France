/* Sociologie électorale : bloc en tête dans les communes selon leur part de diplômés et leur revenu (2017, 2022, 2024) */
(() => {
"use strict";
let D = null;
const $ = s => document.querySelector(s);
const n0 = v => Math.round(v).toLocaleString("fr-FR");
const f1 = v => v.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
const BL = { G: ["Gauche", "#e11d48"], C: ["Centre (camp présidentiel)", "#f59e0b"], D: ["Droite", "#2563eb"], R: ["Droite radicale", "#1e3a8a"] };

async function init() {
  if (!window.TH) { setTimeout(init, 100); return; }
  const box = $("#el-com"); if (!box) return;
  try { D = await fetch("data/electorat_communes.json", { cache: "no-cache" }).then(r => r.json()); } catch (e) { return; }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  draw();
}

function draw() {
  const box = $("#el-com"); if (!box || !D || !box.clientWidth) return;
  box.innerHTML = D.elections.map((e, i) => `<div><h3 style="margin:0 0 4px;font-size:.95rem">${e.label}</h3><canvas data-i="${i}" style="width:100%;display:block;cursor:crosshair"></canvas></div>`).join("");
  const ly0 = Math.log(D.y0), ly1 = Math.log(D.y1);
  box.querySelectorAll("canvas").forEach(cv => {
    const E = D.elections[+cv.dataset.i], w = cv.clientWidth, h = Math.round(w * 0.82), dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px";
    const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
    const m = { l: 44, r: 6, t: 6, b: 30 }, pw = w - m.l - m.r, ph = h - m.t - m.b;
    const cw = pw / D.nx, ch = ph / D.ny;
    for (let r = 0; r < D.ny; r++) for (let c = 0; c < D.nx; c++) {
      const k = r * D.nx + c, b = E.grille[k]; if (b === ".") continue;
      ctx.globalAlpha = 0.45 + 0.55 * Math.min(1, Math.max(0, (E.force[k] - 25) / 50));
      ctx.fillStyle = BL[b][1];
      ctx.fillRect(m.l + c * cw, m.t + ph - (r + 1) * ch, cw + 0.6, ch + 0.6);
    }
    ctx.globalAlpha = 1;
    const css = getComputedStyle(document.documentElement), ink = css.getPropertyValue("--muted").trim() || "#64748b";
    ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.font = "10px system-ui, sans-serif"; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(m.l, m.t); ctx.lineTo(m.l, m.t + ph); ctx.lineTo(m.l + pw, m.t + ph); ctx.stroke();
    ctx.textAlign = "center";
    for (let v = 10; v <= 60; v += 10) { const x = m.l + (v - D.x0) / (D.x1 - D.x0) * pw; ctx.fillText(v + " %", x, m.t + ph + 12); }
    ctx.fillText("diplômés du supérieur", m.l + pw / 2, m.t + ph + 25);
    ctx.textAlign = "right";
    [15000, 20000, 30000, 40000, 60000].forEach(v => { const y = m.t + ph - (Math.log(v) - ly0) / (ly1 - ly0) * ph; ctx.fillText(n0(v / 1000) + " k€", m.l - 4, y + 3); });
    cv.onmousemove = ev => {
      const rc = cv.getBoundingClientRect(), x = ev.clientX - rc.left - m.l, y = ev.clientY - rc.top - m.t;
      const c = Math.floor(x / cw), r = D.ny - 1 - Math.floor(y / ch);
      if (c < 0 || c >= D.nx || r < 0 || r >= D.ny) { window.TH.hideTip(); return; }
      const k = r * D.nx + c, b = E.grille[k], dip = D.x0 + (c + .5) * (D.x1 - D.x0) / D.nx, rev = Math.exp(ly0 + (r + .5) * (ly1 - ly0) / D.ny);
      window.TH.showTip(`<b>${E.label}</b><br>Diplômés du supérieur : ${n0(dip)} %<br>Revenu moyen par foyer : ${n0(Math.round(rev / 100) * 100)} €<br>` +
        (b === "." ? "Trop peu de communes de ce type" : `<span style="color:${BL[b][1]}">■</span> ${BL[b][0]} en tête dans ${E.force[k]} des ${D.k} communes les plus proches`), ev);
    };
    cv.onmouseleave = () => window.TH.hideTip();
  });
  window.TH.legend("#el-com-legend", Object.values(BL).map(v => [v[0], v[1]]));
  const [a, b, c] = D.elections, pc = (E, k) => n0(100 * E.communes[k] / E.n);
  const md = (E, k) => E.medianes[k] ? `${f1(E.medianes[k].diplo)} % de diplômés, ${n0(E.medianes[k].revenu)} € par foyer` : "";
  $("#el-com-txt").innerHTML = `<ul>
    <li><b>La droite radicale en tête dans la majorité des communes</b> : ${pc(a, "R")} % des communes en 2017, ${pc(b, "R")} % en 2022, ${pc(c, "R")} % aux législatives de 2024. Ce sont surtout des communes peu diplômées et de revenu moyen ou modeste (commune médiane gagnée en 2024 : ${md(c, "R")}). Mais ces communes, souvent petites, ne réunissent que ${n0(c.part_votants.R)} % des votants de 2024 : comme chaque commune compte pour une, le graphique grossit le poids des campagnes.</li>
    <li><b>La gauche domine dans les communes diplômées mais modestes</b>, en bas à droite : villes universitaires, banlieues populaires des grandes villes (commune médiane gagnée en 2024 : ${md(c, "G")}). Les communes où elle arrive en tête réunissent ${n0(c.part_votants.G)} % des votants de 2024.</li>
    <li><b>Le centre domine dans les communes diplômées et aisées</b>, en haut à droite (commune médiane gagnée en 2024 : ${md(c, "C")}).</li>
    <li><b>Ce qui a changé</b> : en 2017, la droite classique tenait encore le haut du tableau, les communes aisées et moyennement diplômées. En 2022, elle s'effondre (${n0(b.communes.D)} communes seulement) : le centre récupère les communes aisées et diplômées, la droite radicale les communes aisées peu diplômées. En 2024, la droite radicale progresse encore vers le haut, dans des communes plus aisées, tandis que la droite classique ne reste en tête que dans ${n0(c.communes.D)} communes.</li>
  </ul>`;
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
addEventListener("panel:show", e => { if (e.detail === "electorat") setTimeout(draw, 50); });
})();
