// js/ui.js — small DOM helpers: safe templating, glass modals, toasts.

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Multi-line plain text → safe HTML with <br>. */
export function textToHTML(str) {
  return escapeHTML(str).replace(/\n/g, '<br>');
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/**
 * Open a modal. Returns { el, card, close, setContent }.
 * options: { html, className, overlayClass, dismissible, onClose, label }
 */
export function openModal({ html = '', className = '', overlayClass = '', dismissible = false, onClose, label = 'Dialog' } = {}) {
  const overlay = document.createElement('div');
  overlay.className = `modal-overlay ${overlayClass}`;
  overlay.innerHTML = `<div class="modal-card glass ${className}" role="dialog" aria-modal="true" aria-label="${escapeHTML(label)}"></div>`;
  const card = overlay.firstElementChild;
  card.innerHTML = html;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('open'));

  let closed = false;
  const close = (reason) => {
    if (closed) return Promise.resolve();
    closed = true;
    overlay.classList.remove('open');
    overlay.classList.add('closing');
    document.removeEventListener('keydown', onKey);
    return new Promise((res) => setTimeout(() => {
      overlay.remove();
      onClose?.(reason);
      res();
    }, 320));
  };
  const onKey = (e) => { if (e.key === 'Escape' && dismissible) close('escape'); };
  document.addEventListener('keydown', onKey);
  if (dismissible) {
    overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) close('backdrop'); });
  }

  const setContent = (newHtml) => {
    card.classList.remove('swap-in');
    card.innerHTML = newHtml;
    card.scrollTop = 0;
    void card.offsetWidth; // restart animation
    card.classList.add('swap-in');
  };

  return { el: overlay, card, close, setContent };
}

let toastTimer = null;
export function toast(message, ms = 3200) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast glass';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return '';
  }
}
