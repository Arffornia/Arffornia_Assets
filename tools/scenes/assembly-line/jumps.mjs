// No teleport: every item that a viewer can see at one moment is at most one step away at the next, and the last moment of the
// loop is followed by the first. An item may only appear or vanish where the scene hides it: under the deck, past a clip
// plane inside the mouth of a machine, or in one of the closed places the scene names (GATES).
import * as THREE from 'three';

const FASTEST = 260; // px per second, the empty lift going down
const BELOW = -15.4; // what is under the deck is cut there

const box = new THREE.Box3();
function shown(node) { for (let p = node; p; p = p.parent) if (!p.visible || Math.min(p.scale.x, p.scale.y, p.scale.z) < 0.1) return false; return true; }

// one token per item: what it is, where its middle is, and whether the viewer can see any of it
export function tokens(L, kindOf, gates = []) {
  const out = [];
  const add = (kind, node, m) => {
    if (!shown(node)) return;
    box.setFromObject(node); if (box.isEmpty()) return;
    const hi = box.max.clone().multiplyScalar(16), c = box.getCenter(new THREE.Vector3()).multiplyScalar(16);
    const cut = [...(m.under ? [[1, BELOW]] : []), ...(typeof m.clip === 'number' ? [[1, m.clip]] : m.clip ? [m.clip] : [])];
    out.push({ kind, name: `${m.label}${node === m.root ? '' : `:${node.name}`}`, c, seen: !cut.some(([axis, at]) => hi.getComponent(axis) <= at + 0.05) && !gates.some((g) => c.toArray().every((v, i) => Math.abs(v - g.at[i]) <= g.half[i])) });
  };
  for (const m of L.all) { const kind = kindOf(m.label); if (kind) add(kind, m.root, m); for (const [name, bone] of m.bones) { const k = kindOf(`${m.label}:${name}`); if (k) add(k, bone, m); } }
  return out;
}

export function jumps(L, { T, fps = 40, kindOf, gates }) {
  const n = Math.round(T * fps), reach = FASTEST / fps, at = (i) => { L.pose((i % n) / fps); return tokens(L, kindOf, gates); }, found = new Map();
  let before = at(0);
  for (let i = 1; i <= n; i++) {
    const after = at(i), pairs = [];
    for (const [a, p] of before.entries()) for (const [b, q] of after.entries()) if (p.kind === q.kind) { const d = p.c.distanceTo(q.c); if (d <= reach) pairs.push([d, a, b]); }
    pairs.sort((x, y) => x[0] - y[0]); const A = new Set(), B = new Set(); for (const [, a, b] of pairs) if (!A.has(a) && !B.has(b)) { A.add(a); B.add(b); }
    const say = (p, what) => { const key = `${p.name} ${what}`; if (!found.has(key)) found.set(key, `${key} at ${(i / fps).toFixed(3)} s${i === n ? ' (loop join)' : ''}, ${p.c.toArray().map((v) => v.toFixed(1)).join(' ')}`); };
    before.forEach((p, a) => p.seen && !A.has(a) && say(p, 'vanishes in plain view')); after.forEach((q, b) => q.seen && !B.has(b) && say(q, 'appears in plain view'));
    before = after;
  }
  return [...found.values()];
}
