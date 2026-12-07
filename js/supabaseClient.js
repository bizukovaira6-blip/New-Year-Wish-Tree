// js/supabaseClient.js — database abstraction
//  • Supabase mode: reads the sanitized `public_ornaments` view, inserts into
//    `ornaments`, and fetches the author's secret wish through the
//    `get_my_secret_wish` SECURITY DEFINER RPC.
//  • No keys in config.js: same API backed by an empty, browser-only localStorage tree.
import {
  SUPABASE_URL, SUPABASE_ANON_KEY, STORAGE_KEYS, isSupabaseConfigured
} from './config.js';

export const MODE = isSupabaseConfigured() ? 'supabase' : 'local';
if (MODE === 'local') {
  console.warn('[Wish Tree] Supabase keys missing in js/config.js — using browser-only storage.');
}

let supabasePromise = null;
function getSupabase() {
  if (!supabasePromise) {
    supabasePromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
      .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false }
      }));
  }
  return supabasePromise;
}

// Columns exposed by the public view (secret_wish deliberately absent).
const PUBLIC_COLUMNS = [
  'id', 'created_at', 'user_id', 'author_name', 'shape', 'quiz_answers', 'quiz_palette',
  'drawing_data', 'public_greeting', 'new_year_tale', 'about_me', 'contact', 'pos_x', 'pos_y'
];

// ─── Local test-mode storage ────────────────────────────────────────────────
function readLocalDb() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.localDb)) || null; } catch { return null; }
}
function writeLocalDb(rows) {
  localStorage.setItem(STORAGE_KEYS.localDb, JSON.stringify(rows));
}
async function ensureLocalDb() {
  return readLocalDb() || [];
}
function toPublic(row) {
  const out = {};
  PUBLIC_COLUMNS.forEach((k) => { out[k] = row[k] ?? null; });
  if (row.owner_hash) out.owner_hash = row.owner_hash;
  return out;
}

// ─── Public API ─────────────────────────────────────────────────────────────

/** Fetch all public ornaments for the tree view (never includes secret_wish). */
export async function fetchTreeOrnaments() {
  if (MODE === 'local') {
    const rows = await ensureLocalDb();
    return rows.map(toPublic).sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from('public_ornaments')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Failed to load ornaments:', error);
    return [];
  }
}

/** Fetch only quiz answers (for statistics) — lighter than pulling drawings. */
export async function fetchQuizAnswers() {
  if (MODE === 'local') {
    const rows = await ensureLocalDb();
    return rows.map((r) => r.quiz_answers);
  }
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase.from('public_ornaments').select('quiz_answers');
    if (error) throw error;
    return (data || []).map((r) => r.quiz_answers);
  } catch (error) {
    console.error('Failed to load statistics:', error);
    return [];
  }
}

/** Fetch the current user's secret wish for a given ornament via the secure RPC. */
export async function fetchMySecretWish(userId, ornamentId) {
  if (MODE === 'local') {
    const rows = await ensureLocalDb();
    const row = rows.find((r) => r.user_id === userId && (!ornamentId || r.id === ornamentId));
    return row ? row.secret_wish : null;
  }
  try {
    const supabase = await getSupabase();
    const { data, error } = await supabase.rpc('get_my_secret_wish', { p_user_id: userId });
    if (error) throw error;
    if (!data || data.length === 0) return null;
    const match = ornamentId ? data.find((r) => r.ornament_id === ornamentId) : data[0];
    return match ? match.secret_wish : null;
  } catch (error) {
    console.error('Failed to load secret wish:', error);
    return null;
  }
}

/**
 * Submit a new ornament record. The id is generated client-side so we do NOT
 * need `.select()` after the insert — the base table has SELECT revoked for
 * anon clients, so `insert().select()` (RETURNING) would be rejected.
 */
let submitting = false;
export async function submitOrnament(payload) {
  if (submitting) throw new Error('Already hanging your ornament — one moment!');
  submitting = true;
  try {
    return await doSubmit(payload);
  } finally {
    submitting = false;
  }
}

async function doSubmit(payload) {
  if (MODE === 'local') {
    const rows = await ensureLocalDb();
    rows.push({ ...payload, created_at: new Date().toISOString() });
    try {
      writeLocalDb(rows);
    } catch (e) {
      rows.pop();
      throw new Error('Local storage is full — try "Reset local data" or connect Supabase.');
    }
    return [{ id: payload.id }];
  }
  const supabase = await getSupabase();
  const { error } = await supabase.from('ornaments').insert([payload]);
  // 23505 = unique_violation: this visitor's ornament already exists (double-submit
  // or retry after a lost response) — treat as success instead of hanging a second one.
  if (error && error.code !== '23505') throw error;
  return [{ id: payload.id }];
}

/** SHA-256 hex of the user id (matches the optional hardened view's owner_hash). */
export async function ownerHash(userId) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(userId));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return null; // crypto.subtle unavailable on insecure origins
  }
}
