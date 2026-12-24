// What the page says about the game itself. The pictures sit next to the page, in jeu/.
const pic = (f, t) => `<figure><img src="jeu/${f}.jpg" alt="${t}" style="width:100%;height:auto;display:block"><figcaption>${t}</figcaption></figure>`;
export const GAME = `<section><h2>Dans le jeu</h2><p>Vraies captures du jeu. La première montre le menu actuel, les autres le nouveau.</p><div class="two">${[
  ['avant', 'Le menu actuel'], ['fr_fr.gui3-line-play-online-stage', 'Le nouveau, ligne d’engrenages'], ['fr_fr.gui3-mill-single-online-stage', 'Le moulin, Solo choisi'],
  ['fr_fr.gui3-cave-mods-key-online-stage', 'Atelier souterrain, choix au clavier'], ['fr_fr.gui3-beehive-mile-online-stage', 'Four en ruche, Jalons choisi'], ['fr_fr.gui3-line-play-offline-stage', 'Serveur injoignable'],
  ['fr_fr.gui2-line-play-online-stage-854x480', 'Petite fenêtre, 854 x 480'], ['en_us.gui3-line-play-online-stage', 'En anglais']].map((p) => pic(...p)).join('')}</div></section>`;
export const ROUND = `<section><h2>Avis du juge séparé</h2><p>8 sur 10, rien de bloquant, sur les images du jeu avant les dernières retouches. Corrigé depuis : textes sous les boutons plus grands et plus clairs, fond plus sombre derrière les textes, « Diaporama » au lieu de « Défilement », texte hors ligne plus clair. Laissé : espacement un peu irrégulier des petites lettres en 854 x 480.</p></section>`;
