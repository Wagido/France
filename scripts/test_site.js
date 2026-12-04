#!/usr/bin/env node
/* Test de la page : ouvre chaque article (onglet) sur ordinateur et sur téléphone, et relève les erreurs.
   - erreurs JavaScript (exceptions et console.error, hors ressources externes injoignables) ;
   - débordement horizontal (la page est plus large que l'écran) ;
   - graphiques vides (un conteneur .chart resté sans contenu) ;
   - identifiants HTML en double dans la page.
   Usage : node scripts/test_site.js [--onglets vin,voile] [--rapport rapport.md] [--strict]
   Sert la page depuis le dossier courant (racine du dépôt) sur un port local.
   Sortie : un tableau Markdown ; code de retour 1 en cas d'erreur si --strict. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const strict = args.includes("--strict"), rapport = opt("--rapport"), filtre = opt("--onglets")?.split(",");
const ROOT = process.cwd(), PORT = 8700 + Math.floor(Math.random() * 200);
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".geojson": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };

const serveur = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(r => serveur.listen(PORT, r));
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  // identifiants en double (contrôle statique)
  const ids = {}; for (const m of html.matchAll(/\sid="([^"]+)"/g)) ids[m[1]] = (ids[m[1]] || 0) + 1;
  const doublons = Object.entries(ids).filter(([, n]) => n > 1).map(([k]) => k);
  // onglets : tous les liens des menus de rubrique
  const nav = [...html.matchAll(/<nav class="tabs" data-group="([^"]+)"[^>]*>([\s\S]*?)<\/nav>/g)];
  let onglets = nav.flatMap(([, g, body]) => [...body.matchAll(/href="#([^"]+)">([^<]*)</g)].map(m => ({ id: m[1], titre: m[2], groupe: g })));
  if (filtre) onglets = onglets.filter(o => filtre.includes(o.id));

  const nav_ = await chromium.launch(), lignes = [];
  for (const [vue, viewport] of [["ordinateur", { width: 1280, height: 900 }], ["téléphone", { width: 390, height: 844 }]]) {
    const ctx = await nav_.newContext({ viewport });
    await ctx.route(u => !u.href.startsWith(`http://localhost:${PORT}`), r => r.abort());   // pas de réseau externe : test reproductible
    for (const o of onglets) {
      const p = await ctx.newPage(), err = [];
      p.on("pageerror", e => err.push("exception : " + e.message.split("\n")[0]));
      p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) err.push("console : " + m.text().slice(0, 160)); });
      await p.goto(`http://localhost:${PORT}/#${o.id}`, { waitUntil: "load" });
      await p.waitForTimeout(2500);
      const r = await p.evaluate(id => {
        const s = document.getElementById(id); if (!s || s.hidden) return { absent: true };
        const vides = [...s.querySelectorAll(".chart")].filter(c => c.offsetParent && c.innerHTML.trim().length < 20).map(c => c.id || "(sans id)");
        return { deborde: document.documentElement.scrollWidth - innerWidth, vides };
      }, o.id);
      lignes.push({ ...o, vue, err, ...r });
      await p.close();
    }
    await ctx.close();
  }
  await nav_.close(); serveur.close();

  const ko = l => l.absent || l.err.length || l.deborde > 1 || l.vides?.length;
  const md = [`# Test des articles (${new Date().toISOString().slice(0, 10)})`, "",
    `${onglets.length} articles, 2 affichages. Identifiants en double : ${doublons.length ? doublons.join(", ") : "aucun"}.`, "",
    "| Article | Rubrique | Affichage | Erreurs JS | Débordement | Graphiques vides | Statut |", "|---|---|---|---|---|---|---|",
    ...lignes.map(l => `| ${l.titre} (#${l.id}) | ${l.groupe} | ${l.vue} | ${l.absent ? "article absent" : l.err.length ? l.err.slice(0, 3).join(" ; ").replace(/\|/g, "/") : "–"} | ${l.deborde > 1 ? l.deborde + " px" : "–"} | ${l.vides?.length ? l.vides.join(", ") : "–"} | ${ko(l) ? "À corriger" : "OK"} |`)].join("\n");
  if (rapport) fs.writeFileSync(rapport, md + "\n");
  console.log(md);
  const n = lignes.filter(ko).length;
  console.error(`\n${n} vérification(s) en échec sur ${lignes.length}, ${doublons.length} identifiant(s) en double.`);
  if (strict && (n || doublons.length)) process.exit(1);
})().catch(e => { console.error(e); serveur.close(); process.exit(2); });
