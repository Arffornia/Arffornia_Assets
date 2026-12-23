// "Regarder de près": one stop per module, seen by a player who walks up to it. [name, what it does, first level, last level, fov, eye, target], in blocks.
const E = 1.62;
export const NEAR = [
  ['Le lampadaire', 'Il éclaire le quai et compte pour toi : une lentille par pile livrée, et le bras se lève.', 0, 3, 62, [8.6, E, 21.6], [11.5, 3.5, 17]],
  ['Le quai', 'Ta ligne livre par le port, la balance pèse, l\'écran montre ce qui manque.', 0, 3, 66, [-8.4, E, 20], [-6.9, 1.9, 14.4]],
  ['Les marchandises', 'Chaque pile sort sous son rideau et attend la grue sur les rouleaux.', 0, 3, 56, [5.2, E, 18.2], [7, 0.8, 15]],
  ['Le poste de tir', 'Quand tout est livré, la barre se replie : baisse le levier rouge et la fusée part.', 0, 3, 60, [1.4, E, 13.4], [0, 2.9, 9.2]],
  ['La barrière', 'Elle se ferme avant le départ, parce que le feu sort juste derrière.', 0, 3, 60, [18.8, 1.8, -5.4], [13.4, 1.2, -3]],
  ['Le prochain terrain', 'Des piquets et un plan montrent où se posera l\'installation de l\'étape suivante.', 0, 2, 64, { 0: [-22.6, E, 15.6], 1: [27.4, E, 15.6], 2: [-31.6, E, 15.6] }, { 0: [-25, 1.4, 9.4], 1: [25, 1.4, 9.4], 2: [-34, 1.4, 9.4] }],
  ['Le treuil', 'Branche un axe qui tourne : la roue enroule la corde qui aide la tour.', 1, 3, 68, [-27.6, E, 15.6], [-25.6, 3.5, 8.6]],
  ['Le dépôt', 'Il reçoit le carburant, et les flèches rouges montrent le niveau.', 2, 3, 70, [22.6, E, 16.6], [25, 4, 8.4]],
  ['Les tuyaux', 'Ils passent au-dessus du chemin et mènent l\'oxygène et le carburant à la tour.', 2, 3, 66, [20.6, E, 7.4], [18.4, 2.3, 1.2]],
  ['Les vannes', 'L\'aiguille monte quand la fusée fait le plein.', 2, 3, 60, [20.2, E, -4.6], [17, 0.9, -6.4]],
  ['La centrale', 'Elle se charge anneau par anneau et donne tout au moment du départ.', 3, 3, 68, [-36.2, E, 16.4], [-34, 3.4, 8.4]],
  ['La réserve', 'Le grand réservoir garde de quoi lancer plusieurs fusées de suite.', 3, 3, 74, [35.6, E, 17], [33, 5.4, 9]],
  ['Les pieds', 'Quatre jambes portent la fusée, et une barre lumineuse montre le poids.', 0, 3, 72, [3.8, E, 11.4], [8.2, 4.6, 6.4]],
  ['La pompe', 'Elle noie la fosse sous l\'eau au départ pour calmer le bruit et le feu.', 0, 3, 66, [3.4, E, 7.4], [0, 3, 1]],
  ['Les réservoirs de la tour', 'Ils se couvrent de givre à mesure que le plein se fait.', 0, 3, 68, [12.4, E, -16.4], [5.4, 5, -12]],
  ['L\'ascenseur', 'La cabine monte dans la tour pendant que la grue charge.', 0, 3, 66, [6.4, E, -19], [0.4, 6, -9.4]],
  ['La table de lancement', 'Quatre pinces tiennent la fusée jusqu\'à ce que les moteurs poussent assez.', 0, 3, 50, [9.6, 24.4, 9.6], [2.6, 19.4, 1.6]],
  ['Les bras de remplissage', 'Ils remplissent la fusée, puis lâchent d\'un coup juste avant le départ.', 0, 3, 56, [7.6, 28.6, -7.4], [1.2, 27, -4.4]],
  ['Les propulseurs', 'Ils donnent la force du départ, puis reviennent se poser dans les bras.', 2, 3, 56, { 2: [13.4, 37.6, 9], 3: [14.6, 45.6, 11] }, { 2: [5.4, 36, 0], 3: [5.4, 44, 0] }],
  ['La coque', 'Tes couleurs, tes écussons et les marques de tes vols sont peints ici.', 0, 3, 56, { 0: [8, 39.6, 13], 1: [8, 46.5, 13], 2: [8, 46.5, 13], 3: [8, 54.6, 13] }, { 0: [0, 38.6, 0], 1: [0, 45.5, 0], 2: [0, 45.5, 0], 3: [0, 53.6, 0] }],
  ['Les bras qui attrapent', 'Ils se referment sur le propulseur qui revient, puis sur la fusée.', 2, 3, 56, { 2: [-10, 47.6, -1], 3: [-10, 55.7, -1] }, { 2: [-1, 41, -5], 3: [-1, 49, -5] }],
  ['La grue', 'Elle prend chaque palette, la tourne dans le bon sens et la pose dans la soute.', 0, 3, 60, { 0: [10, 55.2, 1], 1: [10, 63.1, 1], 2: [10, 71, 1], 3: [10, 86.8, 1] }, { 0: [0, 51.6, -7], 1: [0, 59.5, -7], 2: [0, 67.4, -7], 3: [0, 83.3, -7] }],
];
export const stopsAt = (level) => NEAR.filter(([, , a, z]) => level >= a && level <= z).map(([name, line, , , fov, eye, target]) => ({ name, line, fov, eye: Array.isArray(eye) ? eye : eye[level], target: Array.isArray(target) ? target : target[level] }));
