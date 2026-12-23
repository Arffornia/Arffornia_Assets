import { h, icon } from './dom.js';
import { loadAsset, loadCatalogue } from './loaders.js';
import { createPlayer } from './player.js';
import { Stage } from './stage.js';
import { animateOnHover, thumbnail } from './thumbnails.js';

const page = document.getElementById('page');
const filters = { family: '', status: '', text: '' };
let catalogue, frameHandler = null, keyHandler = null, visit = 0, changedPicker = null;

const slug = (id) => id.replaceAll('_', '-');
const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const family = (model) => catalogue.families.find((f) => f.id === model.family);
const statusOf = (model, version) => version.status || model.status;
const statusName = (id) => catalogue.statuses.find((s) => s.id === id)?.name;
const latest = (model) => model.versions[model.versions.length - 1];
const label = (version) => version.label || version.id;
const date = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const blocks = ([w, tall, d]) => `${w} × ${d} blocs au sol, ${tall} de haut`;
const statusTag = (model, version) => h('span', { class: `status ${statusOf(model, version)}` }, statusName(statusOf(model, version)));
const link = (model, version) => `#${slug(model.id)}${version && version !== latest(model) ? `@${version.id}` : ''}`;
const compareLink = (a, b) => `#comparer/${a}/${b}`;
const reference = (model, version) => `${slug(model.id)}@${version.id}`;

function find(text) {
  let decoded;
  try { decoded = decodeURIComponent(text || ''); } catch { return null; }
  const [id, versionId] = decoded.split('@');
  const model = catalogue.models.find((m) => slug(m.id) === slug(id));
  return model && { model, version: model.versions.find((v) => v.id === versionId) || latest(model) };
}

// --- Gallery ----------------------------------------------------------------------------------------------------------
function gallery() {
  const results = h('div', { class: 'results' });
  const chips = (key, options) => h('div', { class: 'chips', role: 'group', 'aria-label': key === 'family' ? 'Famille' : 'Statut' },
    [{ id: '', name: key === 'family' ? 'Toutes' : 'Tous' }, ...options].map((option) => {
      const button = h('button', { 'aria-pressed': filters[key] === option.id }, option.name);
      button.addEventListener('click', () => {
        filters[key] = option.id;
        for (const other of button.parentElement.children) other.setAttribute('aria-pressed', other === button);
        show();
      });
      return button;
    }));
  const search = h('input', { type: 'search', placeholder: 'Chercher une machine', 'aria-label': 'Chercher une machine', value: filters.text, oninput: () => { filters.text = search.value; show(); } });

  // The newest version that has the chosen status, so that "Dans le jeu" never shows a proposal.
  const shownVersion = (model) => model.versions.findLast((v) => !filters.status || statusOf(model, v) === filters.status);
  function card(model) {
    const version = shownVersion(model), { file } = version;
    const element = h('a', { class: `card ${statusOf(model, version)}`, href: link(model, version) },
      thumbnail(file),
      h('div', { class: 'caption' }, h('h3', {}, model.name), statusTag(model, version),
        h('p', { class: 'kin' }, family(model).name, model.versions.length > 1 ? `, ${model.versions.length} versions` : ''),
        h('p', { class: 'does' }, model.does)));
    animateOnHover(element, file);
    return element;
  }
  function show() {
    const words = plain(filters.text).split(/\s+/).filter(Boolean);
    const found = catalogue.models.filter((m) => (!filters.family || m.family === filters.family) && shownVersion(m)
      && words.every((word) => plain([m.name, m.does, family(m).name, ...m.versions.map((v) => statusName(statusOf(m, v)))].join(' ')).includes(word)));
    results.replaceChildren(...catalogue.families.map((f) => {
      const members = found.filter((m) => m.family === f.id);
      if (!members.length) return '';
      const chosenFirst = members.length === 5 && members[0].status === 'choisie';
      return h('section', {}, h('header', {}, h('h2', {}, f.name), h('p', {}, f.text)), h('div', { class: `cards${chosenFirst ? ' lead' : members.length === 2 ? ' pair' : ''}` }, members.map(card)));
    }));
    if (!found.length) results.append(h('div', { class: 'empty' }, h('p', {}, 'Aucune machine ne correspond.'),
      h('button', { onclick: () => { Object.assign(filters, { family: '', status: '', text: '' }); open(''); } }, 'Tout afficher')));
  }
  show();
  page.replaceChildren(h('div', { class: 'gallery' },
    h('div', { class: 'filters' }, h('label', { class: 'search' }, icon('search'), search), chips('family', catalogue.families),
      chips('status', catalogue.statuses.filter((s) => catalogue.models.some((m) => m.versions.some((v) => statusOf(m, v) === s.id))))), results));
}

// --- 3D panes, shared by the sheet and the comparison -----------------------------------------------------------------
const stages = [];
function pane(index) {
  try { stages[index] ||= new Stage(h('canvas', { tabindex: 0, 'aria-label': 'Vue 3D, glisser pour tourner' })); } catch (error) { console.error(error); }
  const stage = stages[index];
  const message = h('p', { class: 'message' }, 'Chargement…');
  const element = h('div', { class: 'pane', 'data-state': 'loading' }, stage?.canvas, message);
  const fail = (text) => { element.dataset.state = 'error'; message.textContent = text; stage?.clear(); };
  const observer = new ResizeObserver(() => {
    if (!stage || !element.clientWidth || !element.clientHeight) return;
    const before = stage.camera.aspect;
    stage.resize(element.clientWidth, element.clientHeight, Math.min(devicePixelRatio, 2));
    if (Math.abs(before - stage.camera.aspect) > 0.01) element.dispatchEvent(new Event('reframe'));
    stage.render();
  });
  observer.observe(element);
  return {
    element, stage, fail,
    async load(file, isCurrent) {
      if (!stage) { fail("Ce navigateur ne peut pas afficher la 3D : WebGL n'est pas disponible."); return null; }
      element.dataset.state = 'loading';
      message.textContent = 'Chargement…';
      try {
        const asset = await loadAsset(file);
        if (!isCurrent()) { asset.dispose(); return null; }
        stage.setAsset(asset);
        element.dataset.state = 'ready';
        return asset;
      } catch (error) {
        console.error(error);
        if (isCurrent()) fail(`Ce modèle ne se charge pas. ${error.message}`);
        return null;
      }
    },
  };
}

function tools(panes, reframe) {
  const options = { player: true, wire: false, grid: false, explode: 0 };
  const apply = () => { for (const p of panes) p.stage?.setOptions(options); };
  const toggle = (key, text) => {
    const button = h('button', { 'aria-pressed': options[key] }, text);
    button.addEventListener('click', () => { options[key] = !options[key]; button.setAttribute('aria-pressed', options[key]); apply(); });
    return button;
  };
  const explode = h('input', { type: 'range', min: 0, max: 1, step: 0.01, value: 0, 'aria-label': 'Écarter les pièces', oninput: () => { options.explode = Number(explode.value); explode.style.setProperty('--done', `${explode.value * 100}%`); apply(); } });
  explode.addEventListener('change', () => reframe());
  apply();
  return h('div', { class: 'tools' },
    h('div', { class: 'segment', role: 'group', 'aria-label': 'Vue' }, [['trois', '3/4'], ['face', 'Face'], ['cote', 'Côté'], ['dos', 'Dos'], ['dessus', 'Dessus']].map(([name, text]) => h('button', { 'data-view': name, onclick: () => reframe(name) }, text))),
    h('div', { class: 'segment', role: 'group', 'aria-label': 'Affichage' }, toggle('player', 'Joueur'), toggle('grid', 'Blocs'), toggle('wire', 'Filaire')),
    h('label', { class: 'explode' }, h('span', {}, 'Vue éclatée'), explode));
}

function run(panes, player, assets) {
  let leader = panes[0].stage;
  for (const { stage } of panes) if (stage) stage.canvas.onpointerdown = stage.canvas.onwheel = () => { leader = stage; };
  frameHandler = (delta) => {
    const live = panes.filter((_, i) => assets[i]);
    if (!live.length) return;
    if (!live.some(({ stage }) => stage === leader)) leader = live[0].stage;
    player.tick(delta);
    leader.controls.update();
    const cameraMoved = leader.dirty;
    panes.forEach(({ stage }, i) => {
      const asset = assets[i];
      if (!asset || stage.asset !== asset) return;
      try {
        if (stage !== leader && cameraMoved) stage.follow(leader);
        const { clip, time, length } = player.timeFor(asset);
        const key = `${clip} ${time} ${stage.options.explode}`;
        if (stage.poseKey !== key || stage.posedAsset !== asset) { stage.pose(clip, time, length); stage.poseKey = key; stage.posedAsset = asset; }
        stage.render();
      } catch (error) {
        console.error(error);
        panes[i].fail(`L'animation de ce modèle est cassée. ${error.message}`);
        assets[i] = null;
        if (assets.some(Boolean)) player.setAssets(assets.filter(Boolean));
      }
    });
  };
  keyHandler = (event) => {
    if (event.target.matches('input, select, button') || event.ctrlKey || event.metaKey || event.altKey) return;
    const action = { ' ': player.toggle, ArrowLeft: () => player.step(-1), ArrowRight: () => player.step(1) }[event.key];
    if (action) { event.preventDefault(); action(); }
  };
}

// --- Sheet ------------------------------------------------------------------------------------------------------------
function sheet({ model, version }) {
  const token = ++visit;
  const view = pane(0);
  const assets = [null];
  let camera = 'trois';
  const size = h('dd', {}, '…'), parts = h('dd', {}, '…');
  const moments = version.moments || [], decision = version.decision || model.decision;
  const steps = model.steps.map((step, i) => h('li', {}, moments.length ? h('button', { onclick: () => player.seek(moments[i]) }, step.text) : h('p', {}, step.text)));
  const player = createPlayer({
    clipNames: catalogue.clips, marks: moments,
    onMark: (reached) => steps.forEach((step, i) => step.classList.toggle('now', i === reached)),
  });
  const reframe = (name = camera) => { camera = name; if (assets[0]) view.stage.view(name); };
  view.element.addEventListener('reframe', () => reframe());

  const sisters = catalogue.models.filter((m) => m.family === model.family && m !== model);
  const other = sisters[0] || catalogue.models.find((m) => m !== model) || model;
  const several = model.versions.length > 1;
  const pair = version === latest(model) ? model.versions.slice(-2) : [version, latest(model)];
  const [first, second] = several ? pair.map((v) => reference(model, v)) : [reference(model, version), reference(other, latest(other))];
  const position = catalogue.models.indexOf(model), count = catalogue.models.length;
  const neighbour = (offset) => catalogue.models[(position + offset + count) % count];

  page.replaceChildren(h('div', { class: 'sheet' },
    h('div', { class: 'viewer' }, view.element, h('div', { class: 'dock' }, player.element, tools([view], reframe))),
    h('article', { class: 'details' },
      h('div', { class: 'title' }, h('p', { class: 'kin' }, family(model).name), h('h1', {}, model.name), statusTag(model, version)),
      h('p', { class: 'lead' }, model.does),
      h('section', {}, h('h2', {}, 'Comment ça marche'), h('ol', { class: 'steps' }, steps)),
      h('section', {}, h('h2', {}, 'Détails'), h('dl', {}, h('div', {}, h('dt', {}, 'Taille'), size),
        model.facts.map(([name, value]) => h('div', {}, h('dt', {}, name), h('dd', {}, value))), h('div', {}, h('dt', {}, 'Construction'), parts))),
      h('section', {}, h('h2', {}, 'Décision'), h('p', { class: 'verdict' }, decision.text), h('p', {}, decision.reason), h('p', { class: 'date' }, date(decision.date))),
      h('section', {}, h('h2', {}, several ? 'Versions' : 'Version'), h('ul', { class: 'versions' }, model.versions.map((v) => h('li', {},
        h('a', { href: `#${reference(model, v)}`, 'aria-current': v === version ? 'true' : null }, h('strong', {}, label(v)), h('span', {}, v.text, v.date ? h('small', {}, date(v.date)) : null)))))),
      h('a', { class: 'primary', href: compareLink(first, second) }, !several ? 'Comparer avec une autre machine' : model.versions.length === 2 ? 'Comparer les deux versions' : `Comparer ${pair.map(label).join(' et ')}`),
      h('nav', { class: 'around', 'aria-label': 'Autres machines' }, [[-1, 'Précédente'], [1, 'Suivante']].map(([offset, text]) => h('a', { href: link(neighbour(offset)) }, h('small', {}, text), neighbour(offset).name))))));

  run([view], player, assets);
  view.load(version.file, () => token === visit).then((loaded) => {
    if (!loaded) { size.textContent = parts.textContent = 'Inconnue'; return; }
    assets[0] = loaded;
    size.textContent = blocks(loaded.size);
    parts.textContent = `${loaded.partCount} pièces`;
    player.setAssets([loaded]);
    reframe();
  });
}

// --- Comparison -------------------------------------------------------------------------------------------------------
function comparison(left, right) {
  const token = ++visit;
  const chosen = [left, right], panes = [pane(0), pane(1)], assets = [null, null];
  let camera = 'trois';
  const player = createPlayer({ clipNames: catalogue.clips });
  const reframe = (name = camera) => {
    camera = name;
    const loaded = assets.filter(Boolean);
    if (!loaded.length) return;
    const size = [0, 1, 2].map((axis) => Math.max(...loaded.map((asset) => asset.size[axis])));
    const [narrowest, ...others] = panes.filter((_, i) => assets[i]).map((p) => p.stage).sort((a, b) => a.camera.aspect - b.camera.aspect);
    const { yaw, pitch } = loaded[0].hero;
    if (name === 'trois') narrowest.frame({ yaw, pitch, size }); else narrowest.view(name, size);
    const { near, far } = narrowest.scene.fog;
    for (const other of others) { other.follow(narrowest); Object.assign(other.scene.fog, { near, far }); }
  };
  const picker = (index) => {
    const select = h('select', { 'aria-label': index ? 'Machine de droite' : 'Machine de gauche', onchange: () => {
      const references = chosen.map((c) => reference(c.model, c.version));
      references[index] = select.value;
      changedPicker = index;
      open(compareLink(...references));
    } }, catalogue.families.map((f) => h('optgroup', { label: f.name }, catalogue.models.filter((m) => m.family === f.id).flatMap((m) => m.versions.map((v) =>
      h('option', { value: reference(m, v), selected: m === chosen[index].model && v === chosen[index].version }, m.versions.length > 1 ? `${m.name}, ${label(v)}` : m.name))))));
    return select;
  };
  const pickers = panes.map((_, i) => picker(i));
  const sizes = [h('span', {}, '…'), h('span', {}, '…')];
  page.replaceChildren(h('div', { class: 'compare' },
    h('div', { class: 'duo' }, panes.map((p, i) => h('section', {}, h('header', {}, pickers[i], h('div', {}, statusTag(chosen[i].model, chosen[i].version), sizes[i], h('a', { href: `#${reference(chosen[i].model, chosen[i].version)}` }, 'Voir la fiche'))), p.element))),
    h('div', { class: 'dock' }, player.element, tools(panes, reframe))));
  for (const p of panes) p.element.addEventListener('reframe', () => reframe());
  if (changedPicker !== null) pickers[changedPicker].focus({ preventScroll: true });
  changedPicker = null;
  run(panes, player, assets);
  panes.forEach((p, i) => p.load(chosen[i].version.file, () => token === visit).then((loaded) => {
    if (token !== visit) return;
    sizes[i].textContent = loaded ? blocks(loaded.size) : '';
    if (!loaded) return;
    assets[i] = loaded;
    player.setAssets(assets.filter(Boolean));
    reframe();
  }));
}

// --- Routing ----------------------------------------------------------------------------------------------------------
let shown = null;
function open(hash) {
  if (location.hash.slice(1) !== hash.replace(/^#/, '')) location.hash = hash; else route(true);
}
function route(force) {
  const hash = location.hash.slice(1);
  if (hash === shown && force !== true) return;
  shown = hash;
  visit++;
  frameHandler = keyHandler = null;
  const [first, a, b] = hash.split('/');
  const isCompare = first === 'comparer', target = isCompare ? null : find(first);
  document.body.dataset.view = isCompare ? 'compare' : target ? 'sheet' : 'gallery';
  for (const tab of document.querySelectorAll('.tabs a')) if ((tab.dataset.tab === 'compare') === isCompare) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
  scrollTo(0, 0);
  if (isCompare) {
    const picked = [...catalogue.models].sort((x, y) => (y.status === 'choisie') - (x.status === 'choisie'));
    const twoVersions = catalogue.models.find((m) => m.versions.length > 1);
    const defaults = twoVersions ? twoVersions.versions.slice(-2).map((version) => ({ model: twoVersions, version })) : [picked[0], picked[1] || picked[0]].map((model) => ({ model, version: latest(model) }));
    comparison(find(a) || defaults[0], find(b) || defaults[1]);
  } else if (target) sheet(target);
  else gallery();
}

let previous = performance.now();
function loop(now) {
  const delta = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  requestAnimationFrame(loop);
  frameHandler?.(delta);
}

addEventListener('keydown', (event) => keyHandler?.(event));
addEventListener('hashchange', () => route());
loadCatalogue().then((loaded) => { catalogue = loaded; route(true); requestAnimationFrame(loop); })
  .catch((error) => { console.error(error); page.replaceChildren(h('p', { class: 'fatal' }, `L'atelier ne démarre pas. ${error.message}`)); });
