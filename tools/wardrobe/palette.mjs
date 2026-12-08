// The house ramps for cosmetics and pets (5 shades, darkest first). Plum comes from the website tokens
// (ui/tokens/arffornia.tokens.json, color.plum 900-300), orange is the machines' signal paint, teal enamel
// and brass from DA section C, gunmetal from the machines' steel. Two glow ramps: lamp (teal) and hot (orange).
// The palette lint accepts only these colours, so thirty cosmetics read as one family.
export const HOUSE = {
  plum: ['#1a1422', '#3d2f4e', '#54456a', '#7d6e93', '#b3a7c2'],
  sig: ['#3d1a0c', '#8a3714', '#c45a20', '#e57c32', '#f7aa5c'],
  enamel: ['#0a2226', '#13474b', '#1f7a78', '#38a89c', '#8fe0d2'],
  brass: ['#2e2108', '#5e4511', '#9a7420', '#c9a23e', '#eedb8a'],
  gun: ['#14171c', '#232931', '#323a44', '#46505c', '#62707e'],
  lamp: ['#081a1e', '#0f3a40', '#1c7173', '#3cc4b4', '#c4fff4'],
  hot: ['#4a1400', '#a8380a', '#ff6f12', '#ffae3c', '#fff1b8'],
};
export const GLOW_RAMPS = ['lamp', 'hot'];

const GRAIN = {
  plum: { clusters: 0.04, chips: 0.1 },
  sig: { clusters: 0.05, chips: 0.14 },
  enamel: { clusters: 0.04, chips: 0.08 },
  brass: { clusters: 0.06, streaks: 0.03, chips: 0.1 },
  gun: { clusters: 0.035, streaks: 0.05, chips: 0.08 },
};

// register the house ramps in the pix painter (tools/pix/pix.mjs)
export function registerHouse(P) {
  for (const [name, shades] of Object.entries(HOUSE)) P.addRamp(name, shades, GRAIN[name], { glow: GLOW_RAMPS.includes(name) });
}

export const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
