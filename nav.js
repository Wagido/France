/* Navigation : un article à la fois, choisi par thème ; sélecteur de pays dans l'article ; thème clair / sombre */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const sections = [...document.querySelectorAll("main section.panel[id]")];
const groupOf = {};
document.querySelectorAll("nav.tabs[data-group]").forEach(n => n.querySelectorAll("a").forEach(a => groupOf[a.getAttribute("href").slice(1)] = n.dataset.group));
const first = g => document.querySelector(`nav.tabs[data-group="${g}"] a`)?.getAttribute("href").slice(1);
const geoCtl = $("#geo-ctl");

// chargement à la demande : les scripts propres à un onglet (balises <script data-lazy="onglet1 onglet2" data-src="…">)
// ne sont chargés qu'à la première ouverture de cet onglet, dans l'ordre de la page.
const charges = new Set();
function charger(id) {
  document.querySelectorAll("script[data-lazy][data-src]").forEach(s => {
    if (charges.has(s) || !s.dataset.lazy.split(" ").includes(id)) return;
    charges.add(s);
    const n = document.createElement("script"); n.src = s.dataset.src; n.async = false;
    s.after(n);
  });
}
function show(id) {
  // ancre à l'intérieur d'un article (ancien onglet fusionné, par exemple #champ) : on ouvre l'article et on y descend
  const inner = !groupOf[id] && document.getElementById(id)?.closest("section.panel[id]");
  if (inner && groupOf[inner.id]) { show(inner.id); setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 50); return; }
  if (!groupOf[id] || !document.getElementById(id)) id = first("economie");
  const g = groupOf[id];
  sections.forEach(s => s.hidden = s.id !== id);
  charger(id);
  setTimeout(() => dispatchEvent(new CustomEvent("panel:show", { detail: id })), 0);
  document.querySelectorAll("nav.groups button").forEach(b => b.setAttribute("aria-pressed", b.dataset.group === g));
  document.querySelectorAll("nav.tabs[data-group]").forEach(n => n.hidden = n.dataset.group !== g);
  document.querySelectorAll("nav.tabs a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + id));
  document.querySelector("nav.tabs a.on")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  // le choix du pays n'apparaît que dans les articles qui existent pour tous les pays
  const sec = document.getElementById(id), head = sec.querySelector(".panel-head");
  if (head && sec.querySelector(".geo-tag")) { head.appendChild(geoCtl); geoCtl.hidden = false; }
  else { geoCtl.hidden = true; document.body.appendChild(geoCtl); }
  document.title = `${sec.querySelector("h2")?.childNodes[0]?.textContent.trim() || "France Patrimoine"} · France Patrimoine`;
  window.scrollTo({ top: 0 });
  setTimeout(() => window.scrollTo({ top: 0 }), 0);   // après le saut automatique du navigateur vers l'ancre
}

document.querySelectorAll("nav.groups button").forEach(b => b.onclick = () => { const id = first(b.dataset.group); history.pushState(null, "", "#" + id); show(id); });
addEventListener("hashchange", () => show(location.hash.slice(1)));
// liens vers un article : on change d'article sans le saut du navigateur vers l'ancre
document.addEventListener("click", e => {
  const a = e.target.closest?.('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const id = a.getAttribute("href").slice(1); if (!groupOf[id]) return;
  e.preventDefault();
  if (location.hash.slice(1) !== id) history.pushState(null, "", "#" + id);
  show(id);
});
addEventListener("popstate", () => show(location.hash.slice(1)));
addEventListener("load", () => window.scrollTo({ top: 0 }));
// liens internes vers un article (« voir la section … »)
show(location.hash.slice(1));

// sommaires des articles : lien vers un titre (data-to), dans cet article ou dans un autre
document.addEventListener("click", e => {
  const a = e.target.closest?.("a[data-to]"); if (!a) return;
  const t = document.getElementById(a.dataset.to); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  const d = t.closest("details"); if (d) d.open = true;
  const panel = t.closest("section.panel"), cur = location.hash.slice(1);
  if (panel && panel.id && panel.id !== cur && (panel.hidden || !panel.offsetParent)) {
    location.hash = "#" + panel.id;
    setTimeout(() => t.scrollIntoView({ behavior: "smooth", block: "start" }), 450);
  } else t.scrollIntoView({ behavior: "smooth", block: "start" });
}, true);

// thème clair / sombre (le choix est retenu sur cet appareil)
const root = document.documentElement;
const dark = () => root.dataset.theme === "dark";
$("#theme-btn").onclick = () => {
  const t = dark() ? "light" : "dark";
  root.dataset.theme = t;
  try { localStorage.setItem("theme", t); } catch (e) { /* stockage indisponible */ }
  window.dispatchEvent(new Event("resize"));
};
})();
