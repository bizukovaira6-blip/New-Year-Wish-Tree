// js/treeView.js — coordinate resolution, ornament rendering, glow, detail modal, placement
import { fetchTreeOrnaments, fetchMySecretWish, ownerHash } from './supabaseClient.js';
import { AppState } from './state.js';
import { Scene } from './sceneManager.js';
import { $, escapeHTML, textToHTML, openModal, formatDate } from './ui.js';

let ornaments = [];
let myHash = null;
let detailOpenHandler = null;

/** Relative coordinate calculation inside .tree-bounds (clamped 0–100 %). */
export function handleTreeSurfaceClick(event, treeBoundsElement) {
  const rect = treeBoundsElement.getBoundingClientRect();
  const clientX = event.clientX ?? event.touches?.[0]?.clientX;
  const clientY = event.clientY ?? event.touches?.[0]?.clientY;
  const rawX = clientX - rect.left;
  const rawY = clientY - rect.top;
  const posX = Math.min(Math.max((rawX / rect.width) * 100, 0), 100);
  const posY = Math.min(Math.max((rawY / rect.height) * 100, 0), 100);
  return { posX: parseFloat(posX.toFixed(2)), posY: parseFloat(posY.toFixed(2)) };
}

/** Is a (posX, posY) point on the tree's branches (polygon from config)? */
export function isOnTree(posX, posY) {
  const poly = Scene.config.treePolygon;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > posY) !== (yj > posY) && posX < ((xj - xi) * (posY - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function isMine(row) {
  return row.user_id === AppState.userId || (!!myHash && row.owner_hash === myHash);
}

export function getOrnaments() { return ornaments; }

/** Fetch public ornaments and (re)render them on the tree. */
export async function loadOrnaments({ highlightId } = {}) {
  if (!myHash) myHash = await ownerHash(AppState.userId);
  ornaments = await fetchTreeOrnaments();
  renderOrnaments({ highlightId });
  return ornaments;
}

export function renderOrnaments({ highlightId } = {}) {
  const layer = $('#ornament-layer');
  layer.innerHTML = '';
  $('#tree-empty').hidden = ornaments.length > 0;
  ornaments.forEach((o, i) => {
    const btn = document.createElement('button');
    const mine = isMine(o);
    btn.type = 'button';
    btn.className = `tree-ornament ${mine ? 'self' : 'peer'}${o.id === highlightId ? ' just-hung' : ''}`;
    btn.style.left = `${o.pos_x}%`;
    btn.style.top = `${o.pos_y}%`;
    btn.style.setProperty('--sway-delay', `${(i * 0.53) % 4}s`);
    btn.setAttribute('aria-label', `Ornament by ${o.author_name}${mine ? ' (yours)' : ''}`);
    btn.innerHTML = `<img src="${escapeHTML(o.drawing_data)}" alt="" draggable="false">`;
    btn.addEventListener('click', (e) => {
      if (document.body.dataset.scene !== 'tree') return; // let the click reach the tree hotspot
      e.stopPropagation();
      openOrnamentDetail(o);
    });
    layer.appendChild(btn);
  });
}

export function onDetailOpen(fn) { detailOpenHandler = fn; }

// ─── Scene 4: Ornament detail modal ─────────────────────────────────────────
export async function openOrnamentDetail(o) {
  detailOpenHandler?.(o);
  const mine = isMine(o);
  const optional = [
    o.new_year_tale && `<section class="detail-block"><h4>✨ New Year's Tale</h4><p>${textToHTML(o.new_year_tale)}</p></section>`,
    o.about_me && `<section class="detail-block"><h4>🙂 About ${escapeHTML(o.author_name)}</h4><p>${textToHTML(o.about_me)}</p></section>`,
    o.contact && `<section class="detail-block"><h4>💌 Say hi</h4><p class="contact">${escapeHTML(o.contact)}</p></section>`
  ].filter(Boolean).join('');

  const modal = openModal({
    label: `Ornament by ${o.author_name}`,
    className: 'detail-card',
    dismissible: true,
    html: `
      <button class="close-x" aria-label="Close">×</button>
      <div class="detail-layout">
        <div class="detail-visual ${mine ? 'self' : 'peer'}">
          <img src="${escapeHTML(o.drawing_data)}" alt="Ornament painted by ${escapeHTML(o.author_name)}">
          <div class="detail-swatches">${(o.quiz_palette || []).map((c) => `<span style="background:${escapeHTML(c)}"></span>`).join('')}</div>
        </div>
        <div class="detail-text">
          <p class="eyebrow">${mine ? 'Your ornament ✨' : 'A wish ornament by'}</p>
          <h3>${escapeHTML(o.author_name)}</h3>
          <p class="muted small">Hung on ${escapeHTML(formatDate(o.created_at))}</p>
          <blockquote class="greeting">${textToHTML(o.public_greeting)}</blockquote>
          <div id="secret-slot"></div>
          ${optional}
        </div>
      </div>`
  });
  modal.card.querySelector('.close-x').addEventListener('click', () => modal.close());

  // Secret wish — only for the author; otherwise nothing is added to the DOM.
  if (mine) {
    const slot = modal.card.querySelector('#secret-slot');
    slot.innerHTML = '<div class="secret-wish loading">Unwrapping your secret wish…</div>';
    const wish = await fetchMySecretWish(AppState.userId, o.id);
    if (wish) {
      slot.innerHTML = `<div class="secret-wish"><h4>🔒 Your Secret Wish (Only visible to you)</h4><p>${textToHTML(wish)}</p></div>`;
    } else {
      slot.remove();
    }
  }
  return modal;
}

// ─── Scene 7: Branch pinning ────────────────────────────────────────────────
export function endPlacement() {
  $('#placement-bar').hidden = true;
  $('#placement-pin').hidden = true;
}

/**
 * Enter placement mode. Resolves with {posX, posY} when the user confirms,
 * or null if they go back.
 */
export function startPlacement({ previewSrc, onBack }) {
  const bounds = $('#tree-bounds');
  const pin = $('#placement-pin');
  const bar = $('#placement-bar');
  const text = $('#placement-text');
  const yes = $('#placement-yes');
  const back = $('#placement-back');
  pin.innerHTML = `<img src="${escapeHTML(previewSrc)}" alt="">`;
  pin.hidden = true;
  yes.disabled = true;
  text.textContent = 'Tap a branch on the tree to choose a spot for your ornament.';
  bar.hidden = false;
  let chosen = null;

  return new Promise((resolve) => {
    const onClick = (e) => {
      const pos = handleTreeSurfaceClick(e, bounds);
      if (!isOnTree(pos.posX, pos.posY)) {
        text.textContent = 'Oops — that spot is off the branches. Try tapping on the tree itself!';
        return;
      }
      chosen = pos;
      pin.style.left = `${pos.posX}%`;
      pin.style.top = `${pos.posY}%`;
      pin.hidden = false;
      pin.classList.remove('drop'); void pin.offsetWidth; pin.classList.add('drop');
      yes.disabled = false;
      text.textContent = "Is this where you want to hang it? Click 'Yes' to confirm, or tap another spot on the tree.";
    };
    const cleanup = () => {
      bounds.removeEventListener('click', onClick);
      yes.removeEventListener('click', onYes);
      back.removeEventListener('click', onBackClick);
    };
    const onYes = () => {
      if (!chosen) return;
      cleanup();
      yes.disabled = true;
      resolve(chosen);
    };
    const onBackClick = () => {
      cleanup();
      bar.hidden = true;
      pin.hidden = true;
      onBack?.();
      resolve(null);
    };
    bounds.addEventListener('click', onClick);
    yes.addEventListener('click', onYes);
    back.addEventListener('click', onBackClick);
  });
}
