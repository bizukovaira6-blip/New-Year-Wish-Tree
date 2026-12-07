// js/midnight.js — PST countdown (4 boxes), sparkler sequence & demo bypass
import { TARGET_MIDNIGHT, STORAGE_KEYS } from './config.js';
import { openModal, $ } from './ui.js';

const pad = (n) => String(n).padStart(2, '0');

/**
 * Start the countdown. boxes = { days, hours, min, sec } elements.
 * onMidnight is called once when the real midnight passes (and not yet celebrated).
 */
export function initCountdown(boxes, onMidnight) {
  let celebrated = localStorage.getItem(STORAGE_KEYS.celebrated) === 'true';
  let timer = null;

  function render(d, h, m, s) {
    boxes.days.textContent = pad(d);
    boxes.hours.textContent = pad(h);
    boxes.min.textContent = pad(m);
    boxes.sec.textContent = pad(s);
  }

  function update() {
    const remaining = TARGET_MIDNIGHT - Date.now();
    // Hold 00·00·00·00 while the (demo) midnight sequence is playing
    if (document.body.classList.contains('midnight-magic')) { render(0, 0, 0, 0); return; }
    if (remaining <= 0) {
      render(0, 0, 0, 0);
      clearInterval(timer);
      if (!celebrated) {
        celebrated = true;
        localStorage.setItem(STORAGE_KEYS.celebrated, 'true');
        onMidnight({ demo: false });
      } else {
        document.body.classList.add('new-year-mode');
      }
      return;
    }
    const days = Math.floor(remaining / 86_400_000);
    const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
    const minutes = Math.floor((remaining % 3_600_000) / 60_000);
    const seconds = Math.floor((remaining % 60_000) / 1000);
    render(days, hours, minutes, seconds);
  }

  update();
  // Align ticks to the wall-clock second
  setTimeout(() => {
    update();
    timer = setInterval(update, 1000);
  }, 1000 - (Date.now() % 1000));
}

// ─── canvas-confetti (CDN, loaded lazily so the app still works offline) ────
let confettiFire = null;
async function getConfetti() {
  if (confettiFire) return confettiFire;
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/+esm');
    const create = mod.create || mod.default.create;
    const canvas = document.createElement('canvas');
    canvas.id = 'confetti-canvas';
    document.body.appendChild(canvas);
    confettiFire = create(canvas, { resize: true, useWorker: true });
  } catch (e) {
    console.warn('canvas-confetti unavailable — sparkles will be CSS-only.', e);
    confettiFire = () => {};
  }
  return confettiFire;
}

const GOLD = ['#FFD700', '#FFA500', '#FFFFFF', '#F4C430', '#FFF1A8'];

/** Fire golden sparkler streams from the ornaments' screen coordinates for 8 s. */
export async function fireMidnightSparklers(duration = 8000) {
  const confetti = await getConfetti();
  const end = Date.now() + duration;

  const origins = () => {
    const nodes = [...document.querySelectorAll('.tree-ornament')];
    const vw = window.innerWidth, vh = window.innerHeight;
    if (nodes.length) {
      return nodes.map((n) => {
        const r = n.getBoundingClientRect();
        return { x: (r.left + r.width / 2) / vw, y: (r.top + r.height / 2) / vh };
      });
    }
    const t = $('#tree-bounds').getBoundingClientRect();
    return Array.from({ length: 8 }, () => ({
      x: (t.left + t.width * (0.3 + Math.random() * 0.4)) / vw,
      y: (t.top + t.height * (0.2 + Math.random() * 0.7)) / vh
    }));
  };

  return new Promise((resolve) => {
    const interval = setInterval(() => {
      if (Date.now() > end) { clearInterval(interval); resolve(); return; }
      const pts = origins();
      // sparkler bursts from a few random ornaments each tick
      for (let k = 0; k < Math.min(3, pts.length); k++) {
        const o = pts[Math.floor(Math.random() * pts.length)];
        confetti({
          particleCount: 7, spread: 360, startVelocity: 9, gravity: 0.5, decay: 0.9,
          ticks: 70, scalar: 0.55, shapes: ['circle'], colors: GOLD, origin: o
        });
      }
      // side streams
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0.05, y: 0.75 }, colors: GOLD });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 0.95, y: 0.75 }, colors: GOLD });
    }, 150);
  });
}

let running = false;
/** Full Midnight Magic sequence. demo=true does not persist the celebrated flag. */
export async function runMidnightSequence({ demo = false } = {}) {
  if (running) return;
  running = true;
  const body = document.body;
  body.classList.add('midnight-magic');
  if (demo) {
    ['#cd-days', '#cd-hours', '#cd-min', '#cd-sec'].forEach((s) => { $(s).textContent = '00'; });
  }
  const sparks = fireMidnightSparklers(8000);
  setTimeout(() => {
    const m = openModal({
      label: 'Midnight Magic',
      className: 'celebration-card',
      overlayClass: 'overlay-clear celebration-layer',
      dismissible: true,
      html: `
        <div class="celebrate-emoji" aria-hidden="true">🎇</div>
        <h2 class="hand">Happy New Year 2027!</h2>
        <p>The magic has happened. Your wish is sealed and will surely come true in the new year.</p>
        <div class="actions center"><button class="btn primary">✨ Thank you!</button></div>`
    });
    m.card.querySelector('.btn').addEventListener('click', () => m.close());
  }, 2600);

  await sparks;
  body.classList.remove('midnight-magic');
  running = false;
  if (!demo) {
    localStorage.setItem(STORAGE_KEYS.celebrated, 'true');
    body.classList.add('new-year-mode');
  }
}
