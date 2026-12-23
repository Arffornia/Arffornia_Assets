#!/usr/bin/env node
// Opens the built page the way its strictest host does (sandboxed iframe, no external request allowed), then walks through
// every machine, version and animation on a desktop and a phone. Fails on a console error, a blocked request, a model that
// does not load, a picture that does not move when it plays, or a page wider than the screen. A last visit serves broken
// models on purpose and expects the rest of the page to keep working.
// Screenshots go to out/atelier/shots/. CHROME_PATH picks the browser when Playwright has none.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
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
const only = process.argv.slice(2);

async function open(name, options, url = '/', broken = null) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  if (broken) await page.route('**/models/*', broken);
  else {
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

async function brokenModels() {
  const { frame, page, shot } = await open('broken', { viewport: { width: 1400, height: 900 } }, '/site/', async (route) => {
    const file = route.request().url().split('/').pop();
    if (file === 'p1_lying.json') return route.fulfill({ status: 500 });
    if (!['v5_globe.json', 'v4_kettle.json'].includes(file)) return route.continue();
    const json = JSON.parse(readFileSync(join(output, 'site/models', file), 'utf8'));
    if (file === 'v5_globe.json') json.arffornia.fx[0].when = 5; else delete json.arffornia.fx[0].at;
    return route.fulfill({ json });
  });
  await frame.waitForFunction(() => document.querySelectorAll('.card canvas[data-state=loading]').length === 0);
  expect(await frame.locator('.card canvas[aria-label="Image indisponible"]').count() === 3, 'broken: the three cards say their picture is missing');
  await shot('gallery');

  await goto(frame, '#p1-lying');
  await frame.waitForSelector('.pane[data-state=error]');
  expect((await frame.locator('.details dd').allTextContents()).filter((text) => text === 'Inconnue').length === 2, 'broken: size and construction are given as unknown');
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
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
  for (const [hash, side] of [['#comparer/p1-lying/p3-flywheel', 1], ['#comparer/p3-flywheel/p1-lying', 0]]) {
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
    await shot(`compare-${side}`);
  }

  await goto(frame, '#v5-globe');
  await ready(frame);
  await page.waitForTimeout(300);
  await goto(frame, '#v1-bell');
  await frame.waitForFunction(() => document.querySelector('.title h1')?.textContent === 'La cloche');
  await ready(frame);
  await plays('the sheet opened after a malformed model');
  await page.context().close();
}

try {
  await walk('desktop', { viewport: { width: 1400, height: 900 } });
  await walk('phone', { viewport: { width: 400, height: 860 }, hasTouch: true });
  if (!only.length) {
    const { frame, page } = await open('site', { viewport: { width: 1400, height: 900 } }, '/site/');
    await goto(frame, '#assembler');
    await frame.waitForSelector('.title');
    await ready(frame);
    await page.context().close();
    await brokenModels();
  }
} catch (error) { expect(false, error.stack); } finally { await browser.close(); server.close(); }
console.log(problems.length ? `${problems.length} problem(s)` : 'atelier: every machine opens, every animation plays, no console error');
process.exitCode = problems.length ? 1 : 0;
