// Pixel-art icons drawn on a 16x16 grid, injected once as SVG symbols (<svg><use href="#px-key"/></svg>).
(function () {
  const P = {
    key: [['#7a4a12', 'M2 5h5v1h1v4H7v1H2v-1H1V6h1z'], ['#f2b33d', 'M2 6h5v4H2z'], ['#3a2410', 'M3 7h2v2H3z'], ['#f2b33d', 'M8 7h7v2h-1v2h-1V9h-1v2h-1V9H8z'], ['#ffe08a', 'M2 6h4v1H2zM8 7h6v1H8z']],
    vkey: [['#1d7f76', 'M2 5h5v1h1v4H7v1H2v-1H1V6h1z'], ['#2fd1c1', 'M2 6h5v4H2z'], ['#0b302c', 'M3 7h2v2H3z'], ['#2fd1c1', 'M8 7h7v2h-1v2h-1V9h-1v2h-1V9H8z'], ['#b8fff7', 'M2 6h4v1H2zM8 7h6v1H8z']],
    flame: [['#8a2b00', 'M7 1h2v2h1v2h1v1h1v2h1v4h-1v2h-1v1H5v-1H4v-2H3V8h1V6h1V5h1V3h1z'], ['#ff7300', 'M7 3h2v2h1v1h1v2h1v4h-1v1h-1v1H6v-1H5v-1H4V8h1V6h1V5h1z'], ['#ffcf7a', 'M7 8h2v1h1v3H9v1H7v-1H6V9h1z'], ['#fff3c9', 'M7 10h2v2H7z']],
    trophy: [['#7a4a12', 'M3 2h10v1h2v3h-1v1h-2v1h-1v2H9v2h2v2H5v-2h2v-2H6V8H5V7H3V6H2V3h1z'], ['#f2b33d', 'M4 3h8v4h-1v1h-1v1H6V8H5V7H4z'], ['#ffe08a', 'M5 3h2v3H5z'], ['#c98a1a', 'M6 12h4v1H6z']],
    clock: [['#3d2f4e', 'M5 1h6v1h2v2h1v2h1v4h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V2h2z'], ['#ece6f5', 'M5 2h6v1h1v1h1v2h1v4h-1v2h-1v1h-1v1H5v-1H4v-1H3v-2H2V6h1V4h1V3h1z'], ['#261d31', 'M7 4h2v4h3v2H7z']],
    cube: [['#54456a', 'M8 1l6 3v8l-6 3-6-3V4z'], ['#b3a7c2', 'M8 1l6 3-6 3-6-3z'], ['#7d6e93', 'M2 4l6 3v8l-6-3z'], ['#3d2f4e', 'M14 4v8l-6 3V7z']],
    check: [['#55ff55', 'M12 4h2v2h-1v1h-1v1h-1v1h-1v1H9v1H8v1H6v-1H5V9H4V8H3V7h2v1h1v1h2V8h1V7h1V6h1V5h1z']],
    users: [['#b3a7c2', 'M3 3h4v4H3zM9 3h4v4H9z'], ['#7d6e93', 'M2 8h6v5H2zM8 8h6v5H8z']],
  };
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute"><defs>' +
    Object.entries(P).map(([k, layers]) => `<symbol id="px-${k}" viewBox="0 0 16 16" shape-rendering="crispEdges">${layers.map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')}</symbol>`).join('') + '</defs></svg>';
  document.body.insertAdjacentHTML('afterbegin', svg);
})();
