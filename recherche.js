/* Recherche dans tout le site : index construit à la première ouverture à partir du texte des onglets, résultats cliquables qui ouvrent l'onglet et descendent au passage */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let IDX = null, GLO = [];

function build() {
  IDX = [];
  const groupe = {}; document.querySelectorAll("nav.tabs[data-group] a").forEach(a => groupe[a.getAttribute("href").slice(1)] = a.textContent.trim());
  document.querySelectorAll("main section.panel[id]").forEach(sec => {
    const titre = groupe[sec.id] || sec.querySelector("h2")?.childNodes[0]?.textContent.trim() || sec.id;
    let partie = "";
    sec.querySelectorAll("h2, h3, h4, p, li, tr, dd, summary, .in-need > div").forEach(el => {
      if (el.closest(".chart, svg, nav.li-toc, .legend-row, .kpis")) return;
      if (el.tagName === "LI" && el.querySelector("li")) return;
      const brut = el.tagName === "TR" ? [...el.cells].map(c => c.textContent.trim()).filter(Boolean).join(" · ")
        : el.matches(".in-need > div") ? [...el.children].map(c => c.textContent.trim()).join(" : ") : el.textContent;
      const t = brut.replace(/[●○]+/g, " ").replace(/\s+/g, " ").trim(); if (t.length < 3) return;
      const h = /^H[234]$/.test(el.tagName);
      if (h && el.classList.contains("ag-part") || el.tagName === "H3" && el.classList.contains("li-sub")) partie = t;
      IDX.push({ sec: sec.id, titre, partie: h ? "" : partie, el, h, t: t.slice(0, 1200), n: norm(t) });
    });
  });
  // glossaire : définitions de tout le site
  GLO = (window.GLOSSAIRE || []).map(g => ({ ...g, n: norm(g.terme + " " + g.def) }));
}

function search(q) {
  const terms = norm(q).split(/\s+/).filter(w => w.length > 1); if (!terms.length) return [[], []];
  const res = [];
  for (const e of IDX) {
    if (!terms.every(w => e.n.includes(w))) continue;
    let sc = e.h ? 6 : 1; const phr = norm(q.trim()); if (phr.length > 3 && e.n.includes(phr)) sc += 3;
    sc += Math.min(3, 400 / (e.t.length + 100));
    res.push({ e, sc });
  }
  res.sort((a, b) => b.sc - a.sc);
  const vus = new Set(), out = [];   // pas plus de 4 résultats par onglet, pour voir la variété
  const parSec = {};
  for (const r of res) { const k = r.e.sec; parSec[k] = (parSec[k] || 0) + 1; if (parSec[k] > 4 || vus.has(r.e.el)) continue; vus.add(r.e.el); out.push(r.e); if (out.length >= 40) break; }
  const glo = GLO.filter(g => terms.every(w => g.n.includes(w))).slice(0, 4);
  return [out, glo, res.length];
}

function extrait(t, terms) {
  const n = norm(t); let i = terms.map(w => n.indexOf(w)).filter(x => x >= 0).sort((a, b) => a - b)[0] ?? 0;
  const a = Math.max(0, i - 70), s = (a ? "…" : "") + t.slice(a, a + 220) + (t.length > a + 220 ? "…" : "");
  let h = esc(s); const ns = norm(s);
  // surligne en respectant les accents : on repère les positions sur le texte normalisé
  const marks = []; terms.forEach(w => { let k = ns.indexOf(w); while (k >= 0) { marks.push([k, k + w.length]); k = ns.indexOf(w, k + w.length); } });
  if (!marks.length) return h;
  marks.sort((x, y) => x[0] - y[0]); let o = "", p = 0;
  for (const [x, y] of marks) { if (x < p) continue; o += esc(s.slice(p, x)) + "<mark>" + esc(s.slice(x, y)) + "</mark>"; p = y; }
  return o + esc(s.slice(p));
}

function ouvrir(e) {
  fermer();
  const go = () => { e.el.scrollIntoView({ behavior: "smooth", block: "center" }); e.el.classList.add("sr-flash"); setTimeout(() => e.el.classList.remove("sr-flash"), 2200); };
  if (location.hash.slice(1) !== e.sec) { history.pushState(null, "", "#" + e.sec); dispatchEvent(new PopStateEvent("popstate")); setTimeout(go, 500); } else go();
}

function render() {
  const q = $("#sr-q").value, box = $("#sr-res");
  if (!IDX) build();
  if (q.trim().length < 2) { box.innerHTML = `<p class="muted">Tapez au moins deux lettres : un mot, une notion, un chiffre (« TARGET », « multiplicateur », « loyer fictif », « dette Italie »…).</p>`; return; }
  const terms = norm(q).split(/\s+/).filter(w => w.length > 1), [R, G, tot] = search(q);
  box.innerHTML = (G.length ? `<div class="sr-glo">${G.map(g => `<p><b>${esc(g.terme)}</b> : ${esc(g.def)}${g.sec ? ` <a href="#${g.sec}" class="sr-go" data-sec="${g.sec}">→ ${esc(g.lieu || "voir l'article")}</a>` : ""}</p>`).join("")}</div>` : "")
    + (R.length ? `<p class="muted" style="margin:4px 0">${tot > R.length ? `${tot} passages, les ${R.length} plus pertinents` : `${R.length} passage${R.length > 1 ? "s" : ""}`}</p>` + R.map((e, i) => `<button type="button" class="sr-item" data-i="${i}"><span class="sr-where">${esc(e.titre)}${e.partie && e.partie !== e.titre ? " · " + esc(e.partie.slice(0, 80)) : ""}</span><span class="sr-txt">${e.h ? "<b>" + extrait(e.t, terms) + "</b>" : extrait(e.t, terms)}</span></button>`).join("")
    : `<p class="muted">Aucun passage ne contient tous ces mots.</p>`);
  box.querySelectorAll(".sr-item").forEach(b => b.onclick = () => ouvrir(R[+b.dataset.i]));
  box.querySelectorAll(".sr-go").forEach(a => a.onclick = ev => { ev.preventDefault(); fermer(); history.pushState(null, "", "#" + a.dataset.sec); dispatchEvent(new PopStateEvent("popstate")); });
}

let dlg = null;
function ouvrirDlg() {
  if (!dlg) {
    dlg = document.createElement("div"); dlg.id = "sr-dlg"; dlg.hidden = true; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-label", "Rechercher dans le site");
    dlg.innerHTML = `<div class="sr-box"><div class="sr-top"><input id="sr-q" type="search" placeholder="Rechercher dans tout le site…" autocomplete="off" aria-label="Rechercher"><button type="button" class="icon-btn" id="sr-x" aria-label="Fermer">✕</button></div><div id="sr-res"></div></div>`;
    document.body.appendChild(dlg);
    let t; $("#sr-q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(render, 120); });
    $("#sr-x").onclick = fermer; dlg.addEventListener("click", e => { if (e.target === dlg) fermer(); });
  }
  dlg.hidden = false; document.body.classList.add("sr-open"); render(); setTimeout(() => $("#sr-q").focus(), 30);
}
function fermer() { if (dlg) { dlg.hidden = true; document.body.classList.remove("sr-open"); } }

function init() {
  const head = document.querySelector("header.site #theme-btn"); if (!head) return;
  const b = document.createElement("button"); b.id = "sr-btn"; b.type = "button"; b.className = "icon-btn"; b.title = "Rechercher (/)"; b.setAttribute("aria-label", "Rechercher dans le site");
  b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M15.5 15.5l5 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
  head.before(b); b.onclick = ouvrirDlg;
  addEventListener("keydown", e => {
    if (e.key === "Escape") fermer();
    else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); ouvrirDlg(); }
  });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
