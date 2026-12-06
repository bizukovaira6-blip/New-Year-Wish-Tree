// js/statsView.js — community quiz aggregation & animated parchment bar charts
import { QUIZ } from './quizData.js';
import { fetchQuizAnswers } from './supabaseClient.js';
import { openModal, escapeHTML } from './ui.js';

export function aggregate(answerSets) {
  return QUIZ.map((q) => {
    const counts = new Array(q.options.length).fill(0);
    let total = 0;
    answerSets.forEach((a) => {
      const idx = a?.[q.id];
      if (Number.isInteger(idx) && idx >= 0 && idx < counts.length) { counts[idx]++; total++; }
    });
    return {
      q,
      total,
      rows: q.options.map((opt, i) => ({
        ...opt,
        count: counts[i],
        pct: total ? (counts[i] / total) * 100 : 0
      }))
    };
  });
}

function textColorFor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum > 150 ? '#2B2118' : '#ffffff';
}

/** Open the statistics modal. Resolves when it is closed. */
export function openStats() {
  return new Promise(async (resolve) => {
    const modal = openModal({
      label: 'Community Statistics',
      className: 'stats-card parchment',
      overlayClass: 'overlay-dim',
      dismissible: true,
      onClose: resolve,
      html: `
        <button class="close-x sticky" aria-label="Close">×</button>
        <h2 class="hand">Community Statistics</h2>
        <p class="muted" id="stats-summary">Counting the ornaments…</p>
        <div id="stats-body" class="stats-body"></div>
        <div class="actions center"><button class="btn primary" id="stats-back">Go back to the main room</button></div>`
    });
    modal.card.querySelector('.close-x').addEventListener('click', () => modal.close());
    modal.card.querySelector('#stats-back').addEventListener('click', () => modal.close());

    const answers = await fetchQuizAnswers();
    const stats = aggregate(answers);
    modal.card.querySelector('#stats-summary').textContent = answers.length
      ? `${answers.length} ornament${answers.length === 1 ? '' : 's'} on the tree · here's how the community voted`
      : 'No ornaments yet — be the first to hang one!';

    modal.card.querySelector('#stats-body').innerHTML = stats.map(({ q, total, rows }, qi) => {
      const max = Math.max(...rows.map((r) => r.count));
      return `
        <section class="stat-q">
          <h3><span class="qnum">Q${qi + 1}</span> ${escapeHTML(q.title)} <small>${total} answer${total === 1 ? '' : 's'}</small></h3>
          ${rows.map((r) => `
            <div class="stat-row${r.count && r.count === max ? ' top' : ''}">
              <div class="stat-label">${escapeHTML(r.label)}</div>
              <div class="stat-bar"><div class="stat-fill" data-pct="${r.pct.toFixed(1)}" style="background:${r.hex};--fg:${textColorFor(r.hex)}"></div></div>
              <div class="stat-num">${r.pct.toFixed(0)}% <span class="muted">(${r.count})</span></div>
            </div>`).join('')}
        </section>`;
    }).join('');

    // Animate 0% → value
    requestAnimationFrame(() => requestAnimationFrame(() => {
      modal.card.querySelectorAll('.stat-fill').forEach((el, i) => {
        el.style.transitionDelay = `${Math.min(i * 25, 900)}ms`;
        el.style.width = `${el.dataset.pct}%`;
      });
    }));
  });
}
