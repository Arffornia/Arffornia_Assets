// The house ramps for cosmetics and pets, 8 tones each, darkest first:
//   0 deep (crevices, outlines; hue pushed towards plum-blue), 1 dark, 2 shadow, 3 low, 4 base, 5 light,
//   6 highlight, 7 glint (hue pushed towards warm yellow, cool blue for gunmetal).
// Tones 1, 2, 4, 5, 6 are the original five: plum from the website tokens (ui/tokens/arffornia.tokens.json),
// orange the machines' signal paint, teal enamel and brass from DA section C, gunmetal the machines' steel.
// Ivory, leather and copper are accents (faces and labels, straps and pads, pipes): the benchmark's references
// use 2 to 5 hue groups per item (docs/COSMETICS-BENCHMARK.md). Lamp and hot are the glow ramps (5 tones).
// The palette lint accepts only these colours, so thirty cosmetics read as one family.
export const HOUSE = {
  plum: ['#0d0a15', '#1a1422', '#3d2f4e', '#483a5c', '#54456a', '#7d6e93', '#b3a7c2', '#dabec6'],
  sig: ['#29101e', '#3d1a0c', '#8a3714', '#a7481a', '#c45a20', '#e57c32', '#f7aa5c', '#ffcc81'],
  enamel: ['#0a131d', '#0a2226', '#13474b', '#196061', '#1f7a78', '#38a89c', '#8fe0d2', '#c7f6d1'],
  brass: ['#251115', '#2e2108', '#5e4511', '#7b5c18', '#9a7420', '#c9a23e', '#eedb8a', '#ffefab'],
  gun: ['#0b0c10', '#14171c', '#232931', '#2a313a', '#323a44', '#46505c', '#62707e', '#7a8893'],
  ivory: ['#2a2230', '#4a3e44', '#6f6260', '#948577', '#b8a892', '#d6c8ac', '#ece2c8', '#fbf5e6'],
  leather: ['#140e16', '#241820', '#3a2428', '#523430', '#6b4636', '#875c42', '#a5794f', '#c49b68'],
  copper: ['#1e1018', '#3a1c16', '#5f2f1d', '#874427', '#a85c32', '#c97c45', '#e3a465', '#f5cf98'],
  lamp: ['#081a1e', '#0f3a40', '#1c7173', '#3cc4b4', '#c4fff4'],
  hot: ['#4a1400', '#a8380a', '#ff6f12', '#ffae3c', '#fff1b8'],
};
export const GLOW_RAMPS = ['lamp', 'hot'];

// the five tones the machine painter (tools/pix/pix.mjs) indexes 0-4
const FIVE = (s) => (s.length === 8 ? [s[1], s[2], s[4], s[5], s[6]] : s);

const GRAIN = {
  plum: { clusters: 0.04, chips: 0.1 },
  sig: { clusters: 0.05, chips: 0.14 },
  enamel: { clusters: 0.04, chips: 0.08 },
  brass: { clusters: 0.06, streaks: 0.03, chips: 0.1 },
  gun: { clusters: 0.035, streaks: 0.05, chips: 0.08 },
};

// register the house ramps in the pix painter (tools/pix/pix.mjs)
export function registerHouse(P) {
  for (const [name, shades] of Object.entries(HOUSE)) P.addRamp(name, FIVE(shades), GRAIN[name], { glow: GLOW_RAMPS.includes(name) });
}

export const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
