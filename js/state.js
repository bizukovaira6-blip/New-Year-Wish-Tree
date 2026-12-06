// js/state.js — central state manager & localStorage sync engine
import { STORAGE_KEYS } from './config.js';

const DRAFT_KEY = STORAGE_KEYS.draft;
const USER_KEY = STORAGE_KEYS.userId;
const COMPLETED_KEY = STORAGE_KEYS.completed;

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Fallback for older browsers / non-secure contexts
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = crypto.getRandomValues(new Uint8Array(1))[0] % 16;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
export { uuid };

function emptyDraft() {
  return {
    currentStep: 'name',
    authorName: '',
    quizAnswers: {},
    quizPalette: [],
    shape: 'round',
    drawingData: null,
    publicGreeting: '',
    secretWish: '',
    newYearTale: '',
    aboutMe: '',
    contact: ''
  };
}

export const AppState = {
  userId: null,
  isCompleted: false,
  draft: null,

  init() {
    this.userId = localStorage.getItem(USER_KEY);
    if (!this.userId) {
      this.userId = uuid();
      localStorage.setItem(USER_KEY, this.userId);
    }
    this.isCompleted = localStorage.getItem(COMPLETED_KEY) === 'true';
    this.loadDraft();
  },

  loadDraft() {
    let parsed = null;
    try { parsed = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch { /* corrupted draft */ }
    this.draft = parsed ? { ...emptyDraft(), ...parsed } : emptyDraft();
  },

  hasDraftProgress() {
    return !!localStorage.getItem(DRAFT_KEY) && this.draft.currentStep !== 'name';
  },

  updateDraft(updates) {
    this.draft = { ...this.draft, ...updates };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(this.draft));
    } catch (err) {
      // Quota exceeded (very large drawing) — keep in memory, drop the bitmap from storage.
      console.warn('Draft too large for localStorage, saving without drawing.', err);
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...this.draft, drawingData: null }));
    }
  },

  clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
    this.loadDraft();
  },

  markCompleted() {
    this.isCompleted = true;
    localStorage.setItem(COMPLETED_KEY, 'true');
    this.clearDraft();
  },

  /** Wipe every wish_tree_* key (used by the local test-mode reset button). */
  resetAll() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('wish_tree_'))
      .forEach((k) => localStorage.removeItem(k));
  }
};
