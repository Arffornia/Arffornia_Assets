// The review page in French, pictures inside: node page.mjs <dir of the pngs> <ops/review-.../detecteur>
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const [src, out] = process.argv.slice(2); fs.mkdirSync(path.join(out, 'img'), { recursive: true });
const pic = (n, w) => { const f = path.join(out, 'img', `${n}.jpg`); execFileSync('magick', [path.join(src, `${n}.png`), '-resize', `${w}x`, '-quality', '86', f]); return `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`; };
const kept = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(out, 'img', f)).toString('base64')}`;
const fig = (n, alt, cap, w = 1100) => `<figure><img src="${pic(n, w)}" alt="${alt}"><figcaption>${cap}</figcaption></figure>`;
const trio = (n, where) => `<div class="trio">${fig(`b_${n}`, `La B, ${where}`, 'La B', 900)}${fig(`v_${n}`, `La version 3, ${where}`, 'La version 3', 900)}${fig(`n_${n}`, `Aujourd’hui, ${where}`, 'Aujourd’hui', 900)}</div>`;
const duo = (n, what, cap) => `<div class="duo">${fig(`v_${n}`, `${what}, version 3`, 'Avant, version 3')}${fig(`n_${n}`, `${what}, aujourd’hui`, `Aujourd’hui. ${cap}`)}</div>`;
const STATES = [['idle', 'Au repos', 'un trait blanc'], ['run', 'En marche', 'un anneau violet'], ['weak', 'Trop faible', 'le bas allumé, bleu clair'], ['strong', 'Trop fort', 'trois barres rouges'], ['gold', 'Bon réglage', 'un losange doré']];
const row = (p, when) => `<div class="five">${STATES.map(([k, t, s]) => fig(`${p}_${k}`, `${t}, ${when}`, `<b>${t}</b><br>${s}`, 640)).join('')}</div>`;
const film = (f, poster, cap) => `<figure><video controls loop muted playsinline poster="${pic(poster, 900)}" preload="metadata" src="${kept(f, 'video/mp4')}"></video><figcaption>${cap}</figcaption></figure>`;
fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Le détecteur, version 3 corrigée</title>
<style>
:root{--bg:#120d18;--p:#1d1626;--l:#3a2e4a;--t:#f1ecf6;--m:#b9aec8;--o:#ff8a2a}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--t);font:16.5px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;overflow-wrap:anywhere}
main{max-width:1240px;margin:0 auto;padding:44px 22px 90px}h1{font-size:34px;line-height:1.15;margin:0}h2{font-size:23px;margin:52px 0 12px}
p,li{max-width:68ch}p{margin:8px 0}.m,figcaption{color:var(--m)}figcaption b{color:var(--t)}figure{margin:14px 0}video{display:block;width:100%;border:1px solid var(--l)}img{display:block;width:100%;height:auto;border:1px solid var(--l)}figcaption{font-size:15px;padding-top:6px}
.duo,.trio,.five{display:grid;gap:0 16px}.duo{grid-template-columns:1fr 1fr}.trio{grid-template-columns:repeat(3,1fr)}.five{grid-template-columns:repeat(5,1fr);gap:0 10px}.go{background:var(--p);border:1px solid var(--o);padding:16px 22px;margin:26px 0;font-size:19px}
@media(max-width:760px){.duo,.trio{grid-template-columns:1fr}.five{grid-template-columns:1fr 1fr}}
</style></head><body><main>
<h1>Le détecteur, version 3 corrigée</h1><p class="m">La forme et l’idée de la B, refaites en profondeur. Images calculées avec le modèle, pas encore prises dans le jeu.</p>
<div class="go"><b>Une question :</b> est-ce que je garde cette version pour la construire dans le jeu ? Sinon, dis-moi ce qui te gêne en premier.</div>
${fig('eye', 'Le détecteur en marche vu par un joueur debout', 'À hauteur des yeux d’un joueur, au moment où le rayon touche le cristal.', 1500)}
<h2>La B, la version 3, aujourd’hui</h2><p>L’éclat de particules de la B est revenu. Il sort vers le haut et vers l’avant, car les deux mâchoires sont presque fermées à ce moment.</p>${trio('wide', 'de loin')}${trio('near', 'de près')}${trio('end', 'côté arrivée du rayon')}
<h2>Le grand côté opposé au pupitre</h2>${duo('back', 'Le côté opposé au pupitre', 'Les signes du haut se lisent aussi de ce côté.')}
<h2>Ce qui faisait ancien</h2>
${duo('gold', 'Les plaques d’or', 'Des contacts dorés sur une carte noire, dans un cadre sombre. Avant, on aurait dit une caisse.')}
${duo('mouth', 'L’arrivée du rayon', 'Un écran sombre remplace le cadran crème. Les câbles passent dans un chemin de câbles.')}
${duo('desk', 'Le pupitre', 'Un vrai écran, plus grand et plus droit. Les robinets rouges ont disparu, et le cuivre est maintenant du fil enroulé.')}
<h2>Cinq états, cinq signes</h2><p>Le même signe est sur le pupitre et tout en haut des quatre coins. Chaque signe a sa forme : il se lit même sans voir les couleurs.</p>
<p class="m">Vu à 16 blocs, image agrandie comme avec une longue-vue. De jour :</p>${row('far', 'de jour à 16 blocs')}<p class="m">De nuit :</p>${row('night', 'de nuit à 16 blocs')}
<div class="duo">${fig('real_day', 'À 16 blocs, de jour, sans agrandir', 'À 16 blocs sans agrandir, de jour. Rayon trop fort.', 1600)}${fig('real_night', 'À 16 blocs, de nuit, sans agrandir', 'À 16 blocs sans agrandir, de nuit. Bon réglage.', 1600)}</div>
<h2>De nuit</h2>${fig('night', 'Le détecteur de nuit, bon réglage', 'De nuit, seuls les écrans, le rayon et l’éclat donnent de la lumière.', 1500)}
<h2>De face, dans chaque état</h2><div class="trio">${fig('s_idle', 'Au repos', 'Au repos : mâchoires ouvertes, cristal en bas.', 900)}${fig('s_run', 'En marche', 'En marche : les mâchoires se rapprochent, le rayon passe.', 900)}${fig('s_gold', 'Bon réglage', 'Bon réglage : éclat de trois couleurs, le cristal brille.', 900)}</div><div class="duo">${fig('s_weak', 'Trop faible', 'Trop faible : petit éclat, la mâchoire de gauche s’allume.', 900)}${fig('s_strong', 'Trop fort', 'Trop fort : grand éclat rouge et or, la mâchoire de droite s’allume.', 900)}</div>
<h2>Ce qui bouge</h2><div class="duo">${film('marche.mp4', 's_gold', 'Bon réglage. Un cycle de 8 secondes, sans son : fermeture, trois tirs, ouverture.')}${film('trop_fort.mp4', 's_strong', 'Rayon trop fort. Le même cycle, avec le grand éclat.')}</div>
<h2>Ce qui reste faible</h2><ul><li>Elle est très chargée : 399 pièces, pour une limite de 400. Il faudra sans doute l’alléger pour le jeu.</li><li>De loin et de face, les mâchoires fermées cachent une partie de l’éclat. Dans la B, elles étaient plus écartées.</li><li>De face, l’or se voit moins que dans la version 3 : le cadre est devenu sombre, et on voit surtout la tranche des plaques.</li><li>À 16 blocs sans agrandir, on lit bien la couleur et la forme des signes du haut. La petite courbe du pupitre ne se lit que de plus près.</li><li>Le côté opposé au pupitre a les mêmes couches, mais rien qui lui soit propre.</li><li>La nuit est imitée ici. La vraie nuit du jeu reste à vérifier.</li></ul>
<h2>Le choix du volume</h2><figure><img src="${kept('volumes.jpg', 'image/jpeg')}" alt="Trois études en gris"><figcaption>Trois profondeurs en gris, faites avant la version 3. J’ai gardé celle du milieu : on voit chaque étage, et il y a quelque chose dans chaque cadre.</figcaption></figure>
</main></body></html>`);
