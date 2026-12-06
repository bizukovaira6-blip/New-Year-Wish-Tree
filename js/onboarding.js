// js/onboarding.js — Flow A: first-time onboarding & ornament creation (Scenes 2–7)
import { AppState, uuid } from './state.js';
import { QUIZ, TOTAL_PALETTES, paletteDetails } from './quizData.js';
import { LIMITS } from './config.js';
import { CanvasStudio } from './canvasStudio.js';
import { submitOrnament } from './supabaseClient.js';
import { zoomTo, resetZoom, setScene, wait } from './sceneManager.js';
import { loadOrnaments, startPlacement, endPlacement } from './treeView.js';
import { $, escapeHTML, openModal, toast } from './ui.js';

const STEPS = [
  'name', 'intro',
  ...QUIZ.map((_, i) => `quiz:${i}`),
  'shape', 'studio',
  'greeting', 'wish', 'tale', 'about', 'contact',
  'confirm', 'place'
];

const TEXT_STEPS = {
  greeting: {
    field: 'publicGreeting', limit: LIMITS.greeting, required: true,
    icon: '💌', title: 'Public Greeting',
    prompt: 'We all share this New Year Wish Tree. Write a greeting or warm wish for everyone else! It will be attached to your ornament and visible to all visitors. (We all need a little extra warmth in winter — say something nice!)',
    placeholder: 'Happy New Year, everyone! …',
    primary: 'Attach greeting to my ornament!'
  },
  wish: {
    field: 'secretWish', limit: LIMITS.wish, required: true,
    icon: '🔒', title: 'Your Secret Wish',
    prompt: "It's a New Year tradition to hope for a brighter year ahead and make a wish. Write your wish and tuck it inside your ornament — your personal symbol of the new year. At midnight on January 1st (00:00 PST), the magic happens: every ornament on the tree lights up with sparklers, sealing your wish for the year ahead. Even if you feel too old for Santa, let's play along with a little fairy tale. (Don't worry — your wish is hidden inside your ornament and only visible to you.)",
    placeholder: 'I wish…',
    primary: 'Quietly tuck my wish inside so no one notices',
    secret: true
  },
  tale: {
    field: 'newYearTale', limit: LIMITS.tale, required: false,
    icon: '📖', title: "What is your New Year's Tale?",
    prompt: "Your ornament is magical on its own, but it can also hold a tiny story — a whole miniature world living inside one bauble on the tree! Tell us about the world inside your ornament and what happens there. It can be magical or everyday life, romantic or about friendship, set in the real world, an enchanted forest, or another galaxy. Short or long — write something you'd enjoy reading yourself!",
    placeholder: 'Inside my ornament there is…',
    primary: 'Place this little world inside my ornament',
    skip: 'Not this time — maybe next year',
    rows: 8
  },
  about: {
    field: 'aboutMe', limit: LIMITS.about, required: false,
    icon: '🙂', title: 'Tell a Bit About Yourself',
    prompt: "Sometimes we meet wonderful people in the most surprising places. Share a little about yourself! If you're not sure what to write, try answering any of these: What languages do you speak? What are your hobbies? What do you love most about the holidays? What are your plans for the new year?",
    placeholder: 'I speak… I love…',
    primary: 'Attach to my ornament',
    skip: 'Maybe next time, sorry'
  },
  contact: {
    field: 'contact', limit: LIMITS.contact, required: false,
    icon: '🤝', title: 'Contact Channel',
    prompt: "If you'd like to connect, leave a social handle, Discord/game tag, or contact info. Sometimes great friendships start in unexpected ways — give it a shot!",
    placeholder: '@yourhandle',
    primary: 'Attach to my ornament',
    skip: "Not this time, I'm good on my own",
    rows: 2
  }
};

let modal = null;
let studio = null;
let finished = null; // resolver for the whole flow
let saveTimer = null;

const exitLink = `<button class="link-btn save-exit" data-action="save-exit" title="Your progress is saved automatically">Save &amp; continue later</button>`;

/** Entry point — resolves when the ornament has been hung (or false if the user left). */
export function runOnboarding() {
  return new Promise((resolve) => {
    finished = resolve;
    setScene('onboarding');
    zoomTo($('#tree-bounds'), { fill: 1.05, maxScale: 1.75 });
    let step = AppState.draft.currentStep;
    if (!STEPS.includes(step) || step === 'place') step = step === 'place' ? 'confirm' : 'name';
    modal = openModal({ label: 'Create your wish ornament', overlayClass: 'overlay-clear', className: 'flow-card' });
    modal.card.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="save-exit"]')) leave();
    });
    go(step);
  });
}

function leave() {
  modal?.close();
  modal = null;
  studio = null;
  resetZoom();
  setScene('room');
  toast('Your progress is saved — click the tree any time to continue. 🎄');
  finished?.(false);
}

function go(step) {
  AppState.updateDraft({ currentStep: step });
  modal.card.classList.toggle('wide', step === 'studio');
  if (step === 'place') return placeStep();
  if (step.startsWith('quiz:')) return quizStep(Number(step.split(':')[1]));
  if (TEXT_STEPS[step]) return textStep(step);
  ({ name: nameStep, intro: introStep, shape: shapeStep, studio: studioStep, confirm: confirmStep })[step]();
}

const next = (step) => go(STEPS[STEPS.indexOf(step) + 1]);
const prev = (step) => go(STEPS[STEPS.indexOf(step) - 1]);

// ─── Scene 2: identity ─────────────────────────────────────────────────────
function nameStep() {
  modal.setContent(`
    ${exitLink}
    <h2 class="hand">What is your name?</h2>
    <label class="field">
      <input id="name-input" type="text" maxlength="${LIMITS.name}" autocomplete="nickname" placeholder="Your name or nickname" value="${escapeHTML(AppState.draft.authorName)}">
      <span class="counter" id="name-count"></span>
    </label>
    <div class="actions"><span></span><button class="btn primary" id="name-next" disabled>Next</button></div>`);
  const input = $('#name-input', modal.card);
  const btn = $('#name-next', modal.card);
  const sync = () => {
    const v = input.value.trim();
    btn.disabled = v.length < 1 || v.length > LIMITS.name;
    $('#name-count', modal.card).textContent = `${input.value.length}/${LIMITS.name}`;
    AppState.updateDraft({ authorName: input.value });
  };
  input.addEventListener('input', sync);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !btn.disabled) btn.click(); });
  btn.addEventListener('click', () => { AppState.updateDraft({ authorName: input.value.trim() }); next('name'); });
  sync();
  setTimeout(() => input.focus({ preventScroll: true }), 350);
}

function introStep() {
  modal.setContent(`
    ${exitLink}
    <h2 class="hand">Nice to meet you, ${escapeHTML(AppState.draft.authorName)}!</h2>
    <p>Let's get creative and add your own ornament to the Wish Tree. To make it truly yours, take a quick 10-question vibe quiz — it will unlock one of <strong>${TOTAL_PALETTES.toLocaleString('en-US')}</strong> unique 10-color palettes for you to paint with!</p>
    <div class="actions"><button class="btn ghost" data-nav="back">Back</button><button class="btn primary" data-nav="next">Let's Begin</button></div>`);
  bindNav('intro');
}

function bindNav(step) {
  modal.card.querySelector('[data-nav="back"]')?.addEventListener('click', () => prev(step));
  modal.card.querySelector('[data-nav="next"]')?.addEventListener('click', () => next(step));
}

// ─── Scene 3: vibe quiz ─────────────────────────────────────────────────────
function paletteStrip() {
  const pal = AppState.draft.quizPalette;
  return `<div class="palette-strip" aria-label="Your palette so far">${QUIZ.map((_, i) =>
    `<span class="${pal[i] ? 'on' : ''}" style="${pal[i] ? `background:${pal[i]}` : ''}"></span>`).join('')}</div>`;
}

function quizStep(i) {
  const q = QUIZ[i];
  const selected = AppState.draft.quizAnswers[q.id];
  const stepKey = `quiz:${i}`;
  modal.setContent(`
    ${exitLink}
    <div class="progress"><div class="progress-label">Question ${i + 1} of ${QUIZ.length}</div>
      <div class="progress-track"><div class="progress-fill" style="width:${((i + (selected !== undefined ? 1 : 0)) / QUIZ.length) * 100}%"></div></div></div>
    <p class="eyebrow">${escapeHTML(q.concept)}</p>
    <h2 class="hand">${escapeHTML(q.title)}</h2>
    <div class="options" role="radiogroup">
      ${q.options.map((o, idx) => `
        <label class="option${selected === idx ? ' checked' : ''}">
          <input type="radio" name="${q.id}" value="${idx}" ${selected === idx ? 'checked' : ''}>
          <span class="radio-dot"></span><span class="option-text">${escapeHTML(o.label)}</span>
        </label>`).join('')}
    </div>
    <div class="unlock" id="unlock">${selected !== undefined ? unlockText(q.options[selected]) : '&nbsp;'}</div>
    ${paletteStrip()}
    <div class="actions"><button class="btn ghost" data-nav="back">Back</button><button class="btn primary" data-nav="next" ${selected === undefined ? 'disabled' : ''}>Next</button></div>`);

  modal.card.querySelectorAll('input[type="radio"]').forEach((input) => {
    input.addEventListener('change', () => {
      const idx = Number(input.value);
      const quizAnswers = { ...AppState.draft.quizAnswers, [q.id]: idx };
      const quizPalette = [...AppState.draft.quizPalette];
      quizPalette[i] = q.options[idx].hex;
      AppState.updateDraft({ quizAnswers, quizPalette });
      modal.card.querySelectorAll('.option').forEach((l) => l.classList.toggle('checked', l.contains(input)));
      $('#unlock', modal.card).innerHTML = unlockText(q.options[idx]);
      const strip = modal.card.querySelector('.palette-strip span:nth-child(' + (i + 1) + ')');
      strip.classList.add('on', 'pop'); strip.style.background = q.options[idx].hex;
      modal.card.querySelector('.progress-fill').style.width = `${((i + 1) / QUIZ.length) * 100}%`;
      modal.card.querySelector('[data-nav="next"]').disabled = false;
    });
  });
  modal.card.querySelector('[data-nav="back"]').addEventListener('click', () => prev(stepKey));
  modal.card.querySelector('[data-nav="next"]').addEventListener('click', () => next(stepKey));
}

function unlockText(opt) {
  return `<span class="unlock-dot" style="background:${opt.hex}"></span> Unlocked <strong>${escapeHTML(opt.name)}</strong> <code>${opt.hex}</code>`;
}

// ─── Scene 4: shape ─────────────────────────────────────────────────────────
function shapeStep() {
  modal.setContent(`
    ${exitLink}
    <h2 class="hand">We are all set! Let's create your Wish Ornament!</h2>
    <p>Hope you use all 10 of your colors. First, what shape should it be?</p>
    ${paletteStrip()}
    <div class="choice-list">
      <button class="btn choice" data-shape="round"><span class="choice-ico">🔴</span>Round, like a classic ornament</button>
      <button class="btn choice" data-shape="custom"><span class="choice-ico">✏️</span>I want to draw my own custom shape</button>
      <button class="btn ghost" data-nav="back">Wait, I want to change one of my answers!</button>
    </div>`);
  modal.card.querySelector('[data-nav="back"]').addEventListener('click', () => go(`quiz:${QUIZ.length - 1}`));
  modal.card.querySelectorAll('[data-shape]').forEach((b) => b.addEventListener('click', () => {
    const shape = b.dataset.shape;
    if (shape !== AppState.draft.shape) AppState.updateDraft({ shape, drawingData: null, ornamentImage: null });
    next('shape');
  }));
}

// ─── Scene 5: drawing studio ───────────────────────────────────────────────
function studioStep() {
  const { shape, quizAnswers } = AppState.draft;
  const swatches = paletteDetails(quizAnswers);
  modal.setContent(`
    ${exitLink}
    <h2 class="hand studio-title">Ornament Drawing Studio</h2>
    <div class="studio">
      <div class="canvas-wrap ${shape}">
        ${shape === 'round' ? '<img class="cap" src="assets/ornament-cap.svg" alt="" draggable="false">' : ''}
        <canvas id="studio-canvas" width="512" height="512" aria-label="Drawing canvas"></canvas>
      </div>
      <div class="tools">
        <div class="tool-group">
          <div class="tool-label">Your palette</div>
          <div class="swatches">
            ${swatches.map((s, i) => `<button class="swatch${i === 0 ? ' active' : ''}" style="--sw:${s.hex}" data-hex="${s.hex}" data-i="${i}"
              data-tip="Q${s.qNumber} · ${escapeHTML(s.name)}" aria-label="${escapeHTML(s.name)}"></button>`).join('')}
          </div>
          <div class="swatch-chip" id="swatch-chip" aria-live="polite"></div>
        </div>
        <div class="tool-group">
          <div class="tool-label">Brush size</div>
          <div class="seg" id="sizes">
            ${[4, 12, 28].map((s) => `<button class="seg-btn${s === 12 ? ' active' : ''}" data-size="${s}" aria-label="${s}px brush"><span class="dot" style="width:${Math.max(4, s / 1.4)}px;height:${Math.max(4, s / 1.4)}px"></span>${s}px</button>`).join('')}
          </div>
        </div>
        <div class="tool-group">
          <div class="tool-label">Tool</div>
          <div class="seg" id="tools">
            <button class="seg-btn active" data-tool="brush">🖌️ Brush</button>
            <button class="seg-btn" data-tool="bucket">🪣 Bucket</button>
            <button class="seg-btn" data-tool="eraser">🩹 Eraser</button>
          </div>
        </div>
        <div class="tool-group">
          <div class="util-row">
            <button class="btn small" id="fill-all">🎨 Fill ${shape === 'round' ? 'Circle' : 'Canvas'}</button>
            <button class="btn small" id="undo">↶ Undo</button>
            <button class="btn small danger" id="clear">🗑 Clear</button>
          </div>
        </div>
      </div>
    </div>
    <div class="actions"><button class="btn ghost" data-nav="back">Back</button><button class="btn primary" id="done">I am done!</button></div>`);

  const canvas = $('#studio-canvas', modal.card);
  const chip = $('#swatch-chip', modal.card);
  const undoBtn = $('#undo', modal.card);
  studio = new CanvasStudio(canvas, {
    shape,
    color: swatches[0]?.hex,
    onChange: () => {
      undoBtn.disabled = !studio?.canUndo();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => studio && AppState.updateDraft({ drawingData: studio.snapshot() }), 500);
    }
  });
  undoBtn.disabled = true;
  if (AppState.draft.drawingData) studio.loadFromDataURL(AppState.draft.drawingData);

  const showChip = (i) => {
    const s = swatches[i];
    chip.innerHTML = `<span class="unlock-dot" style="background:${s.hex}"></span><strong>${escapeHTML(s.name)}</strong> — unlocked by Q${s.qNumber} “${escapeHTML(s.question)}”: <em>${escapeHTML(s.label)}</em>`;
  };
  showChip(0);
  modal.card.querySelectorAll('.swatch').forEach((b) => {
    b.addEventListener('click', () => {
      modal.card.querySelectorAll('.swatch').forEach((x) => x.classList.toggle('active', x === b));
      studio.activeColor = b.dataset.hex;
      if (studio.tool === 'eraser') setTool('brush');
      showChip(Number(b.dataset.i));
    });
    b.addEventListener('mouseenter', () => showChip(Number(b.dataset.i)));
    b.addEventListener('mouseleave', () => showChip(Number(modal.card.querySelector('.swatch.active').dataset.i)));
  });
  modal.card.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => {
    modal.card.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('active', x === b));
    studio.brushSize = Number(b.dataset.size);
  }));
  const setTool = (tool) => {
    studio.tool = tool;
    modal.card.querySelectorAll('[data-tool]').forEach((x) => x.classList.toggle('active', x.dataset.tool === tool));
    canvas.dataset.tool = tool;
  };
  modal.card.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
  $('#fill-all', modal.card).addEventListener('click', () => studio.fillBackground(studio.activeColor));
  undoBtn.addEventListener('click', () => studio.undo());
  $('#clear', modal.card).addEventListener('click', () => {
    if (confirm('Clear the whole surface? (You can still undo.)')) studio.clear();
  });
  modal.card.querySelector('[data-nav="back"]').addEventListener('click', () => {
    AppState.updateDraft({ drawingData: studio.snapshot() });
    studio = null;
    prev('studio');
  });
  $('#done', modal.card).addEventListener('click', () => {
    if (studio.isEmpty()) {
      alert('Your ornament is still empty! Add some color before continuing. 🎨');
      return;
    }
    clearTimeout(saveTimer);
    AppState.updateDraft({ drawingData: studio.snapshot(), ornamentImage: studio.exportDataURL() });
    studio = null;
    next('studio');
  });
}

// ─── Scene 6: stories ───────────────────────────────────────────────────────
function textStep(key) {
  const cfg = TEXT_STEPS[key];
  const value = AppState.draft[cfg.field] || '';
  modal.setContent(`
    ${exitLink}
    <div class="text-step ${cfg.secret ? 'secret' : ''}">
      <h2 class="hand"><span aria-hidden="true">${cfg.icon}</span> ${escapeHTML(cfg.title)}</h2>
      <p class="prompt">${escapeHTML(cfg.prompt)}</p>
      <label class="field">
        <textarea id="ta" rows="${cfg.rows || 4}" maxlength="${cfg.limit}" placeholder="${escapeHTML(cfg.placeholder)}">${escapeHTML(value)}</textarea>
        <span class="counter" id="ta-count"></span>
      </label>
      <p class="hint">${cfg.required ? `Required · 1–${cfg.limit} characters` : `Optional · up to ${cfg.limit.toLocaleString('en-US')} characters`}</p>
    </div>
    <div class="actions wrap">
      <button class="btn ghost" data-nav="back">Back</button>
      <div class="actions-right">
        ${cfg.skip ? `<button class="btn ghost" id="skip">${escapeHTML(cfg.skip)}</button>` : ''}
        <button class="btn primary" id="attach" disabled>${escapeHTML(cfg.primary)}</button>
      </div>
    </div>`);
  const ta = $('#ta', modal.card);
  const count = $('#ta-count', modal.card);
  const attach = $('#attach', modal.card);
  const sync = () => {
    const len = ta.value.trim().length;
    count.textContent = `${ta.value.length}/${cfg.limit}`;
    count.classList.toggle('warn', ta.value.length > cfg.limit * 0.9);
    attach.disabled = len < 1 || ta.value.length > cfg.limit;
    AppState.updateDraft({ [cfg.field]: ta.value });
  };
  ta.addEventListener('input', sync);
  sync();
  setTimeout(() => ta.focus({ preventScroll: true }), 350);
  attach.addEventListener('click', () => {
    AppState.updateDraft({ [cfg.field]: ta.value.trim() });
    next(key);
  });
  $('#skip', modal.card)?.addEventListener('click', () => {
    AppState.updateDraft({ [cfg.field]: '' });
    next(key);
  });
  modal.card.querySelector('[data-nav="back"]').addEventListener('click', () => prev(key));
}

// ─── Confirmation ───────────────────────────────────────────────────────────
function confirmStep() {
  const d = AppState.draft;
  if (!d.ornamentImage) return go('studio'); // e.g. draft restored without the final bitmap
  modal.setContent(`
    ${exitLink}
    <div class="confirm">
      <img class="confirm-ornament" src="${escapeHTML(d.ornamentImage)}" alt="Your ornament">
      <h2 class="hand">Awesome! Your New Year Wish Ornament is ready to hang on the tree.</h2>
      <p>Let's pick the perfect branch for it.</p>
    </div>
    <div class="actions"><button class="btn ghost" data-nav="back">Back</button><button class="btn primary" data-nav="next">Yay! Let's hang it on the tree!</button></div>`);
  bindNav('confirm');
}

// ─── Scene 7: branch pinning & reveal ──────────────────────────────────────
let fadeTimer = null;
function fadeModal(on) {
  clearTimeout(fadeTimer);
  modal.el.classList.toggle('faded', on);
  if (on) fadeTimer = setTimeout(() => { if (modal) modal.el.style.visibility = 'hidden'; }, 340);
  else modal.el.style.visibility = '';
}

async function placeStep() {
  const d = AppState.draft;
  fadeModal(true);
  setScene('placing');
  const reserve = window.innerWidth < 700 ? 150 : 110;
  zoomTo($('#tree-bounds'), { fill: 0.9, maxScale: 2.2, reserveBottom: reserve });

  const pos = await startPlacement({
    previewSrc: d.ornamentImage,
    onBack: () => {
      fadeModal(false);
      setScene('onboarding');
      zoomTo($('#tree-bounds'), { fill: 1.05, maxScale: 1.75 });
      go('confirm');
    }
  });
  if (!pos) return;

  const payload = {
    id: uuid(),
    user_id: AppState.userId,
    author_name: d.authorName.trim().slice(0, LIMITS.name),
    shape: d.shape,
    quiz_answers: d.quizAnswers,
    quiz_palette: d.quizPalette,
    drawing_data: d.ornamentImage,
    public_greeting: d.publicGreeting.trim(),
    secret_wish: d.secretWish.trim(),
    new_year_tale: d.newYearTale?.trim() || null,
    about_me: d.aboutMe?.trim() || null,
    contact: d.contact?.trim() || null,
    pos_x: pos.posX,
    pos_y: pos.posY
  };

  $('#placement-text').textContent = 'Hanging your ornament… ✨';
  const yesBtn = $('#placement-yes'), backBtn = $('#placement-back');
  yesBtn.disabled = true; backBtn.disabled = true;
  try {
    await submitOrnament(payload);
  } catch (err) {
    backBtn.disabled = false;
    console.error(err);
    toast(`Couldn't hang the ornament: ${err.message || 'network error'}. Please try again.`, 5000);
    return placeStep();
  }

  AppState.markCompleted();
  endPlacement();
  modal.close();
  modal = null;
  await reveal(payload.id);
  finished?.(true);
}

async function reveal(newId) {
  setScene('reveal');
  resetZoom();
  await loadOrnaments({ highlightId: newId });
  await wait(1300);
  await prompt('Wow — now you can see the magic of the Wish Tree. Every ornament glows softly, but yours recognizes you and shines gold!');
  await prompt('Click any ornament to see it up close, meet its creator, and read the tales hidden inside.');
  document.querySelectorAll('.tree-ornament.just-hung').forEach((n) => n.classList.remove('just-hung'));
}

function prompt(text) {
  return new Promise((resolve) => {
    const m = openModal({
      label: 'Tip',
      overlayClass: 'overlay-clear bottom',
      className: 'tip-card',
      html: `<p>${escapeHTML(text)}</p><div class="actions center"><button class="btn primary">Next</button></div>`
    });
    m.card.querySelector('.btn').addEventListener('click', () => m.close().then(resolve));
  });
}
