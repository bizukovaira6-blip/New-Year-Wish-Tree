// js/main.js — entry point: state hydration, view dispatch, event binding
import { AppState } from './state.js';
import { TARGET_MIDNIGHT, STORAGE_KEYS } from './config.js';
import { initStage, zoomTo, resetZoom, setScene, Scene, wait } from './sceneManager.js';
import { loadOrnaments } from './treeView.js';
import { openStats } from './statsView.js';
import { initCountdown, runMidnightSequence } from './midnight.js';
import { runOnboarding } from './onboarding.js';
import { $, openModal, toast, escapeHTML } from './ui.js';

AppState.init();
initStage();

// ─── Shared hotspots ────────────────────────────────────────────────────────
const treeBounds = $('#tree-bounds');
const clock = $('#clock');
const statsHotspot = $('#stats-hotspot');
const mobileStatsBtn = $('#mobile-stats-btn');

function applyUnlockState() {
  document.body.classList.toggle('unlocked', AppState.isCompleted);
  document.body.classList.toggle('locked', !AppState.isCompleted);
  statsHotspot.tabIndex = AppState.isCompleted ? 0 : -1;
  clock.tabIndex = AppState.isCompleted ? 0 : -1;
}

// ─── Flow C: countdown + midnight ───────────────────────────────────────────
initCountdown(
  { days: $('#cd-days'), hours: $('#cd-hours'), min: $('#cd-min'), sec: $('#cd-sec') },
  () => runMidnightSequence({ demo: false })
);
if (localStorage.getItem(STORAGE_KEYS.celebrated) === 'true' && Date.now() >= TARGET_MIDNIGHT) {
  document.body.classList.add('new-year-mode');
}

// Hidden demo trigger #1: triple-click the countdown digits
clock.addEventListener('click', (e) => {
  if (e.detail === 3) {
    runMidnightSequence({ demo: true });
    return;
  }
  if (e.detail === 1 && AppState.isCompleted && document.body.dataset.scene === 'room') {
    const target = new Date(TARGET_MIDNIGHT);
    toast(`The magic happens at midnight PST — ${target.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} your time. ✨`);
  }
});
// Hidden demo trigger #2: tiny sparkle in the footer
$('#demo-sparkle').addEventListener('click', () => runMidnightSequence({ demo: true }));

// ─── Scene routing ──────────────────────────────────────────────────────────
function goRoom() {
  setScene('room');
  resetZoom();
}

/** Flow B · Scene 3 — interactive tree view */
async function openTreeView() {
  setScene('tree');
  const reserve = window.innerWidth < 700 ? 110 : 90;
  zoomTo(treeBounds, { fill: 0.92, maxScale: 2.2, reserveBottom: reserve });
  await loadOrnaments();
}

/** Flow B · Scene 2 — statistics */
async function openStatsView() {
  setScene('stats');
  if (Scene.layout === 'desktop') {
    zoomTo(statsHotspot, { fill: 0.9, maxScale: 1.8 });
    await wait(650);
  }
  await openStats();
  goRoom();
}

/** Flow A · Scene 1 — welcome modal on tree click */
function openWelcome() {
  const resuming = AppState.hasDraftProgress();
  const m = openModal({
    label: 'Welcome',
    className: 'welcome-card',
    dismissible: true,
    html: `
      <div class="welcome-emoji" aria-hidden="true">🎄</div>
      <h2 class="hand">${resuming ? `Welcome back${AppState.draft.authorName ? `, ${escapeHTML(AppState.draft.authorName)}` : ''}!` : 'Hi! It\'s wonderful to see you here.'}</h2>
      <p>${resuming
        ? 'Your ornament is waiting for you right where you left off.'
        : "Welcome to the New Year Wish Tree! Come on in, have a little fun, and let's play a holiday fairy tale. (Takes about 2–3 minutes — or longer if you get creative! Your progress saves automatically.)"}</p>
      <div class="actions stack">
        <button class="btn ghost" data-a="later">I don't have time right now, I'll come back later</button>
        <button class="btn primary" data-a="go">${resuming ? 'Continue where I left off' : 'Okay, that sounds interesting!'}</button>
      </div>`
  });
  m.card.querySelector('[data-a="later"]').addEventListener('click', () => m.close());
  m.card.querySelector('[data-a="go"]').addEventListener('click', async () => {
    await m.close();
    const done = await runOnboarding();
    applyUnlockState();
    if (done) goRoom();
  });
}

treeBounds.addEventListener('click', () => {
  const scene = document.body.dataset.scene;
  if (scene !== 'room') return; // placement & tree view handle their own clicks
  if (AppState.isCompleted) openTreeView();
  else openWelcome();
});
treeBounds.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && document.body.dataset.scene === 'room') {
    e.preventDefault();
    treeBounds.click();
  }
});

statsHotspot.addEventListener('click', () => {
  if (AppState.isCompleted && document.body.dataset.scene === 'room') openStatsView();
});
mobileStatsBtn.addEventListener('click', () => {
  if (AppState.isCompleted) openStatsView();
});
$('#tree-back').addEventListener('click', goRoom);

// Dev helper: open /?reset to clear this browser's own saved state
if (new URLSearchParams(location.search).has('reset')) {
  AppState.resetAll();
  history.replaceState(null, '', location.pathname);
  location.reload();
}

// ─── Boot ──────────────────────────────────────────────────────────────────
applyUnlockState();
goRoom();
loadOrnaments().then(() => document.body.classList.add('ready'));
