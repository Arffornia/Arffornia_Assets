// Minimal PNG reader (8-bit RGB or RGBA, palette of 1 to 8 bits, not interlaced), so the lint and the painters need no ImageMagick.
import zlib from 'node:zlib';

const CHANNELS = { 2: 3, 3: 1, 6: 4 };
export function readPng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let w, h, depth, type, plte, trns; const idat = [];
  for (let o = 8; o < buf.length;) {
    const len = buf.readUInt32BE(o), kind = buf.toString('latin1', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len); o += len + 12;
    if (kind === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; if ((depth !== 8 && type !== 3) || !CHANNELS[type] || d[12]) throw new Error(`unsupported PNG: ${depth} bit, colour type ${type}, interlace ${d[12]}`); }
    else if (kind === 'PLTE') plte = d; else if (kind === 'tRNS') trns = d; else if (kind === 'IDAT') idat.push(d);
  }
  const n = CHANNELS[type], raw = zlib.inflateSync(Buffer.concat(idat)), row = Math.ceil((w * n * depth) / 8), px = new Uint8Array(row * h), data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const a = x >= n ? px[y * row + x - n] : 0, b = y ? px[(y - 1) * row + x] : 0, c = x >= n && y ? px[(y - 1) * row + x - n] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const add = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      px[y * row + x] = raw[y * (row + 1) + 1 + x] + add;
    }
  }
  // small palettes pack several texels in a byte, the leftmost in the high bits
  const index = (i) => { const bit = (i % w) * depth; return (px[Math.floor(i / w) * row + (bit >> 3)] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1); };
  for (let i = 0; i < w * h; i++) {
    const c = type === 3 ? index(i) : 0, v = type === 3 ? [plte[c * 3], plte[c * 3 + 1], plte[c * 3 + 2], trns?.[c] ?? 255] : [px[i * n], px[i * n + 1], px[i * n + 2], n === 4 ? px[i * n + 3] : 255];
    data.set(v, i * 4);
  }
  return { w, h, data };
}
