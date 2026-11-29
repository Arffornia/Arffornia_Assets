// Smelter structure data as shown on staging /wiki/multiblocks/smelter, plus helpers shared by the three mockups.
window.SMELTER = {
  blocks: {
    C: { name: 'Machine Casing', icon: 'arffornia_machine_casing', top: '#9aa0a6', left: '#6d7278', right: '#50545a' },
    B: { name: 'Bricks', icon: 'minecraft_bricks', top: '#b5614a', left: '#8d4634', right: '#6e3527' },
    K: { name: 'Smelter Controller', icon: 'arffornia_smelter_controller', top: '#4a4c52', left: '#33353a', right: '#26272b' },
    O: { name: 'Item Output Port', icon: 'arffornia_item_output_port', top: '#ff8a1f', left: '#d36500', right: '#a84f00' },
    I: { name: 'Item Input Port', icon: 'arffornia_item_input_port', top: '#3f6fd8', left: '#2c52a8', right: '#213f83' },
    E: { name: 'Energy Input Port', icon: 'arffornia_energy_input_port', top: '#e0352b', left: '#b0261e', right: '#871c16' },
    M: { name: 'Magma Block', icon: 'minecraft_magma_block', top: '#ff6a1a', left: '#b23c0c', right: '#842a08' },
  },
  layers: [
    ['CCC', 'CCC', 'CCC'],
    ['BKB', 'OMI', 'BEB'],
    ['BBB', 'BBB', 'BBB'],
  ],
};

// Exploded isometric view: draws each layer of cubes, lifted apart, into an inline SVG.
window.drawIsoStack = function (el, opts) {
  const o = Object.assign({ size: 26, gap: 40, stroke: 'rgba(0,0,0,.35)', highlight: -1 }, opts || {});
  const s = o.size, h = s; const W = s * 2 * 3 + 40, H = s * 3 + h + 2 * (h + o.gap) + 40;
  const ox = W / 2, oy = 20 + 2 * (h + o.gap);
  let svg = '';
  const cube = (x, y, z, b, dim) => {
    const cx = ox + (x - y) * s, cy = oy + (x + y) * s / 2 - z * (h + o.gap) ;
    const top = `${cx},${cy} ${cx + s},${cy + s / 2} ${cx},${cy + s} ${cx - s},${cy + s / 2}`;
    const left = `${cx - s},${cy + s / 2} ${cx},${cy + s} ${cx},${cy + s + h} ${cx - s},${cy + s / 2 + h}`;
    const right = `${cx + s},${cy + s / 2} ${cx},${cy + s} ${cx},${cy + s + h} ${cx + s},${cy + s / 2 + h}`;
    if (dim) return `<g fill="${o.ghostFill || 'rgba(255,255,255,.025)'}" stroke="${o.ghost || 'rgba(255,255,255,.14)'}"><polygon points="${left}"/><polygon points="${right}"/><polygon points="${top}"/></g>`;
    return `<g><polygon points="${left}" fill="${b.left}" stroke="${o.stroke}"/><polygon points="${right}" fill="${b.right}" stroke="${o.stroke}"/><polygon points="${top}" fill="${b.top}" stroke="${o.stroke}"/></g>`;
  };
  SMELTER.layers.forEach((rows, z) => {
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
      const b = SMELTER.blocks[rows[y][x]];
      svg += cube(x, y, z, b, o.highlight >= 0 && o.highlight !== z);
    }
  });
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Smelter structure, exploded by layer">${svg}</svg>`;
};

// Layer tabs: buttons with data-layer, a container with data-layer-grid, and an optional iso target.
window.wireLayers = function (root, iconBase, isoOpts) {
  const grid = root.querySelector('[data-layer-grid]');
  const iso = root.querySelector('[data-iso]');
  const show = (z) => {
    root.querySelectorAll('[data-layer]').forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.layer === z)));
    grid.innerHTML = SMELTER.layers[z].map((r) => [...r].map((k) => {
      const b = SMELTER.blocks[k];
      return `<span class="slot" title="${b.name}"><img src="${iconBase}${b.icon}.png" alt="${b.name}"></span>`;
    }).join('')).join('');
    if (iso) drawIsoStack(iso, Object.assign({}, isoOpts, { highlight: z }));
  };
  root.querySelectorAll('[data-layer]').forEach((b) => b.addEventListener('click', () => show(+b.dataset.layer)));
  show(+(root.dataset.start || 1));
};

// Streak calendar: 26 weeks of deterministic fake activity, newest on the right.
window.drawStreakCalendar = function (el, levels) {
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let html = '';
  for (let w = 0; w < 26; w++) {
    html += '<div class="cal-week">';
    for (let d = 0; d < 7; d++) {
      let v = rnd(); v = w < 8 ? (v > .82 ? 1 : 0) : w < 16 ? (v > .55 ? (v > .85 ? 2 : 1) : 0) : (v > .3 ? (v > .7 ? 3 : 2) : 0);
      if (w === 25 && d > 4) v = -1; if (w === 25 && d <= 4) v = 3 - (d === 4 ? 0 : 0); if (w === 24 && d >= 5) v = 3;
      html += `<i class="cal-day l${v}" title="${['No login', 'Logged in', 'Played 1h+', 'Played 3h+'][Math.max(v, 0)]}"></i>`;
    }
    html += '</div>';
  }
  el.innerHTML = html;
};
