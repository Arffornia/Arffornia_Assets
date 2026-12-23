#!/usr/bin/env node
// Opens the built page the way its strictest host does (sandboxed iframe, no external request allowed), then walks through
// every machine, version and animation on a desktop and a phone. Fails on a console error, a blocked request, a model that
// does not load, a picture that does not move when it plays, or a page wider than the screen. The last visits serve
// broken and slow models, then a browser without WebGL, and expect the rest of the page to keep working.
// Arguments: parts to run (desktop, phone, faults; all by default), then machine links to open only those (v1-bell).
// Screenshots go to out/atelier/shots/. CHROME_PATH picks the browser when Playwright has none.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { threeLicence } from './build.mjs';
import { movingBones } from './src/loaders.js';

const output = join(dirname(fileURLToPath(import.meta.url)), '../../out/atelier');
const shots = join(output, 'shots');
const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:";
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const HOST = '<!DOCTYPE html><meta name="viewport" content="width=device-width"><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block;overflow:hidden}</style><iframe sandbox="allow-scripts" src="/page"></iframe>';

const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/') return response.writeHead(200, { 'content-type': 'text/html' }).end(HOST);
  if (path === '/favicon.ico') return response.writeHead(204).end();
  if (path === '/page') return response.writeHead(200, { 'content-type': 'text/html', 'content-security-policy': CSP }).end(readFileSync(join(output, 'index.html')));
  try {
    const file = normalize(join(output, path.endsWith('/') ? `${path}index.html` : path));
    if (!file.startsWith(join(output, 'site'))) throw new Error('outside the site');
    response.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
  } catch { response.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = `http://127.0.0.1:${server.address().port}`;

const catalogue = JSON.parse(readFileSync(join(output, 'site/catalogue.json'), 'utf8'));
const problems = [];
const expect = (condition, text) => { if (!condition) { problems.push(text); console.error(`FAIL ${text}`); } };
rmSync(shots, { recursive: true, force: true });
mkdirSync(shots, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-color-profile=srgb'] });
const PARTS = ['desktop', 'phone', 'faults'];
const asked = process.argv.slice(2).filter((word) => PARTS.includes(word));
const only = process.argv.slice(2).filter((word) => !PARTS.includes(word));
const runs = (part) => !asked.length || asked.includes(part);

async function open(name, options, url = '/', broken = null) {
  const context = await browser.newContext(options);
  if (options.withoutWebGL) await context.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return kind.startsWith('webgl') ? null : original.call(this, kind, ...rest); };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  if (broken) await page.route('**/models/*', broken);
  if (!broken && !options.withoutWebGL) {
    page.on('console', (message) => { if (message.type() === 'error') expect(false, `${name}: console: ${message.text()}`); });
    page.on('pageerror', (error) => expect(false, `${name}: ${error.message}`));
    page.on('requestfailed', (request) => expect(false, `${name}: request failed: ${request.url().slice(0, 120)}`));
  }
  await page.goto(address + url);
  const frame = url === '/' ? page.frames().find((f) => f.url().endsWith('/page')) : page.mainFrame();
  await frame.waitForSelector('.card');
  return { page, frame, shot: (file) => page.screenshot({ path: join(shots, `${name}-${file}.png`) }) };
}
const ready = (frame, count = 1) => frame.waitForFunction((n) => document.querySelectorAll('.pane[data-state=ready]').length === n && document.querySelector('.time').textContent, count);
const fits = async (frame, where) => expect(await frame.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where}: wider than the screen`);
const goto = (frame, hash) => frame.evaluate((h) => { location.hash = h; }, hash);

async function walk(name, options) {
  const { page, frame, shot } = await open(name, options);
  await frame.waitForFunction(() => { const c = [...document.querySelectorAll('.card canvas')]; return c.length && c.every((x) => x.dataset.state === 'ready'); });
  await page.waitForTimeout(400);
  await fits(frame, `${name} gallery`);
  await shot('gallery');
  expect(await frame.locator('.card').count() === catalogue.models.length, `${name}: one card per machine`);
  await frame.getByRole('button', { name: 'Choisie' }).click();
  expect(await frame.locator('.card').count() === catalogue.models.filter((m) => m.status === 'choisie').length, `${name}: status filter`);
  const smelter = frame.locator('.card', { hasText: 'La Fonderie' });
  for (const [status, hash] of [['Dans le jeu', '#smelter-beehive-s1@v1'], ['Proposée', '#smelter-beehive-s1']]) {
    await frame.getByRole('button', { name: status }).click();
    expect(await smelter.getAttribute('href') === hash && await smelter.locator('.status').textContent() === status, `${name}: the filter ${status} shows that version`);
  }
  await frame.getByRole('button', { name: 'Tous', exact: true }).click();
  await frame.getByRole('searchbox').fill('ecartee tourelle');
  expect(await frame.locator('.card').count() === 1, `${name}: search`);
  await frame.getByRole('searchbox').fill('');

  for (const model of catalogue.models) for (const version of model.versions) {
    const id = `${model.id.replaceAll('_', '-')}@${version.id}`;
    if (only.length && !only.some((o) => id.startsWith(o))) continue;
    await goto(frame, `#${id}`);
    await frame.waitForFunction((n) => document.querySelector('.title h1')?.textContent === n, model.name);
    await ready(frame);
    const compare = frame.locator('.primary'), target = await compare.getAttribute('href');
    expect(target.split('/').includes(id), `${name} ${id}: the compare link leaves out this version: ${target}`);
    if (model.versions.length > 2) expect((await compare.textContent()).includes(version.label || version.id), `${name} ${id}: the compare link does not name this version`);
    const animations = JSON.parse(readFileSync(join(output, 'site/models', version.file), 'utf8')).animations;
    const buttons = await frame.locator('.clips button').evaluateAll((all) => all.map((b) => b.dataset.clip));
    expect(JSON.stringify(buttons.sort()) === JSON.stringify(animations.map((a) => a.name).sort()), `${name} ${id}: clip buttons ${buttons}`);
    // Wireframe hides smoke and steam, which move even when the machine is frozen.
    const wireframe = frame.getByRole('button', { name: 'Filaire', exact: true });
    await wireframe.click();
    for (const animation of animations) {
      await frame.locator(`.clips [data-clip="${animation.name}"]`).click();
      const before = await frame.locator('.time').textContent();
      await frame.waitForFunction((t) => document.querySelector('.time').textContent !== t, before);
      const slider = frame.locator('.track input');
      const pictures = new Set();
      for (const at of [0.3, 0.55, 0.8]) {
        await slider.evaluate((input, value) => { input.value = value; input.dispatchEvent(new Event('input')); }, at);
        await page.waitForTimeout(120);
        pictures.add((await frame.locator('.pane canvas').screenshot()).toString('base64'));
      }
      const moves = movingBones(animation).length > 0;
      expect(!moves || pictures.size > 1, `${name} ${id}: ${animation.name} does not move`);
      console.log(`${name} ${id} ${animation.name}: ${pictures.size} different pictures`);
    }
    await wireframe.click();
    await fits(frame, `${name} ${id}`);
    expect(await frame.locator('.versions a').evaluateAll((all) => all.every((a) => a.children[0].scrollWidth <= a.children[0].clientWidth + 1)), `${name} ${id}: a version name runs over its text`);
    await shot(id);
  }
  if (only.length) return page.context().close();

  await goto(frame, '#v1-bell');
  await frame.waitForFunction(() => document.querySelector('.title h1')?.textContent === 'La cloche');
  await ready(frame);
  const still = async () => { await page.waitForTimeout(150); return (await frame.locator('.pane canvas').first().screenshot()).toString('base64'); };
  await frame.getByRole('button', { name: 'Image suivante' }).click();
  const base = await still(), moment = await frame.locator('.time').textContent();
  await frame.getByRole('button', { name: 'Image suivante' }).click();
  expect(await frame.locator('.time').textContent() !== moment, `${name}: frame step`);
  await frame.getByRole('button', { name: 'Image précédente' }).click();
  expect(await still() === base, `${name}: stepping back gives the same picture`);
  for (const text of ['Joueur', 'Blocs', 'Filaire']) {
    await frame.getByRole('button', { name: text, exact: true }).click();
    expect(await still() !== base, `${name}: ${text} changes the picture`);
    await shot(`tool-${text}`);
    await frame.getByRole('button', { name: text, exact: true }).click();
  }
  expect(await still() === base, `${name}: every tool can be switched back`);
  await frame.locator('.explode input').evaluate((input) => { input.value = 0.7; input.dispatchEvent(new Event('input')); input.dispatchEvent(new Event('change')); });
  await still();
  await shot('tool-exploded');

  await goto(frame, '#comparer');
  await frame.waitForSelector('.duo');
  await ready(frame, 2);
  await page.waitForTimeout(500);
  await shot('compare-versions');

  await goto(frame, '#comparer/smelter-beehive-s1@v1/smelter-beehive-s1@v2');
  await frame.waitForFunction(() => document.querySelector('.duo select')?.value === 'smelter-beehive-s1@v1');
  await ready(frame, 2);
  expect((await frame.locator('.duo .status').allTextContents()).join() === 'Dans le jeu,Proposée', `${name}: the comparison says which Smelter is in the game`);
  await page.waitForTimeout(1500);
  await shot('compare-smelter');

  await goto(frame, '#comparer/p3-flywheel/v1-bell');
  await frame.waitForFunction(() => document.querySelector('.duo select')?.value.startsWith('p3-flywheel'));
  await ready(frame, 2);
  await page.waitForTimeout(500);
  await fits(frame, `${name} compare`);
  await shot('compare');
  await frame.getByRole('button', { name: 'Pause' }).click();
  await frame.evaluate(() => scrollTo(0, 0));
  const right = () => frame.locator('.pane canvas').nth(1).screenshot().then((b) => b.toString('base64'));
  await page.waitForTimeout(200);
  const unturned = await right();
  const box = await frame.locator('.pane canvas').first().boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  expect(await right() !== unturned, `${name}: turning the left machine turns the right one`);
  await shot('compare-turned');

  await frame.getByLabel('Machine de droite').selectOption('p1-lying@v1');
  await frame.waitForFunction(() => location.hash.endsWith('/p1-lying@v1') && document.querySelectorAll('.pane[data-state=ready]').length === 2);
  expect(await frame.evaluate(() => document.activeElement.getAttribute('aria-label')) === 'Machine de droite', `${name}: the picker that changed keeps the focus`);
  expect(await frame.locator('.tabs [aria-current=page]').textContent() === 'Comparer', `${name}: the current tab is announced`);

  await goto(frame, '#%E0%A4%A');
  await frame.waitForSelector('.card');
  if (name === 'desktop') await searchWhileHovering(page, frame);
  await page.context().close();
}

// Typing replaces the cards under the pointer, so the old one never hears that the pointer left.
async function searchWhileHovering(page, frame) {
  const picture = () => frame.locator('.card canvas').first().evaluate((canvas) => canvas.toDataURL());
  await frame.getByRole('searchbox').fill('cloche');
  await frame.locator('.card').first().hover();
  const before = await picture();
  await frame.waitForFunction((still) => document.querySelector('.card canvas').toDataURL() !== still, before);
  await frame.getByRole('searchbox').evaluate((input) => { input.value = 'la cloche'; input.dispatchEvent(new Event('input')); });
  await page.mouse.move(2, 2);
  await page.waitForTimeout(500);
  const stopped = await picture();
  await page.waitForTimeout(500);
  expect(await picture() === stopped, 'desktop: a card replaced by the search stops playing');
}

// The still picture is taken before this moment, so the model loads and then breaks while it plays.
function breakAnimation(json) {
  const { hero, shots } = json.arffornia;
  const at = (shots?.[hero?.shot ?? 0] ?? 0.5) + 1;
  const working = json.animations.find((a) => a.name === 'working');
  const { keyframes } = Object.values(working.animators).find((animator) => animator.keyframes.filter((k) => k.time > at).length > 3);
  for (const keyframe of keyframes) if (keyframe.time > at && keyframe.time < working.length) keyframe.data_points = [];
}

async function slowModel() {
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  const { frame, page } = await open('slow', { viewport: { width: 1400, height: 900 } }, '/site/', async (route) => {
    if (route.request().url().endsWith('/p1_lying.json')) await held;
    return route.continue();
  });
  await goto(frame, '#comparer/v1-bell/p3-flywheel');
  await ready(frame, 2);
  await goto(frame, '#comparer/v3-saltline/p1-lying');
  await frame.waitForFunction(() => document.querySelector('.duo select')?.value.startsWith('v3-saltline'));
  const shown = await frame.waitForFunction(() => document.querySelector('.pane[data-state=ready]') && document.querySelector('.time').textContent && /blocs/.test(document.querySelector('.duo header').textContent), null, { timeout: 10000 }).then(() => true, () => false);
  expect(shown, 'slow: the machine that is ready waits for the other one');
  expect(await frame.locator('.pane[data-state=loading] .message').isVisible(), 'slow: the machine still loading says so');
  release();
  await ready(frame, 2);
  await page.context().close();
}

async function withoutWebGL() {
  const { frame, page, shot } = await open('no-webgl', { viewport: { width: 1400, height: 900 }, withoutWebGL: true });
  await frame.locator('.card').first().click();
  const says = () => frame.waitForFunction(() => /WebGL/.test(document.querySelector('.pane[data-state=error] .message')?.textContent), null, { timeout: 5000 }).then(() => true, () => false);
  expect(await says(), 'no-webgl: the sheet says why there is no 3D');
  await shot('sheet');
  await goto(frame, '#comparer');
  await frame.waitForSelector('.duo', { timeout: 5000 }).catch(() => {});
  expect(await says(), 'no-webgl: the comparison says why there is no 3D');
  await page.context().close();
}

async function brokenModels() {
  const { frame, page, shot } = await open('broken', { viewport: { width: 1400, height: 900 } }, '/site/', async (route) => {
    const file = route.request().url().split('/').pop();
    if (file === 'p1_lying.json') return route.fulfill({ status: 500 });
    if (!['v5_globe.json', 'v4_kettle.json', 'v2_crane.json', 'v3_saltline.json'].includes(file)) return route.continue();
    const json = JSON.parse(readFileSync(join(output, 'site/models', file), 'utf8'));
    if (file === 'v5_globe.json') json.arffornia.fx[0].when = 5;
    if (file === 'v4_kettle.json') delete json.arffornia.fx[0].at;
    if (file === 'v2_crane.json') breakAnimation(json);
    // Passes the checks on load, then stops the 3D scene halfway through its setup.
    if (file === 'v3_saltline.json') json.arffornia.fx = [{ kind: 'steam', at: [0, 0, 0], count: 1e20 }];
    return route.fulfill({ json });
  });
  await frame.waitForFunction(() => document.querySelectorAll('.card canvas[data-state=loading]').length === 0);
  expect(await frame.locator('.card canvas[aria-label="Image indisponible"]').count() === 4, 'broken: the four cards say their picture is missing');
  await shot('gallery');

  const cardOf = (name) => frame.locator('.card', { hasText: name });
  await cardOf('La grue').hover();
  await frame.waitForFunction(() => [...document.querySelectorAll('.card')].some((c) => c.querySelector('h3').textContent === 'La grue' && c.querySelector('canvas').dataset.state === 'error'), null, { timeout: 10000 }).catch(() => {});
  const other = cardOf('La grande roue').locator('canvas'), before = await other.evaluate((canvas) => canvas.toDataURL());
  await cardOf('La grande roue').hover();
  await page.waitForTimeout(2500);
  expect(await other.evaluate((canvas) => canvas.toDataURL()) !== before, 'broken: a picture that fails while it plays blocks the others');

  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await goto(frame, '#comparer/v3-saltline/p3-flywheel');
  await frame.waitForSelector('.pane[data-state=error]');
  await ready(frame);
  for (const text of ['Blocs', 'Filaire']) await frame.getByRole('button', { name: text, exact: true }).click();
  expect(!pageErrors.length, `broken: display buttons beside a failed model: ${pageErrors}`);

  pageErrors.length = 0;
  await goto(frame, '#v2-crane');
  await frame.waitForSelector('.title');
  await frame.waitForSelector('.pane[data-state=error]');
  for (const text of ['Image suivante', 'Lecture', 'En boucle']) await frame.getByRole('button', { name: text }).click();
  await frame.locator('.steps button').first().click();
  expect(!pageErrors.length, `broken: player buttons after the animation broke: ${pageErrors}`);

  pageErrors.length = 0;
  await goto(frame, '#p1-lying');
  await frame.waitForSelector('.pane[data-state=error]');
  expect((await frame.locator('.details dd').allTextContents()).filter((text) => text === 'Inconnue').length === 2, 'broken: size and construction are given as unknown');
  await frame.getByRole('button', { name: 'Image suivante' }).click();
  await frame.locator('.steps button').first().click();
  await page.waitForTimeout(100);
  expect(!pageErrors.length, `broken: step buttons without a model: ${pageErrors}`);

  await goto(frame, '#v4-kettle');
  await frame.waitForFunction(() => /sans position valide/.test(document.querySelector('.pane[data-state=error] .message')?.textContent));

  const plays = async (where) => {
    const before = await frame.locator('.time').textContent();
    expect(await frame.waitForFunction((t) => document.querySelector('.time').textContent !== t, before, { timeout: 5000 }).then(() => true, () => false), `broken: ${where} does not play`);
  };
  for (const [hash, side] of [['#comparer/p1-lying/p3-flywheel', 1], ['#comparer/p3-flywheel/p1-lying', 0], ['#comparer/v5-globe/p3-flywheel', 1], ['#comparer/p3-flywheel/v2-crane', 0]]) {
    await goto(frame, hash);
    await frame.waitForSelector('.pane[data-state=error]');
    await ready(frame);
    await plays(hash);
    const canvas = frame.locator('.pane canvas').nth(side);
    await frame.getByRole('button', { name: 'Pause' }).click();
    const picture = async () => { await page.waitForTimeout(200); return (await canvas.screenshot()).toString('base64'); };
    const threeQuarters = await picture();
    await frame.getByRole('button', { name: 'Face', exact: true }).click();
    expect(await picture() !== threeQuarters, `broken: ${hash}: the view buttons move the machine that loaded`);
    await shot(`compare-${hash.split('/').slice(1).join('-')}`);
  }

  await goto(frame, '#v5-globe');
  await frame.waitForSelector('.pane[data-state=error]');
  await goto(frame, '#v1-bell');
  await frame.waitForFunction(() => document.querySelector('.title h1')?.textContent === 'La cloche');
  await ready(frame);
  await plays('the sheet opened after a malformed model');
  await page.context().close();
}

try {
  for (const file of ['index.html', 'site/app.js']) expect(readFileSync(join(output, file), 'utf8').includes(threeLicence()), `${file}: the licence of three.js is missing`);
  if (runs('desktop')) await walk('desktop', { viewport: { width: 1400, height: 900 } });
  if (runs('phone')) await walk('phone', { viewport: { width: 400, height: 860 }, hasTouch: true });
  if (asked.includes('faults') || (runs('faults') && !only.length)) {
    const { frame, page } = await open('site', { viewport: { width: 1400, height: 900 } }, '/site/');
    await goto(frame, '#assembler');
    await frame.waitForSelector('.title');
    await ready(frame);
    await page.context().close();
    for (const visit of [brokenModels, slowModel, withoutWebGL]) await visit().catch((error) => expect(false, `${visit.name}: ${error.message}`));
  }
} catch (error) { expect(false, error.stack); } finally { await browser.close(); server.close(); }
console.log(problems.length ? `${problems.length} problem(s)` : 'atelier: every machine opens, every animation plays, no console error');
process.exitCode = problems.length ? 1 : 0;
