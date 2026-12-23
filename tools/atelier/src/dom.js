export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || (value === false && !key.startsWith('aria-'))) continue;
    if (key.startsWith('on')) element.addEventListener(key.slice(2), value);
    else if (key === 'class') element.className = value;
    else element.setAttribute(key, value === true && !key.startsWith('aria-') ? '' : value);
  }
  element.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}

const PATHS = {
  play: 'M5 3l12 7-12 7z',
  pause: 'M4 3h4v14H4zM12 3h4v14h-4z',
  previous: 'M4 3h3v14H4zM17 3v14L8 10z',
  next: 'M13 3h3v14h-3zM3 3l9 7-9 7z',
  loop: 'M4 9V5h9V2l5 4.5-5 4.500V8H7v1zM16 11v4H7v3l-5-4.500L7 9v3h6v-1z',
  search: 'M8.500 2a6.500 6.500 0 1 0 3.900 11.700l4 4 1.700-1.700-4-4A6.500 6.500 0 0 0 8.500 2zm0 2.400a4.100 4.100 0 1 1 0 8.200 4.100 4.100 0 0 1 0-8.200z',
  back: 'M9 3L2 10l7 7 1.800-1.800L6.900 11.300H18V8.700H6.900l3.900-3.900z',
};
export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', PATHS[name]);
  svg.append(path);
  return svg;
}
