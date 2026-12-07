// js/config.js
// ─────────────────────────────────────────────────────────────────────────────
//  SUPABASE CONFIGURATION — paste your project values here
//  (Supabase Dashboard → Project Settings → API)
//
//  While these still contain the placeholders below, the app falls back to a
//  private, EMPTY localStorage tree (nothing is shared or pre-filled) and logs
//  a warning in the console. Fill them in before deploying.
// ─────────────────────────────────────────────────────────────────────────────
export const SUPABASE_URL = 'https://jnbvxadwdoveucdrvimx.supabase.co';          // e.g. 'https://abcdefgh.supabase.co'
export const SUPABASE_ANON_KEY = 'sb_publishable_fOxK9o9NyJvCIKnv1v_UBA_YyqIJCrQ'; // the public "anon" key (never the service_role key!)

export function isSupabaseConfigured() {
  return /^https:\/\/.+/.test(SUPABASE_URL) &&
    SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.startsWith('YOUR_');
}

// ─────────────────────────────────────────────────────────────────────────────
//  App constants
// ─────────────────────────────────────────────────────────────────────────────
// Midnight: January 1, 2027 00:00:00 PST (America/Los_Angeles, UTC-8)
export const TARGET_MIDNIGHT = new Date('2027-01-01T00:00:00-08:00').getTime();

export const STORAGE_KEYS = {
  draft: 'wish_tree_draft',
  userId: 'wish_tree_user_id',
  completed: 'wish_tree_completed',
  celebrated: 'wish_tree_celebrated',
  localDb: 'wish_tree_local_db'
};

export const LIMITS = {
  name: 40,
  greeting: 200,
  wish: 300,
  tale: 1500,
  about: 600,
  contact: 200
};

export const BULB_COLORS = ['#FF4D4D', '#FFD166', '#06D6A0', '#4CC9F0', '#C77DFF'];

// ─────────────────────────────────────────────────────────────────────────────
//  Artwork hotspot map — all coordinates are in SOURCE IMAGE PIXELS and are
//  converted to percentages at runtime, so they stay locked to the artwork at
//  every screen size. Adjust here if you ever swap the illustrations.
//    rect = [left, top, width, height]   point = [x, y]
// ─────────────────────────────────────────────────────────────────────────────
export const LAYOUTS = {
  desktop: {
    image: 'assets/Computer-Main-Screen-tree.jpg',
    width: 2752,
    height: 1536,
    // Max horizontal over-scan when covering the viewport (keeps the wall clock
    // and the statistics papers on screen on 4:3 / 16:10 displays).
    maxCover: 1.08,
    clockFrame: [138, 290, 670, 382],
    clockBoxes: [
      [205, 445, 100, 105],
      [345, 445, 100, 105],
      [497, 445, 100, 105],
      [630, 443, 103, 105]
    ],
    treeBounds: [860, 300, 980, 990],
    // Tree silhouette inside .tree-bounds, in % of the bounds (for valid placement)
    treePolygon: [[52.5, 0], [70, 30], [86, 62], [101, 92], [50, 97], [-1, 92], [16, 62], [33, 30]],
    statsNote: [1995, 289, 688, 757],
    bulbSize: 46,
    bulbs: [
      [60, 255], [172, 242], [280, 212], [383, 165], [460, 118], [530, 67],
      [607, 70], [700, 133], [808, 183], [916, 197], [1040, 173], [1150, 122], [1238, 57],
      [1477, 45], [1587, 135], [1680, 172], [1777, 190], [1886, 186], [2010, 143], [2116, 66],
      [2195, 83], [2268, 148], [2345, 197], [2445, 238], [2549, 256], [2650, 260], [2741, 238]
    ]
  },
  mobile: {
    image: 'assets/Phone-Main-Screen-tree.jpg',
    width: 1536,
    height: 2752,
    maxCover: 1.35,
    clockFrame: [410, 325, 720, 410],
    clockBoxes: [
      [480, 488, 110, 115],
      [635, 488, 110, 115],
      [797, 488, 108, 115],
      [947, 486, 105, 115]
    ],
    treeBounds: [200, 1000, 1140, 1120],
    treePolygon: [[50, 0], [67, 30], [83, 62], [99, 94], [50, 98], [1, 94], [17, 62], [33, 30]],
    statsNote: null, // papers are not in the portrait artwork → glass button instead
    bulbSize: 48,
    bulbs: [
      [63, 325], [180, 335], [317, 313], [444, 268], [570, 207], [658, 147], [740, 85],
      [832, 98], [940, 188], [1073, 260], [1198, 307], [1340, 333], [1472, 335]
    ]
  }
};
