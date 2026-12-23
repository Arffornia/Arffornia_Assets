// "Regarder de près": one stop per module, seen by a player who walks up to it. [name, what it does, first level, last level, fov, eye, target], in blocks.
const E = 1.62;
export const NEAR = [
  ['Le lampadaire', 'Il éclaire le quai et compte pour toi : une lentille par pile livrée, et le bras se lève.', 0, 3, 62, [12.6, E, 20.6], [11, 3.3, 17]],
  ['Le quai', 'Ta ligne livre par le port, la balance pèse, l\'écran montre ce qui manque.', 0, 3, 66, [-8.4, E, 20], [-6.9, 1.9, 14.4]],
  ['Les marchandises', 'Chaque pile sort sous son rideau et attend la grue sur les rouleaux.', 0, 3, 56, [5.2, E, 18.2], [7, 0.8, 15]],
  ['Le poste de tir', 'Quand tout est livré, la barre se replie : baisse le levier rouge et la fusée part.', 0, 3, 60, [1.4, E, 13.4], [0, 2.9, 9.2]],
  ['La barrière', 'Elle se ferme avant le départ, parce que le feu sort juste derrière.', 0, 3, 60, [18.2, E, 1.2], [13.4, 1.2, -1.6]],
  ['Le prochain terrain', 'Des piquets et un plan montrent où se posera l\'installation de l\'étape suivante.', 0, 2, 64, { 0: [-22.6, E, 15.6], 1: [27.4, E, 15.6], 2: [-31.6, E, 15.6] }, { 0: [-25, 1.4, 9.4], 1: [25, 1.4, 9.4], 2: [-34, 1.4, 9.4] }],
  ['Le treuil', 'Branche un axe qui tourne : la roue enroule la corde qui aide la tour.', 1, 3, 68, [-27.6, E, 15.6], [-25.6, 3.5, 8.6]],
  ['Le dépôt', 'Il reçoit le carburant, et les flèches rouges montrent le niveau.', 2, 3, 70, [22.6, E, 16.6], [25, 4, 8.4]],
  ['Les tuyaux', 'Ils passent au-dessus du chemin et mènent l\'oxygène et le carburant à la tour.', 2, 3, 66, [20.6, E, 7.4], [18.4, 2.3, 1.2]],
  ['Les vannes', 'L\'aiguille monte quand la fusée fait le plein.', 2, 3, 60, [20.2, E, -4.6], [17, 0.9, -6.4]],
  ['La centrale', 'Elle se charge anneau par anneau et donne tout au moment du départ.', 3, 3, 68, [-36.2, E, 16.4], [-34, 3.4, 8.4]],
  ['La réserve', 'Le grand réservoir garde de quoi lancer plusieurs fusées de suite.', 3, 3, 74, [35.6, E, 17], [33, 5.4, 9]],
  ['Les pieds', 'Quatre jambes portent la fusée, et une barre lumineuse montre le poids.', 0, 3, 66, [14, E, 13.4], [7, 4.6, 6]],
  ['La pompe', 'Elle noie la fosse sous l\'eau au départ pour calmer le bruit et le feu.', 0, 3, 66, [3.4, E, 7.4], [0, 3, 1]],
  ['Les réservoirs de la tour', 'Ils se couvrent de givre à mesure que le plein se fait.', 0, 3, 68, [12.4, E, -16.4], [5.4, 5, -12]],
  ['L\'ascenseur', 'La cabine monte dans la tour pendant que la grue charge.', 0, 3, 66, [6.4, E, -19], [0.4, 6, -9.4]],
  ['La table de lancement', 'Quatre pinces tiennent la fusée jusqu\'à ce que les moteurs poussent assez.', 0, 3, 62, [6.8, 17.7, 4.5], [1.8, 17, 1]],
  ['Les bras de remplissage', 'Ils remplissent la fusée, puis lâchent d\'un coup juste avant le départ.', 0, 3, 52, [6.4, 28.4, 0.6], [1.4, 27.2, -5]],
  ['Les propulseurs', 'Ils donnent la force du départ, puis reviennent se poser dans les bras.', 2, 3, 60, [14, 28, 9.4], [5.4, 30, 0]],
  ['La coque', 'Tes couleurs, tes écussons et les marques de tes vols sont peints ici.', 0, 3, 58, [7, 40.6, 12.6], [0, 41.6, 0]],
  ['Les bras qui attrapent', 'Ils se referment sur le propulseur qui revient, puis sur la fusée.', 2, 3, 60, [-10, 47, 1.4], [-1, 41.4, -5]],
  ['La grue', 'Elle prend chaque palette, la tourne dans le bon sens et la pose dans la soute.', 0, 3, 56, { 0: [10, 66, 1], 1: [10, 69, 1], 2: [10, 73, 1], 3: [10, 77, 1] }, { 0: [0, 62, -7], 1: [0, 65, -7], 2: [0, 69, -7], 3: [0, 73, -7] }],
];
export const stopsAt = (level) => NEAR.filter(([, , a, z]) => level >= a && level <= z).map(([name, line, , , fov, eye, target]) => ({ name, line, fov, eye: Array.isArray(eye) ? eye : eye[level], target: Array.isArray(target) ? target : target[level] }));
