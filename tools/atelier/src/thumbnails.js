import { Stage } from './stage.js';
import { loadAsset } from './loaders.js';

const WIDTH = 880, HEIGHT = 660;
let stage, current = null, queue = Promise.resolve();
const pictures = new Map();

function draw(picture, asset, time) {
  const clip = asset.clips.find((c) => c.name === 'working') || asset.clips[0];
  stage.pose(clip?.name, time, clip?.length || 1);
  stage.render(true);
  picture.getContext('2d').drawImage(stage.canvas, 0, 0);
}

async function prepare(file) {
  if (current?.file === file) return current.asset;
  if (!stage) {
    stage = new Stage(document.createElement('canvas'), { interactive: false, shadowSize: 1024 });
    stage.setOptions({ player: false });
    stage.resize(WIDTH, HEIGHT, 1);
  }
  const asset = await loadAsset(file);
  current = null;
  stage.setAsset(asset);
  stage.view('trois');
  current = { file, asset };
  return asset;
}

function showFailure(file, picture, error) {
  console.error(error);
  pictures.delete(file);
  const text = 'Image indisponible', ctx = picture.getContext('2d');
  picture.dataset.state = 'error';
  picture.setAttribute('role', 'img');
  picture.setAttribute('aria-label', text);
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.font = '600 44px Montserrat, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1d1528';
  ctx.fillText(text, WIDTH / 2, HEIGHT / 2);
}

const enqueue = (job) => (queue = queue.then(job, job));

// The still picture of a card, drawn once from the model itself: a new model needs no picture file.
export function thumbnail(file) {
  if (pictures.has(file)) return pictures.get(file);
  const picture = document.createElement('canvas');
  picture.width = WIDTH;
  picture.height = HEIGHT;
  picture.dataset.state = 'loading';
  pictures.set(file, picture);
  enqueue(async () => {
    try {
      const asset = await prepare(file);
      draw(picture, asset, asset.hero.time);
      picture.dataset.state = 'ready';
    } catch (error) { showFailure(file, picture, error); }
    await new Promise((resolve) => setTimeout(resolve));
  });
  return picture;
}

// Pointing at a card runs its machine in place; leaving it brings the still picture back.
export function animateOnHover(card, file) {
  if (matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return;
  let inside = false;
  card.addEventListener('pointerenter', () => {
    inside = true;
    enqueue(async () => {
      const picture = pictures.get(file);
      if (!inside || !picture) return;
      try {
        const asset = await prepare(file);
        const start = performance.now(), length = (asset.clips.find((c) => c.name === 'working') || asset.clips[0])?.length;
        if (!length) return;
        while (true) {
          const now = await new Promise(requestAnimationFrame);
          if (!inside || !card.isConnected) break;
          draw(picture, asset, (asset.hero.time + Math.max(0, now - start) / 1000) % length);
        }
        draw(picture, asset, asset.hero.time);
      } catch (error) { showFailure(file, picture, error); }
    });
  });
  card.addEventListener('pointerleave', () => { inside = false; });
}
