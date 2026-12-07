# **Community Wish Tree — Detailed Website Plan & Code Architecture**

Full-stack production specification, user interaction states, data architecture, security boundaries, and code implementation blueprints for the Community Wish Tree application.

# **1\. Project Overview**

## **Concept & Mission**

The Community Wish Tree is an interactive web experience engineered for holiday gatherings and New Year's celebrations. Built for cross-device access via QR codes on physical invites and desktop web browsers, it allows visitors to step into a digital holiday parlor, complete a reflective vibe quiz, generate a custom generative color palette, paint a digital ornament, and suspend it onto a shared, persistent virtual tree.

## **Core Experience Pipeline**

* **Onboarding & Vibe Quiz:** First-time visitors arrive in a warmly lit, illustrated holiday room. Clicking the tree transitions into a focused modal flow featuring a 10-question quiz. Answering these unlocks a 10-color generative palette selected from 3,240,000 distinct permutations.  
* **Canvas Drawing Studio:** Users choose between a classic spherical bauble or a freeform contour, drawing directly on a 512x512 canvas supporting mouse and touch pointer events.  
* **Metadata & Story Attachment:** Every ornament carries a mandatory public greeting, a cryptographically isolated secret wish, and optional narrative additions (a creative short story, personal biography, and contact handle).  
* **Branch Positioning & Persistent Shimmer:** Users pin their creation directly onto branch coordinates. On the shared tree, peer ornaments display a soft silver halo, whereas the creator's ornament shimmers in gold.  
* **Community Stats & Midnight Culmination:** Pinned notes on the parlor wall aggregate live community quiz analytics. At midnight on January 1, 2027 (PST), synchronized client timers trigger an automated sparkler sequence, revealing celebratory holiday effects.

## **Visual Architecture & Responsive Strategies**

Rather than procedural SVG rendering, the site utilizes illustrated visual assets configured for two distinct screen orientations:

* **Desktop Landscape Layout:** An ultra-wide 16:9 composition showing the holiday room, full tree profile, wall-mounted countdown clock, and community statistics clipboard.  
* **Mobile Portrait Layout:** A dedicated 9:16 vertical composition preserving tree scale and repositioning interactive wall targets to avoid vertical edge clipping on narrow viewports.

# **2\. Quiz Questions & 10-Color Palette Generator**

Each question maps discrete answers to distinct hexadecimal values. Selecting one option per question yields a personalized 10-color palette. The permutation count evaluates to:

`4 × 5 × 5 × 9 × 3 × 4 × 5 × 4 × 5 × 3 = 3,240,000 unique palettes`In the Drawing Studio, each swatch provides interactive tooltips indicating the quiz response that unlocked the pigment.

| Step | Question & Concept | Response Options | Hex Color & Token Name |
| :---- | :---- | :---- | :---- |
| Q1 | **Ideal December weather***Atmospheric tone* | • Crisp frost and deep snow• Rain outside, cozy blanket, fairy lights• Palm trees, sunshine, 70°F in shorts• Never leave room anyway | `#89CFF0` (Glacier Blue)`#2E6F40` (Evergreen Pine)`#FF7F50` (SoCal Sunset Coral)`#7B2CBF` (Midnight Monitor) |
| Q2 | **Official winter drink***Comfort beverage* | • Champagne or sparkling cider• Hot chocolate with way too many marshmallows• Ice-cold Coca-Cola• Mulled wine or spiced chai• Coffee — it is always coffee | `#F7E7CE` (Champagne Pearl)`#7B3F00` (Rich Cocoa)`#E61919` (Classic Cola Red)`#9B111E` (Spiced Ruby)`#3C280D` (Dark Espresso) |
| Q3 | **Holiday table main event***Culinary anchor* | • Tangerines and citrus• Gingerbread cookies and sweets• Classic holiday comfort food & hearty salads• Trying something completely new this year• Honestly, the drinks are the main thing | `#FF8C00` (Zesty Tangerine)`#F4A4A4` (Sugar Frosting Pink)`#6B8E23` (Savory Olive)`#20B2AA` (Wildcard Teal)`#DAA520` (Golden Amber) |
| Q4 | **Vibe of 2026***Year-in-review emotional tone* | • Honestly, one of my best years yet• Disaster. Total disaster. Surviving was enough• A fast-paced marathon of non-stop events• Fuzzy and blurry haze• A wild rollercoaster• Pure survival mode: caffeine and hope• Low-power mode: conserving battery for 2027• Character development I didn't ask for• Just winging it and hoping for the best | `#F4C430` (Victory Sun Gold)`#B81D13` (Chaos Crimson)`#00CED1` (Whirlwind Turquoise)`#C8C8D8` (Blurry Mist)`#FF6347` (Thrill Vermilion)`#8B4513` (Grind Espresso Brown)`#5F9EA0` (Standby Slate Blue)`#CD5C5C` (Growth Terracotta)`#FFA500` (Wildcard Orange) |
| Q5 | **Greatest achievement***Year-end pride* | • I survived.• Yeeey\!\!\! I survived\!\!\!• Guys, are you okay? I am doing better than that... | `#5C768D` (Deadpan Steel Blue)`#FFBE0B` (Hype Confetti Yellow)`#00A86B` (Trophy Jade) |
| Q6 | **Handling gift shopping***Organizational habit* | • List ready since October, wrapped with ribbons• Sprinting through the store at 6:00 PM eve• Sending cash or gift cards• I am the gift | `#B22222` (Ribbon Crimson)`#FF4500` (Last-Minute Flame)`#2E8B57` (Cash Emerald)`#FFD700` (Pure Trophy Gold) |
| Q7 | **Gift for an acquaintance***Default social gift* | • LEGO set or DIY craft kit• Cool mug — safe, universally useful• Scented candle — vanilla pine, zero effort• Giant stash of snacks & sweets• Gift card or fuzzy socks | `#4169E1` (Builder Royal Blue)`#D2691E` (Ceramic Cinnamon)`#FFFACD` (Vanilla Candlelight)`#FF69B4` (Candy Pink)`#66CDAA` (Cozy Mint) |
| Q8 | **Signature party role***Social dynamic* | • Brings board games, organizes everyone• Quietly petting the host’s dog or cat all night• Pulling an Irish goodbye at 11:30 PM• Suggesting an afterparty at 12:05 AM | `#1E90FF` (Game-Night Cobalt)`#98FB98` (Soft Mint)`#483D8B` (Sneaky Indigo)`#FF1493` (Afterparty Magenta) |
| Q9 | **Plan for January 1st morning***Post-midnight reality* | • Sleeping until evening• Starting my brand-new better life\!• Eating leftovers and binge-watching shows• Trying to piece together what even happened• Living a completely normal, boring day | `#191970` (Deep Slumber Navy)`#32CD32` (Fresh Start Lime)`#E9967A` (Leftover Terracotta)`#C0C0C0` (Hazy Silver)`#8F9779` (Neutral Sage) |
| Q10 | **What Santa is bringing***Holiday verdict* | • A well-deserved gift — I actually tried\!• A lump of coal — honestly fair, great for BBQ• I’m way too old for this... | `#D90429` (Festive Scarlet)`#36454F` (Charcoal Slate)`#FFFDD0` (Creamy Ivory) |

# **3\. Open-Ended Prompts & Data Inputs**

## **Required Text Inputs**

1. **Public Greeting (Surface Engraving)**  
   * **Context:** Rendered publicly in the ornament inspection card to all visitors.  
   * **Prompt:** *"We all share this New Year Wish Tree. Write a greeting or warm wish for everyone else\! It will be attached to your ornament and visible to all visitors. (We all need a little extra warmth in winter — say something nice\!)"*  
   * **Constraint:** 1 to 200 characters. Single or multi-line plain text.  
   * **Action Label:** `"Attach greeting to my ornament!"`  
2. **Secret Wish (Internal Core)**  
   * **Context:** Encapsulated inside the ornament. Strictly isolated from public database views. Displayed only to the originating author via verified client token lookup.  
   * **Prompt:** *"It's a New Year tradition to hope for a brighter year ahead and make a wish. Write your wish and tuck it inside your ornament — your personal symbol of the new year. At midnight on January 1st (00:00 PST), the magic happens: every ornament on the tree lights up with sparklers, sealing your wish for the year ahead. Even if you feel too old for Santa, let's play along with a little fairy tale. (Don't worry — your wish is hidden inside your ornament and only visible to you.)"*  
   * **Constraint:** 1 to 300 characters.  
   * **Action Label:** `"Quietly tuck my wish inside so no one notices"`

## **Optional Text Prompts (Skippable)**

3. **What is your New Year's Tale?**  
   * **Prompt:** *"Your ornament is magical on its own, but it can also hold a tiny story — a whole miniature world living inside one bauble on the tree\! Tell us about the world inside your ornament and what happens there. It can be magical or everyday life, romantic or about friendship, set in the real world, an enchanted forest, or another galaxy. Short or long — write something you'd enjoy reading yourself\!"*  
   * **Constraint:** Max 1,500 characters. Nullable in database.  
   * **Buttons:** `"Place this little world inside my ornament"` \| `"Not this time — maybe next year"`  
4. **Tell a Bit About Yourself**  
   * **Prompt:** *"Sometimes we meet wonderful people in the most surprising places. Share a little about yourself\! If you're not sure what to write, try answering any of these: What languages do you speak? What are your hobbies? What do you love most about the holidays? What are your plans for the new year?"*  
   * **Constraint:** Max 600 characters. Nullable in database.  
   * **Buttons:** `"Attach to my ornament"` \| `"Maybe next time, sorry"`  
5. **Contact Channel**  
   * **Prompt:** *"If you'd like to connect, leave a social handle, Discord/game tag, or contact info. Sometimes great friendships start in unexpected ways — give it a shot\!"*  
   * **Constraint:** Max 200 characters. Nullable in database.  
   * **Buttons:** `"Attach to my ornament"` \| `"Not this time, I'm good on my own"`

# **4\. Detailed User Interaction Flows**

## **Flow A: First-Time User Interaction (Onboarding & Creation)**

Active when `localStorage.getItem('wish_tree_completed') !== 'true'`. Session state is maintained through a reactive draft buffer in `localStorage` (`wish_tree_draft`), preserving selections against accidental reloads.

### **Scene 1: Holiday Room (Locked Exploration)**

* **Visual Presentation:** The client renders the full-bleed holiday parlor. Existing community ornaments glimmer gently on the tree branches.  
* **Target Behavior:** The wall note and countdown clock are inactive. The Christmas tree functions as an interactive hotspot displaying a floating invitation badge: *"Click the tree to step closer."*  
* **Trigger Event:** Clicking the tree displays an introductory glassmorphism modal:  
  * *Copy:* *"Hi\! It's wonderful to see you here. Welcome to the New Year Wish Tree\! Come on in, have a little fun, and let's play a holiday fairy tale. (Takes about 2–3 minutes — or longer if you get creative\! Your progress saves automatically.)"*  
  * *Actions:* `"I don't have time right now, I'll come back later"` (dismisses modal) \| `"Okay, that sounds interesting!"` (initializes creation sequence).

### **Scene 2: Identity Initialization & Survey Intro**

* **Camera Transition:** CSS transform smoothly scales the viewport focus directly into the tree center (`transform: scale(1.75) translate(...)`).  
* **Step 2.1:** A card presents the prompt: *"What is your name?"* (Single-line input, 1–40 characters, auto-focused).  
* **Step 2.2:** Transition card: *"Nice to meet you, \[Username\]\! Let's get creative and add your own ornament to the Wish Tree. To make it truly yours, take a quick 10-question vibe quiz — it will unlock one of 3,240,000 unique 10-color palettes for you to paint with\!"* Accompanied by a `"Let's Begin"` navigation trigger.

### **Scene 3: The 10-Question Vibe Engine**

* **Progression Layout:** Renders questions sequentially within a centered card. A progress indicator tracks completion (`Question X of 10`).  
* **State Updates:** Selecting an answer triggers immediate radio activation, updates `wish_tree_draft.quizAnswers[qIndex]`, extracts the linked hex pigment into `wish_tree_draft.quizPalette[qIndex]`, and advances via the `"Next"` button. A `"Back"` button permits non-destructive navigation across previous selections.

### **Scene 4: Ornament Geometry Configuration**

* **Prompt Copy:** *"We are all set\! Let's create your Wish Ornament\! Hope you use all 10 of your colors. First, what shape should it be?"*  
* **Selection Branching:**  
  * `"Wait, I want to change one of my answers!"` → Steps back into Question 10\.  
  * `"Round, like a classic ornament"` → Configures studio canvas state: `shape = 'round'`.  
  * `"I want to draw my own custom shape"` → Configures studio canvas state: `shape = 'custom'`.

### **Scene 5: Ornament Drawing Studio**

* **Studio Surface:** A 512x512 rendering context with touch-action isolation (`touch-action: none`).  
* **Geometry Modes:**  
  * *Round:* Canvas applies a circular clip path (`ctx.arc(256, 256, 210, 0, Math.PI * 2)`). The interface overlays a decorative metallic hanging cap anchored at the top perimeter.  
  * *Custom:* The clip boundary is lifted. The canvas presents a transparent background with faint centering crosshairs, enabling freeform silhouettes.  
* **Tool Palette:**  
  * *Color Tray:* 10 responsive color swatches unlocked during the quiz. Desktop hover or mobile tap reveals an informational chip detailing the unlocking quiz answer.  
  * *Stroke Controls:* Brush size toggles (`4px`, `12px`, `28px`).  
  * *Functional Utilities:* `Fill Canvas/Circle`, `Eraser Mode`, `Undo` (traversing an in-memory bitmap stack of 20 states), and `Clear Surface`.  
* **Validation:** Clicking `"I am done!"` reads `ctx.getImageData()`. If the canvas is transparent or completely empty, an alert prompts the user to add some color before continuing.

### **Scene 6: Open-Ended Story Ingestion**

* Sequential presentation of the 5 text cards detailed in Section 3\.  
* Character counters dynamically update on keyboard input (`textarea.addEventListener('input')`).  
* Validation asserts length boundaries on required elements before the interface enables forward navigation.  
* **Confirmation Screen:** *"Awesome\! Your New Year Wish Ornament is ready to hang on the tree. Let's pick the perfect branch for it."* Action buttons: `"Back"` \| `"Yay! Let's hang it on the tree!"`.

### **Scene 7: Branch Pinning & Reveal Choreography**

* The modal interface fades to complete transparency, exposing the enlarged interactive Christmas tree container.  
* The cursor switches to a custom ornament crosshair. Tapping anywhere within the `.tree-bounds` area anchors a pulsing placement pin.  
* The confirmation bar reads: *"Is this where you want to hang it? Click 'Yes' to confirm, or tap another spot on the tree."*  
* Confirming `"Yes"` initiates the database commit pipeline:  
  1. Compresses canvas to `image/webp` (fallback `image/png`) Base64 Data URL.  
  2. Dispatches payload to Supabase table `public.ornaments`.  
  3. Purges `wish_tree_draft` from `localStorage`.  
  4. Stores persistent credentials: `localStorage.setItem('wish_tree_completed', 'true')` and sets `wish_tree_user_id`.  
* **Reveal Choreography:**  
  1. The camera zooms smoothly out to the standard parlor view.  
  2. Existing community baubles emit a gentle silver glow; the newly hung ornament pulses with an intense gold accent.  
  3. Prompt 1 appears: *"Wow — now you can see the magic of the Wish Tree. Every ornament glows softly, but yours recognizes you and shines gold\!"* → `"Next"`.  
  4. Prompt 2 appears: *"Click any ornament to see it up close, meet its creator, and read the tales hidden inside."* → `"Next"`.  
  5. The application enters **Flow B: Returning User State**.

---

## **Flow B: Returning User Interaction**

Active on initial page load when `localStorage.getItem('wish_tree_completed') === 'true'`.

### **Scene 1: Parlor Hub (Unlocked)**

* The entire interactive scene is unlocked. The camera shows the ambient room containing:  
  * **Interactive Tree:** Central hotspot navigating directly to Scene 3\.  
  * **Wall Countdown Clock:** Live countdown ticking toward `January 1, 2027, 00:00:00 PST`.  
  * **Statistics Note:** Pinned wall note navigating to Scene 2\.  
* **Mobile Handling:** The viewport switches to `room-mobile.webp`. Two floating UI pill buttons are fixed to the viewport top bar: `[ 📊 Community Stats ]` and `[ ⏳ Countdown ]`, ensuring access regardless of narrow screen cropping.

### **Scene 2: Community Statistics Surface**

* Clicking the pinned note executes an animated zoom toward the wall.  
* Renders a clean parchment modal overlay with a sticky top-right exit button (`×`).  
* Displays live aggregations for all 10 quiz questions:  
  * Queries database column `quiz_answers`.  
  * Calculates percentage distributions and raw count totals for every answer option.  
  * Animates CSS progress bars from 0% to current values on open.  
* Bottom navigation: `"Go back to the main room"`.

### **Scene 3: Interactive Tree View**

* Clicking the tree triggers a zoom transition centering on `.tree-bounds`.  
* Fetches the public view dataset (`public_ornaments`) and renders each ornament as an absolute-positioned node based on stored `(pos_x, pos_y)` percentages.  
* **Visual Polish:**  
  * Community ornaments: `filter: drop-shadow(0 0 6px rgba(220, 235, 255, 0.85))`.  
  * User-owned ornament: `filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.95))`.  
* Top-left navigation: `"← Back to Main Room"`.  
* Bottom guidance bar: *"Wish ornaments are shimmering for you\! Tap any ornament to inspect it up close."*

### **Scene 4: Ornament Detail Modal**

* Triggered by tapping any ornament node.  
* **Layout Structure:**  
  * *Desktop:* Split modal. Enlarged 320x320 ornament render on the left; author bio, greetings, and tale on the right.  
  * *Mobile:* Vertical stack. Centered 200x200 ornament render on top; scrollable text view below.  
* **Rendered Properties:** Author Name, Date Created, Public Greeting, and (if populated) New Year's Tale, About Me, and Contact info.  
* **Secret Wish Evaluation:**  
  * The client checks whether the selected ornament's `user_id` matches `localStorage.getItem('wish_tree_user_id')`.  
  * If strictly equal, an RPC call fetches the private wish, rendering it in a distinct gold container marked: *"Your Secret Wish (Only visible to you)"*.  
  * If unequal, the secret wish element is completely excluded from the DOM.

---

## **Flow C: Midnight Magic Event (Jan 1, 2027 — 00:00:00 PST)**

* **Timezone Anchor:** Synchronized to `America/Los_Angeles` (`UTC-8`).  
* **Hidden Demo Trigger:** Triple-clicking the countdown clock digits or clicking a tiny sparkle icon in the footer instantly triggers the midnight sequence for review and evaluation.  
* **Sequence Phases:**  
  1. The countdown clock displays `00:00:00`.  
  2. All ornaments on the tree intensify their glow filters: drop-shadow spreads expand from 8px to 24px via an oscillating CSS animation.  
  3. The `canvas-confetti` engine fires golden sparkler streams from the ornament tree coordinates across an 8-second sequence.  
  4. A celebratory glassmorphism modal opens: *"The magic has happened. Your wish is sealed and will surely come true in the new year."*  
  5. Sets `localStorage.setItem('wish_tree_celebrated', 'true')` and switches the environment into post-event "New Year Mode", keeping all ornaments, stories, and interactions accessible.

# **5\. Code Architecture Guidance**

## **5.1 Technology Stack Configuration**

```
[Client Layer]
  ├── HTML5 / Semantic Elements
  ├── Vanilla ES6+ Modules (Zero heavy frameworks)
  ├── CSS3 (Custom properties, CSS grid/flex, drop-shadow filters)
  ├── Canvas 2D API (Ornament rasterization, touch-drawing engine)
  └── canvas-confetti (CDN-imported sparkler particle effects)
        │
        ▼
[Network / Security Layer]
  ├── Supabase JS Client v2 (CDN / ESM)
  └── PostgreSQL Row Level Security (RLS) & Secured Database Views
        │
        ▼
[Storage & Compute Layer]
  ├── Supabase PostgreSQL Engine (Relational records & JSONB metrics)
  └── Static Edge CDN (Vercel / GitHub Pages Hosting)
```

## **5.2 Modular Project Tree**

```
wish-tree/
├── index.html                  # Core application shell & modular scene templates
├── .env.example                # Configuration template (Supabase endpoints)
├── assets/
│   ├── room-desktop.webp       # 16:9 Holiday room environment
│   ├── room-mobile.webp        # 9:16 Optimized vertical room environment
│   └── ornament-cap.svg        # Metallic top cap for circular ornaments
├── styles/
│   ├── base.css                # Typography, design tokens, reset, glassmorphism
│   ├── room.css                # Camera viewport zooms, dual layouts, placement hotspots
│   ├── studio.css              # 512x512 Canvas layout, color dock, swatch tooltips
│   └── animations.css          # Glow cycles, particle loops, modal transitions
└── js/
    ├── config.js               # Application constants & Supabase configuration
    ├── quizData.js             # 10 Questions, option trees, hex mappings, labels
    ├── state.js                # Central state manager & localStorage sync engine
    ├── supabaseClient.js       # Database abstraction, public view querying, secret RPC
    ├── sceneManager.js         # Camera zoom coordinator & scene transition logic
    ├── canvasStudio.js         # Canvas engine: clip-paths, touch drawing, undo history
    ├── treeView.js             # Coordinate resolution, scaling, glow filters, detail modal
    ├── statsView.js            # Aggregation logic and bar-graph rendering for wall note
    ├── midnight.js             # PST countdown interval, confetti sequence, demo bypass
    └── main.js                 # Entry point: state hydration, view dispatch, event binding
```

## **5.3 Responsive Coordinate Engine & Scaling**

A common failure mode in multi-device coordinate placement is binding `(x, y)` to fluctuating viewport dimensions. The Wish Tree resolves this using an isolated relative bounding container.

```
+-------------------------------------------------------+
|  .room-container (Full-bleed responsive viewport)     |
|                                                       |
|        +-------------------------------------+        |
|        |  .tree-bounds                       |        |
|        |  (Strict aspect-ratio container     |        |
|        |   anchored over the tree branches)  |        |
|        |                                     |        |
|        |        * Ornament (34.2%, 61.8%)    |        |
|        |                                     |        |
|        +-------------------------------------+        |
|                                                       |
+-------------------------------------------------------+
```

```js
// Relative Coordinate Calculation inside treeView.js
function handleTreeSurfaceClick(event, treeBoundsElement) {
  const rect = treeBoundsElement.getBoundingClientRect();
  const clientX = event.clientX || (event.touches && event.touches[0].clientX);
  const clientY = event.clientY || (event.touches && event.touches[0].clientY);

  const rawX = clientX - rect.left;
  const rawY = clientY - rect.top;

  // Derive clamped percentages (0.0 to 100.0)
  const posX = Math.min(Math.max((rawX / rect.width) * 100, 0), 100);
  const posY = Math.min(Math.max((rawY / rect.height) * 100, 0), 100);

  return {
    posX: parseFloat(posX.toFixed(2)),
    posY: parseFloat(posY.toFixed(2))
  };
}
```

### **Uniform Scale & Silhouette Glow CSS**

Every ornament is exported as a 512x512 transparent WebP/PNG Data URL, then rendered on the tree with responsive size clamping:

```
.tree-ornament {
  position: absolute;
  width: clamp(36px, 4.5vw, 56px);
  height: clamp(36px, 4.5vw, 56px);
  transform: translate(-50%, -50%);
  cursor: pointer;
  transition: transform 0.25s ease, filter 0.25s ease;
  pointer-events: auto;
}

/* Peer ornaments glow in silver */
.tree-ornament.peer {
  filter: drop-shadow(0 0 6px rgba(220, 235, 255, 0.85));
}

/* Current user's ornament glows in gold */
.tree-ornament.self {
  filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.95));
  z-index: 10;
}

.tree-ornament:hover {
  transform: translate(-50%, -50%) scale(1.18);
}
```

### **Interactive Background Overlays (Clock Digits & Ceiling Bulb Lights)**

The background artwork (`room-desktop.webp` / `room-mobile.webp`) intentionally leaves the Christmas tree bare, the 4 wooden clock frames blank, and the ceiling string-light bulbs transparent so the frontend can render dynamic layers directly over the image:

1. **4-Box Countdown Overlay (`DAYS`, `HOURS`, `MIN`, `SEC`):**  
   * Position 4 transparent flex/grid digit containers (`#cd-days`, `#cd-hours`, `#cd-min`, `#cd-sec`) using percentage coordinates aligned strictly inside the 4 empty hand-drawn squares beneath `"MAGIC HAPPENS IN"` on the left wall frame.  
   * Style the digits in a hand-drawn / marker-style font (e.g., `'Patrick Hand'`, `'Architects Daughter'`, or `'Comic Neue'` via Google Fonts) in dark charcoal (`#2B2118`) so they blend naturally with the illustration.  
   * Update `midnight.js` to calculate and render 2-digit zero-padded `days`, `hours`, `minutes`, and `seconds` remaining until **January 1, 2027, 00:00:00 PST (`America/Los_Angeles`)** (or `00` in all 4 boxes once midnight is reached).  
2. **Animated Ceiling String-Light Bulbs:**  
   * Map an array of normalized `(x%, y%)` coordinates matching the positions of each transparent glass bulb along the ceiling wire in the background image (define separate coordinate arrays for desktop and mobile layouts).  
   * Render small glowing circular light overlays (`radial-gradient` \+ `box-shadow` / `filter: blur()`) behind/inside each transparent bulb outline in warm festive colors (`#FF4D4D`, `#FFD166`, `#06D6A0`, `#4CC9F0`, `#C77DFF`).  
   * Animate the bulbs with staggered CSS `@keyframes twinkle` cycles (varying `animation-delay` and `opacity` / `transform: scale()`) so they softly shimmer and pulse in real time, intensifying into rapid golden/multicolor flashing during the Midnight Magic event.

## **5.4 State Machine & Draft Persistence**

The application coordinates session states via a unified state controller.

```js
// js/state.js
const DRAFT_KEY = 'wish_tree_draft';
const USER_KEY = 'wish_tree_user_id';
const COMPLETED_KEY = 'wish_tree_completed';

export const AppState = {
  userId: null,
  isCompleted: false,
  draft: null,

  init() {
    this.userId = localStorage.getItem(USER_KEY);
    if (!this.userId) {
      this.userId = crypto.randomUUID();
      localStorage.setItem(USER_KEY, this.userId);
    }
    this.isCompleted = localStorage.getItem(COMPLETED_KEY) === 'true';
    this.loadDraft();
  },

  loadDraft() {
    const raw = localStorage.getItem(DRAFT_KEY);
    this.draft = raw ? JSON.parse(raw) : {
      currentStep: 0,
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
  },

  updateDraft(updates) {
    this.draft = { ...this.draft, ...updates };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(this.draft));
  },

  clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
    this.loadDraft();
  },

  markCompleted() {
    this.isCompleted = true;
    localStorage.setItem(COMPLETED_KEY, 'true');
    this.clearDraft();
  }
};
```

## **5.5 Supabase Database Schema, Privacy Rules & SQL Views**

To guarantee privacy, the base table's `secret_wish` column must not be exposed to the public API. We enforce this using Row Level Security (RLS), a sanitized public view, and a `SECURITY DEFINER` stored procedure.

```
-- 1. Main Base Table Definition
CREATE TABLE public.ornaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id text NOT NULL,
  author_name text NOT NULL,
  shape text NOT NULL CHECK (shape IN ('round', 'custom')),
  quiz_answers jsonb NOT NULL,       -- Stores: {"q1": 0, "q2": 4, ..., "q10": 2}
  quiz_palette jsonb NOT NULL,       -- Stores: ["#89CFF0", "#F7E7CE", ...]
  drawing_data text NOT NULL,        -- Compressed Base64 Data URL
  public_greeting text NOT NULL,
  secret_wish text NOT NULL,         -- Protected; excluded from public view
  new_year_tale text,
  about_me text,
  contact text,
  pos_x double precision NOT NULL,
  pos_y double precision NOT NULL
);

-- 2. Public Read-Only View (Omits secret_wish)
CREATE VIEW public.public_ornaments AS
SELECT
  id,
  created_at,
  user_id,
  author_name,
  shape,
  quiz_answers,
  quiz_palette,
  drawing_data,
  public_greeting,
  new_year_tale,
  about_me,
  contact,
  pos_x,
  pos_y
FROM public.ornaments;

-- 3. Row Level Security Configuration
ALTER TABLE public.ornaments ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts with required validation
CREATE POLICY "Allow public insert" ON public.ornaments
  FOR INSERT WITH CHECK (
    char_length(author_name) > 0 AND
    char_length(public_greeting) > 0 AND
    char_length(secret_wish) > 0
  );

-- Block direct anonymous SELECT on base table
-- Clients read from public_ornaments instead
REVOKE SELECT ON public.ornaments FROM anon, authenticated;
GRANT SELECT ON public.public_ornaments TO anon, authenticated;

-- 4. Secure RPC to Fetch Author's Own Secret Wish
CREATE OR REPLACE FUNCTION public.get_my_secret_wish(p_user_id text)
RETURNS TABLE (ornament_id uuid, secret_wish text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, secret_wish
  FROM public.ornaments
  WHERE user_id = p_user_id;
$$;

-- Grant execution permissions to anonymous clients
GRANT EXECUTE ON FUNCTION public.get_my_secret_wish(text) TO anon, authenticated;
```

### **Supabase Data Access Implementation**

```js
// js/supabaseClient.js
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Fetch all public ornaments for the tree view
export async function fetchTreeOrnaments() {
  const { data, error } = await supabase
    .from('public_ornaments')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Failed to load ornaments:', error);
    return [];
  }
  return data;
}

// Fetch the current user's secret wish via secure RPC
export async function fetchMySecretWish(userId) {
  const { data, error } = await supabase
    .rpc('get_my_secret_wish', { p_user_id: userId });

  if (error) {
    console.error('Failed to load secret wish:', error);
    return null;
  }
  return data && data.length > 0 ? data[0].secret_wish : null;
}

// Submit a new ornament record
export async function submitOrnament(payload) {
  const { data, error } = await supabase
    .from('ornaments')
    .insert([payload])
    .select('id');

  if (error) throw error;
  return data;
}
```

## **5.6 Drawing Studio & Canvas Engine Implementation**

```js
// js/canvasStudio.js
export class CanvasStudio {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');
    this.shape = options.shape || 'round';
    this.activeColor = '#000000';
    this.brushSize = 12;
    this.isDrawing = false;
    this.history = [];
    this.historyStep = -1;

    this.initCanvas();
    this.bindEvents();
  }

  initCanvas() {
    this.canvas.width = 512;
    this.canvas.height = 512;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.applyClipping();
    this.saveState();
  }

  applyClipping() {
    this.ctx.restore();
    this.ctx.save();
    if (this.shape === 'round') {
      this.ctx.beginPath();
      this.ctx.arc(256, 256, 210, 0, Math.PI * 2, true);
      this.ctx.closePath();
      this.ctx.clip();
    }
  }

  bindEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    };

    const startDraw = (e) => {
      e.preventDefault();
      this.isDrawing = true;
      const { x, y } = getPos(e);
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
    };

    const draw = (e) => {
      if (!this.isDrawing) return;
      e.preventDefault();
      const { x, y } = getPos(e);
      this.ctx.strokeStyle = this.activeColor;
      this.ctx.lineWidth = this.brushSize;
      this.ctx.lineTo(x, y);
      this.ctx.stroke();
    };

    const stopDraw = (e) => {
      if (!this.isDrawing) return;
      e.preventDefault();
      this.isDrawing = false;
      this.saveState();
    };

    this.canvas.addEventListener('pointerdown', startDraw);
    this.canvas.addEventListener('pointermove', draw);
    this.canvas.addEventListener('pointerup', stopDraw);
    this.canvas.addEventListener('pointercancel', stopDraw);
  }

  fillBackground(color) {
    this.ctx.fillStyle = color;
    if (this.shape === 'round') {
      this.ctx.fill();
    } else {
      this.ctx.fillRect(0, 0, 512, 512);
    }
    this.saveState();
  }

  saveState() {
    this.historyStep++;
    if (this.historyStep < this.history.length) {
      this.history.length = this.historyStep;
    }
    this.history.push(this.ctx.getImageData(0, 0, 512, 512));
    if (this.history.length > 20) {
      this.history.shift();
      this.historyStep--;
    }
  }

  undo() {
    if (this.historyStep > 0) {
      this.historyStep--;
      this.ctx.putImageData(this.history[this.historyStep], 0, 0);
    }
  }

  exportDataURL() {
    return this.canvas.toDataURL('image/webp', 0.85);
  }
}
```

## **5.7 Midnight Calculation Engine & Particle FX**

```js
// js/midnight.js
import confetti from 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/+esm';

// Midnight: January 1, 2027 00:00:00 PST (UTC-8)
const TARGET_MIDNIGHT = new Date('2027-01-01T00:00:00-08:00').getTime();

export function initCountdown(clockElement, onMidnightTrigger) {
  let celebrated = localStorage.getItem('wish_tree_celebrated') === 'true';

  function update() {
    const now = Date.now();
    const remaining = TARGET_MIDNIGHT - now;

    if (remaining <= 0) {
      clockElement.textContent = '00:00:00';
      if (!celebrated) {
        celebrated = true;
        localStorage.setItem('wish_tree_celebrated', 'true');
        onMidnightTrigger();
      }
      return;
    }

    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

    clockElement.textContent = [
      hours.toString().padStart(2, '0'),
      minutes.toString().padStart(2, '0'),
      seconds.toString().padStart(2, '0')
    ].join(':');
  }

  setInterval(update, 1000);
  update();
}

export function fireMidnightSparklers() {
  const duration = 8 * 1000;
  const animationEnd = Date.now() + duration;

  const interval = setInterval(() => {
    const timeLeft = animationEnd - Date.now();
    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0.1, y: 0.7 },
      colors: ['#FFD700', '#FFA500', '#FFFFFF', '#F4C430']
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 0.9, y: 0.7 },
      colors: ['#FFD700', '#FFA500', '#FFFFFF', '#F4C430']
    });
  }, 150);
}
```

## **5.8 Phased Implementation Roadmap**

1. **Phase 1: Foundations & Canvas Engine**  
   * Supabase instance configuration (table definitions, RLS policies, public views, wish RPC).  
   * Quiz state machine with local draft caching.  
   * Canvas Drawing Studio supporting clipping boundaries, brush sizing, color fill, undo operations, and WebP data export.  
2. **Phase 2: Responsive Room & Coordinate Pinning**  
   * High-resolution asset integration (`room-desktop.webp` and `room-mobile.webp`).  
   * Bounding container coordinate normalization (`posX`, `posY` percentages).  
   * Silver and gold drop-shadow glow filters for custom silhouettes.  
   * Camera zoom transitions between room view and tree detail.  
3. **Phase 3: Community Statistics & Midnight Culmination**  
   * Pinned wall note modal with live statistical bar charts derived from `quiz_answers`.  
   * PST countdown clock synchronized to `America/Los_Angeles`.  
   * Confetti sparkler sequence and hidden review trigger (`Preview Midnight`).  
4. **Phase 4: Optimization, Verification & Deployment**  
   * Mobile touch-action auditing and pointer event optimization for iOS and Android.  
   * Network boundary validation confirming `secret_wish` exclusion from public requests.  
   * Production deployment to static edge infrastructure (GitHub Pages or Vercel).

