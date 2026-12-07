// js/sceneManager.js — dual-layout artwork mapping, camera zoom & scene switching
import { LAYOUTS, BULB_COLORS } from './config.js';
import { $ } from './ui.js';

const portraitQuery = window.matchMedia('(orientation: portrait)');
const layoutListeners = new Set();

export const Scene = {
  layout: portraitQuery.matches ? 'mobile' : 'desktop',
  camera: { s: 1, tx: 0, ty: 0, target: null, opts: null },

  get config() { return LAYOUTS[this.layout]; }
};

// ─── Artwork mapping ───────────────────────────────────────────────────────
function placeRect(el, rect, L) {
  if (!el) return;
  if (!rect) { el.hidden = true; return; }
  el.hidden = false;
  const [x, y, w, h] = rect;
  el.style.left = `${(x / L.width) * 100}%`;
  el.style.top = `${(y / L.height) * 100}%`;
  el.style.width = `${(w / L.width) * 100}%`;
  el.style.height = `${(h / L.height) * 100}%`;
}

function buildBulbs(L) {
  const wrap = $('#bulbs');
  wrap.innerHTML = '';
  const size = (L.bulbSize / L.width) * 100;
  L.bulbs.forEach(([x, y], i) => {
    const b = document.createElement('span');
    b.className = 'bulb';
    b.style.left = `${(x / L.width) * 100}%`;
    b.style.top = `${(y / L.height) * 100}%`;
    b.style.width = `${size}%`;
    b.style.setProperty('--c', BULB_COLORS[i % BULB_COLORS.length]);
    b.style.setProperty('--d', `${((i * 0.37) % 2.4).toFixed(2)}s`);
    b.style.setProperty('--t', `${(2.2 + (i % 4) * 0.45).toFixed(2)}s`);
    wrap.appendChild(b);
  });
}

function applyLayout() {
  const L = Scene.config;
  const stage = $('#stage');
  stage.dataset.layout = Scene.layout;
  document.body.dataset.layout = Scene.layout;
  stage.style.setProperty('--ar', (L.width / L.height).toFixed(5));
  stage.style.setProperty('--max-cover', L.maxCover);
  stage.style.backgroundImage = `url("${L.image}")`;
  $('#backdrop').style.backgroundImage = `url("${L.image}")`;

  placeRect($('#clock'), L.clockFrame, L);
  // Countdown boxes are positioned relative to the clock frame
  const [fx, fy, fw, fh] = L.clockFrame;
  ['#cd-days', '#cd-hours', '#cd-min', '#cd-sec'].forEach((sel, i) => {
    const box = $(sel).parentElement;
    const [x, y, w, h] = L.clockBoxes[i];
    box.style.left = `${((x - fx) / fw) * 100}%`;
    box.style.top = `${((y - fy) / fh) * 100}%`;
    box.style.width = `${(w / fw) * 100}%`;
    box.style.height = `${(h / fh) * 100}%`;
  });
  placeRect($('#tree-bounds'), L.treeBounds, L);
  placeRect($('#stats-hotspot'), L.statsNote, L);
  buildBulbs(L);

  // Badge floats just above the tree
  const badge = $('#tree-badge');
  const [tx, ty, tw] = L.treeBounds;
  badge.style.left = `${((tx + tw / 2) / L.width) * 100}%`;
  badge.style.top = `${((ty + (Scene.layout === 'mobile' ? 380 : 330)) / L.height) * 100}%`;
}

export function onLayoutChange(fn) { layoutListeners.add(fn); }

export function initStage() {
  applyLayout();
  portraitQuery.addEventListener('change', () => {
    Scene.layout = portraitQuery.matches ? 'mobile' : 'desktop';
    applyLayout();
    layoutListeners.forEach((fn) => fn(Scene.layout));
    refreshZoom();
  });
  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(refreshZoom, 120);
  });
}

// ─── Camera ────────────────────────────────────────────────────────────────
function setTransform({ s, tx, ty }, instant = false) {
  const cam = $('#camera');
  cam.classList.toggle('no-anim', instant);
  cam.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
  Object.assign(Scene.camera, { s, tx, ty });
  if (instant) requestAnimationFrame(() => cam.classList.remove('no-anim'));
}

/**
 * Smoothly zoom so `el` is centered and fills `fill` of the available area.
 * opts: { fill, maxScale, minScale, offsetY (px, positive = push target up), reserveBottom }
 */
export function zoomTo(el, opts = {}, instant = false) {
  const { fill = 0.85, maxScale = 2.4, minScale = 1, offsetY = 0, reserveBottom = 0 } = opts;
  const { s, tx, ty } = Scene.camera;
  const r = el.getBoundingClientRect();
  // Coordinates in the camera's untransformed space
  const x0 = (r.left - tx) / s, y0 = (r.top - ty) / s;
  const w0 = r.width / s, h0 = r.height / s;
  const vw = window.innerWidth, vh = window.innerHeight - reserveBottom;
  let ns = Math.min((vw * fill) / w0, (vh * fill) / h0);
  ns = Math.max(minScale, Math.min(maxScale, ns));
  const cx = x0 + w0 / 2, cy = y0 + h0 / 2;
  Scene.camera.target = el;
  Scene.camera.opts = opts;
  setTransform({ s: ns, tx: vw / 2 - cx * ns, ty: vh / 2 - offsetY - cy * ns }, instant);
}

export function resetZoom(instant = false) {
  Scene.camera.target = null;
  Scene.camera.opts = null;
  setTransform({ s: 1, tx: 0, ty: 0 }, instant);
}

function refreshZoom() {
  const { target, opts } = Scene.camera;
  if (target) zoomTo(target, opts, true);
}

export function setScene(name) {
  document.body.dataset.scene = name;
}

export function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
