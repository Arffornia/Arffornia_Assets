import { h, icon } from './dom.js';

const SPEEDS = [[0.1, '×0,1'], [0.25, '×0,25'], [0.5, '×0,5'], [1, '×1'], [2, '×2']];
const seconds = (value) => value.toFixed(2).replace('.', ',') + ' s';
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// One clock drives every asset on screen. Its position is a fraction of the clip, so two machines whose cycles
// last 6 s and 8 s stay at the same moment of their cycle.
export function createPlayer({ clipNames, marks = [], onMark }) {
  let assets = [], clips = [], clip = null, progress = 0, speed = 1, looping = true, playing = !reducedMotion();

  const clipRow = h('div', { class: 'clips', role: 'group', 'aria-label': 'Animations' });
  const toggle = h('button', { class: 'round', onclick: () => (playing ? pause() : play()) });
  const loopButton = h('button', { class: 'square', title: 'En boucle', 'aria-label': 'En boucle', onclick: () => { looping = !looping; sync(); } }, icon('loop'));
  const slider = h('input', { type: 'range', min: 0, max: 1, step: 0.0005, value: 0, 'aria-label': "Moment de l'animation", oninput: () => { progress = Number(slider.value); pause(); } });
  const markRow = h('div', { class: 'marks' });
  const time = h('output', { class: 'time' });
  const speedRow = h('div', { class: 'segment', role: 'group', 'aria-label': 'Vitesse' },
    SPEEDS.map(([value, label]) => h('button', { 'data-speed': value, onclick: () => { speed = value; sync(); } }, label)));
  const element = h('div', { class: 'player' }, clipRow,
    h('div', { class: 'track' }, slider, markRow),
    h('div', { class: 'transport' },
      h('button', { class: 'square', title: 'Image précédente', 'aria-label': 'Image précédente', onclick: () => step(-1) }, icon('previous')),
      toggle,
      h('button', { class: 'square', title: 'Image suivante', 'aria-label': 'Image suivante', onclick: () => step(1) }, icon('next')),
      loopButton, time, speedRow));

  const order = (name) => { const rank = Object.keys(clipNames).indexOf(name); return rank < 0 ? 99 : rank; };
  const longest = () => Math.max(...assets.map((a) => clipOf(a)?.length || 0), 0.05);
  const clipOf = (asset) => asset.clips.find((c) => c.name === clip);

  function play() { if (progress >= 1) progress = 0; playing = true; sync(); }
  function pause() { playing = false; sync(); }
  function step(direction) {
    if (!clip) return;
    playing = false;
    const frames = Math.round(longest() * (clipOf(assets[0])?.fps || 20));
    const frame = Math.round(progress * frames) + direction;
    progress = looping ? ((frame % frames) + frames) % frames / frames : Math.min(1, Math.max(0, frame / frames));
    sync();
  }
  function select(name) {
    clip = name;
    progress = 0;
    looping = clipOf(assets[0])?.loop ?? true;
    playing = !reducedMotion();
    sync();
  }
  function sync() {
    const label = playing ? 'Pause' : 'Lecture';
    toggle.replaceChildren(icon(playing ? 'pause' : 'play'));
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    loopButton.setAttribute('aria-pressed', looping);
    for (const button of speedRow.children) button.setAttribute('aria-pressed', Number(button.dataset.speed) === speed);
    for (const button of clipRow.children) button.setAttribute('aria-pressed', button.dataset.clip === clip);
    markRow.hidden = clip !== 'working';
    showTime();
  }
  function showTime() {
    slider.value = progress;
    slider.style.setProperty('--done', `${progress * 100}%`);
    const length = longest();
    time.textContent = `${seconds(progress * length)} / ${seconds(length)}`;
    const reached = clip === 'working' && marks.length ? Math.max(0, marks.findLastIndex((mark) => mark / length <= progress + 0.0005)) : -1;
    onMark?.(reached);
  }

  return {
    element, play, pause, step, select,
    toggle: () => (playing ? pause() : play()),
    seek(at) { if (!clips.includes('working')) return; if (clip !== 'working') select('working'); pause(); progress = at / longest(); sync(); },
    setAssets(next) {
      const previous = clip;
      assets = next;
      clips = assets[0].clips.map((c) => c.name).filter((name) => assets.every((a) => a.clips.some((c) => c.name === name)))
        .sort((a, b) => order(a) - order(b));
      clipRow.replaceChildren(...clips.map((name) => h('button', { 'data-clip': name, onclick: () => select(name) }, clipNames[name] || name)));
      markRow.replaceChildren(...marks.map((mark, i) => {
        const button = h('button', { title: `Étape ${i + 1}`, 'aria-label': `Étape ${i + 1}`, onclick: () => this.seek(mark) }, String(i + 1));
        button.style.left = `${(mark / Math.max(...assets.map((a) => a.clips.find((c) => c.name === 'working')?.length || 1))) * 100}%`;
        return button;
      }));
      if (clips.includes(previous)) sync(); else if (clips.length) select(clips.includes('working') ? 'working' : clips[0]);
      element.classList.toggle('still', !clips.length);
    },
    tick(delta) {
      if (!playing || !assets.length || !clip) return;
      progress += (delta * speed) / longest();
      if (progress >= 1) { if (looping) progress %= 1; else { progress = 1; playing = false; sync(); return; } }
      showTime();
    },
    // A looping clip wraps at its exact end, so a held last frame stops just before it.
    timeFor(asset) { const length = clipOf(asset)?.length || 1; return { clip, time: Math.min(progress, 0.9999) * length, length }; },
  };
}
