// node plates.mjs : the hexagon plates as small pixel pictures, one picture pixel = one big pixel on screen. No bolts: a block edge like the game's own buttons.
import fs from 'node:fs'; import path from 'node:path'; import { png } from './skins.mjs'; import { SMALL, BIG, DEPTH, RING } from './sizes.js';
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k)), hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7 + 9.1) * 43758.5453; return v - Math.floor(v); }, BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const lip0 = (h) => Math.round(h * 0.7);
// four tones each: light edge, face, dark edge, outline; then the recess from top to bottom, and the name plate
const STYLE = {
  dark: { light: '#8d7894', face: ['#53425a', '#4b3b51', '#443549', '#5a4862'], shade: '#33273a', out: '#100a12', deep: ['#241a28', '#3b2a33', '#4a3336'], lip: ['#3d2f43', '#382a3d', '#332638', '#423348'], side: ['#2b2030', '#211825'] },
  lit: { light: '#ffd79a', face: ['#ff8a26', '#f97c16', '#ee7010', '#ff973a'], shade: '#b84f04', out: '#2a1002', deep: ['#4a2c28', '#7a452a', '#935433'], lip: ['#ff8c2a', '#fb8120', '#f57817', '#ff9738'], side: ['#a34205', '#7e3103'] },
  calm: { light: '#c98a58', face: ['#8a5231', '#7f4a2b', '#754327', '#935a37'], shade: '#4b2814', out: '#160a05', deep: ['#2c1e22', '#4a302c', '#5a3a30'], lip: ['#4d3024', '#472b20', '#41271d', '#533529'], side: ['#482716', '#351b0e'] },
  off: { light: '#857d8c', face: ['#57505e', '#4f4956', '#48424f', '#5e5766'], shade: '#36313b', out: '#0f0c11', deep: ['#1f1b22', '#2c2730', '#352f39'], lip: ['#3c3742', '#37323c', '#322d37', '#423c48'], side: ['#2c2731', '#211d25'] },
};
STYLE.offLit = { ...STYLE.off, light: '#ffd79a', face: STYLE.lit.face, shade: '#b84f04', out: '#2a1002', side: STYLE.lit.side };
// the slanted edges go one pixel sideways every two rows, the clean slope of pixel art
const left = (y, h) => Math.floor(Math.abs(y + 0.5 - h / 2) / 2), inside = (x, y, w, h) => y >= 0 && y < h && x >= left(y, h) && x < w - left(y, h);
function edge(x, y, w, h) { const l = left(y, h), a = [y, h - 1 - y, x - l, w - 1 - l - x], d = Math.min(...a), i = a.indexOf(d); return [d, i === 0 || (i === 2 && y < h * 0.62) ? 1 : -1]; }
const pic = (w, h, f) => { const raw = Buffer.alloc(h * (w * 4 + 1)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); if (c) raw.set([...(typeof c[0] === 'string' ? rgb(c[0]) : c.slice(0, 3)), c[3] ?? 255], y * (w * 4 + 1) + 1 + x * 4); } return png(w, h, 6, raw); };
const tone = (l, x, y) => rgb(l[Math.floor(hash(x >> (hash(y, 3) > 0.5 ? 1 : 0), y) * l.length)]);
function plate(s, [w, h], lip) {
  const y0 = lip0(h); return pic(w, h, (x, y) => {
    if (!inside(x, y, w, h)) return null; const [d, up] = edge(x, y, w, h); if (lip && y < y0 - 2 ) return null; if (lip && y < y0 && d > 5) return [8, 4, 9, y === y0 - 1 ? 150 : 70]; if (lip && y < y0) return null;
    if (d === 0) return rgb(s.out); if (d === 1) return rgb(up > 0 ? s.light : s.shade); if (d < 5) { const joint = y < 5 || y >= h - 5 ? (x - (w >> 1) + 80) % 16 === 0 : (y - (h >> 1) + 80) % 16 === 0; return joint ? mix(s.face[2], s.shade, 0.7) : d === 4 ? mix(s.face[1], s.shade, up > 0 ? 0.45 : 0.1) : tone(s.face, x, y); }
    if (lip && d >= 5) return y === y0 ? rgb(s.light) : d === 5 ? rgb(s.shade) : tone(s.lip, x + 40, y); if (d === 5) return rgb(s.out);
    const v = (y / y0) * (s.deep.length - 1) + (BAYER[y & 3][x & 3] / 16 - 0.5) * 0.45, i = Math.max(0, Math.min(s.deep.length - 1.001, v)), k = Math.round((i % 1) * 4) / 4; return mix(s.deep[Math.floor(i)], s.deep[Math.floor(i) + 1], k); });
}
const side = (s, [w, h]) => pic(w, h, (x, y) => (inside(x, y, w, h) ? (edge(x, y, w, h)[0] === 0 ? rgb(s.out) : rgb(s.side[x > w / 2 ? 1 : 0])) : null));
const ring = ([w, h]) => { const W = w + RING * 2, H = h + DEPTH + RING * 2, hh = h + RING * 2, any = (x, y, g) => { for (let q = 0; q <= DEPTH; q++) if (inside(x - RING + g, y - RING + g - q, w + 2 * g, h + 2 * g)) return true; return false; }; return pic(W, H, (x, y) => (any(x, y, 0) ? null : any(x, y, 1) ? rgb('#0b070c') : any(x, y, RING) ? rgb('#35dccb') : null)); };
const shadow = ([w, h]) => pic(w, h, (x, y) => (inside(x, y, w, h) ? [6, 3, 7, 105] : null));
export function all() { const o = {}; for (const [z, size] of [['small', SMALL], ['big', BIG]]) { for (const [n, s] of Object.entries(STYLE)) { if (n === 'calm' && z === 'small') continue; if (/^off/.test(n) && z === 'small') continue; if (n === 'dark' && z === 'big') continue; o[`${z}_${n}`] = plate(s, size, false); o[`${z}_${n}_lip`] = plate(s, size, true); o[`${z}_${n}_side`] = side(s, size); } o[z + '_ring'] = ring(size); o[z + '_shadow'] = shadow(size); } return o; }
if (process.argv[1]?.endsWith('plates.mjs')) { const D = path.join(import.meta.dirname, 'plates'); fs.mkdirSync(D, { recursive: true }); let n = 0; for (const [k, b] of Object.entries(all())) { fs.writeFileSync(`${D}/${k}.png`, b); n += b.length; } console.log(Object.keys(all()).length, 'pictures', n, 'bytes'); }
