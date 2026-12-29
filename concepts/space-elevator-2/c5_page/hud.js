// The thin timeline of the launch, made of the parts of the launcher: dark plate, hexagon stops, hazard bar, Chakra Petch figures. It shows when something happens and leaves.
import { timing, cues, telemetry } from '../c5_motion.mjs';
const NAME = { lever: 'Compte à rebours', ignition: 'Allumage', liftoff: 'Décollage', separation: 'Séparation', gone: 'Hors de vue', burn: 'Freinage des propulseurs', catch: 'Propulseurs attrapés', shipburn: 'Freinage du vaisseau', shipcatch: 'Vaisseau attrapé', hug: 'Réunis en l\'air', down: 'La tour descend tout', seat: 'Fusée posée', fuel: 'Plein', done: 'Prête' };
const $ = (q) => document.querySelector(q), clockOf = (s) => { const a = Math.max(0, Math.floor(s + 1e-3)); return `${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; };
let key = '', stops = [], until = 0, last = '';
export const wake = (sec = 5) => { until = Math.max(until, performance.now() + sec * 1000); };
export const stopsOf = (grade, level) => { const boosters = timing(grade, level).boosters; return cues(grade, level).filter(([, k]) => NAME[k] && !(k === 'gone' && boosters)).map(([t, k]) => ({ t, k, name: NAME[k] })); };
// idle: { label, share, next }; otherwise the moment of a launch
export function hud({ grade, t, level, idle, force }) {
  const el = $('#hud'), k = grade === null ? 'idle' : `${grade}${level}`;
  if (k !== key) { key = k; last = ''; stops = grade === null ? [] : stopsOf(grade, level); $('#hud .stops').innerHTML = stops.map((s, i) => `<i style="left:${(100 * i) / (stops.length - 1)}%"></i>`).join(''); wake(6); }
  let u, now, next, left, clock, fig = '';
  if (grade === null) { u = idle.share; now = idle.label; next = idle.next; clock = idle.count; if (now !== last) { last = now; wake(5); } }
  else {
    const F = timing(grade, level).F; let i = stops.findLastIndex((s) => s.t <= t); i = Math.max(0, i); const a = stops[i], b = stops[i + 1]; u = (i + (b ? (t - a.t) / (b.t - a.t) : 0)) / (stops.length - 1); now = a.name; next = b ? b.name : ''; left = b ? b.t - t : 0; clock = `${t < F ? '-' : '+'}${clockOf(t < F ? Math.ceil(F - t) : t - F)}`;
    if (a.k !== last) { last = a.k; wake(6); } if (b && left < 4) wake(0.5);
    const m = telemetry(grade, t, level); fig = m.far ? '<span>Vaisseau<b>en orbite</b></span>' : `<span>Hauteur<b>${Math.round(m.h)}<small>blocs</small></b></span><span>Vitesse<b>${Math.round(Math.abs(m.v))}<small>blocs/s</small></b></span>`;
    [...$('#hud .stops').children].forEach((d, j) => { d.className = j < i ? 'past' : j === i ? 'now' : ''; });
  }
  $('#hud .fill').style.width = `${100 * Math.max(0, Math.min(1, u))}%`; const set = (q, v) => { const n = $(q); if (n.innerHTML !== v) n.innerHTML = v; };
  set('#hud .clock', clock); set('#hud .now', now); set('#hud .next', next ? `Ensuite : ${next}${left > 1.5 ? `<em>${left >= 60 ? clockOf(left) : `${Math.ceil(left)} s`}</em>` : ''}` : ''); set('#hud .fig', fig);
  el.classList.toggle('off', !force && performance.now() > until);
}
