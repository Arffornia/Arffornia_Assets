// The review page in French, pictures inside: node page.mjs <dir of the pngs> <ops/review-.../detecteur>
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const [src, out] = process.argv.slice(2); fs.mkdirSync(path.join(out, 'img'), { recursive: true });
const pic = (n, w) => { const f = path.join(out, 'img', `${n}.jpg`); execFileSync('magick', [path.join(src, `${n}.png`), '-resize', `${w}x`, '-quality', '86', f]); return `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`; };
const volumes = `data:image/jpeg;base64,${fs.readFileSync(path.join(out, 'img/volumes.jpg')).toString('base64')}`;
const film = `data:video/mp4;base64,${fs.readFileSync(path.join(out, 'img/marche.mp4')).toString('base64')}`;
const fig = (n, alt, cap, w = 1100) => `<figure><img src="${pic(n, w)}" alt="${alt}"><figcaption>${cap}</figcaption></figure>`;
const pair = (n, where) => `<div class="duo">${fig(`b_${n}`, `Version B d’hier, ${where}`, 'Hier, la B')}${fig(`v_${n}`, `Version 3 d’aujourd’hui, ${where}`, 'Aujourd’hui, la version 3')}</div>`;
fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Le détecteur, version 3</title>
<style>
:root{--bg:#120d18;--p:#1d1626;--l:#3a2e4a;--t:#f1ecf6;--m:#b9aec8;--o:#ff8a2a;--c:#2fd6c3}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--t);font:16.5px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;overflow-wrap:anywhere}
main{max-width:1180px;margin:0 auto;padding:44px 22px 90px}h1{font-size:34px;line-height:1.15;margin:0}h2{font-size:23px;margin:52px 0 12px}
p{max-width:64ch;margin:8px 0}.m,figcaption{color:var(--m)}figure{margin:14px 0}video{display:block;width:100%;max-width:900px;border:1px solid var(--l)}img{display:block;width:100%;height:auto;border:1px solid var(--l)}figcaption{font-size:15px;padding-top:6px}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}.trio{display:grid;grid-template-columns:repeat(3,1fr);gap:0 16px}.go{background:var(--p);border:1px solid var(--o);padding:16px 22px;margin:26px 0;font-size:19px}
@media(max-width:700px){.duo,.trio{grid-template-columns:1fr}}
</style></head><body><main>
<h1>Le détecteur, version 3</h1><p class="m">La forme et l’idée de la B, refaites en profondeur. Images calculées avec le modèle, pas encore prises dans le jeu.</p>
<div class="go"><b>Une question :</b> est-ce que je garde cette version pour la construire dans le jeu ? Sinon, dis-moi ce qui te gêne en premier.</div>
${fig('eye', 'Le détecteur en marche vu par un joueur debout', 'À hauteur des yeux d’un joueur, pendant un tir. Le cristal allumé au milieu dit que la machine travaille.', 1500)}
<h2>Hier et aujourd’hui</h2>${pair('wide', 'de loin')}${pair('near', 'de près')}${pair('end', 'côté arrivée du rayon')}
<p>La machine fait maintenant 7 blocs sur 5, et 5 de haut. La B en faisait 7 de haut : le rayon arrivait trop haut pour les pylônes.</p>
<h2>De tout près</h2><div class="trio">${fig('c_gold', 'Plaques d’or, cristaux et petite fenêtre', 'Les plaques d’or, l’anneau de cristaux derrière, et sur le côté un petit cristal dans sa fenêtre.', 900)}${fig('c_end', 'Arrivée du rayon, pompe et câbles', 'L’arrivée du rayon, la pompe à vide, le boîtier et ses câbles.', 900)}${fig('c_desk', 'Le pupitre et les rails', 'Le pupitre devant, la vis et les rails qui déplacent les mâchoires.', 900)}</div>
<h2>Ce qui bouge et ce qui s’allume</h2><figure><video controls loop muted playsinline poster="${pic("s_go", 900)}" preload="metadata" src="${film}"></video><figcaption>Un cycle de 8 secondes, sans son : fermeture, trois tirs, ouverture.</figcaption></figure><div class="duo">${fig('s_idle', 'Au repos', 'Au repos : mâchoires ouvertes, cristal en bas, un seul voyant.', 900)}${fig('s_go', 'Bon réglage', 'Bon réglage : la vis tourne, les mâchoires se rapprochent, le cristal monte et brille.', 900)}${fig('s_weak', 'Trop faible', 'Rayon trop faible : la mâchoire d’un côté s’allume.', 900)}${fig('s_strong', 'Trop fort', 'Rayon trop fort : c’est l’autre côté.', 900)}</div>
<h2>Le choix du volume</h2><figure><img src="${volumes}" alt="Trois études en gris"><figcaption>Trois profondeurs en gris. À gauche, des couches pleines : plat, comme la B. À droite, un grand cadre qui cache les couches. J’ai pris celle du milieu : on voit chaque étage, et il y a quelque chose dans chaque cadre.</figcaption></figure>
</main></body></html>`);
