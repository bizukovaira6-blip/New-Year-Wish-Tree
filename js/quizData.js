// js/quizData.js
// 10 questions · 4×5×5×9×3×4×5×4×5×3 = 3,240,000 unique 10-color palettes.

export const QUIZ = [
  {
    id: 'q1',
    title: 'Ideal December weather',
    concept: 'Atmospheric tone',
    options: [
      { label: 'Crisp frost and deep snow', hex: '#89CFF0', name: 'Glacier Blue' },
      { label: 'Rain outside, cozy blanket, fairy lights', hex: '#2E6F40', name: 'Evergreen Pine' },
      { label: 'Palm trees, sunshine, 70°F in shorts', hex: '#FF7F50', name: 'SoCal Sunset Coral' },
      { label: 'Never leave room anyway', hex: '#7B2CBF', name: 'Midnight Monitor' }
    ]
  },
  {
    id: 'q2',
    title: 'Official winter drink',
    concept: 'Comfort beverage',
    options: [
      { label: 'Champagne or sparkling cider', hex: '#F7E7CE', name: 'Champagne Pearl' },
      { label: 'Hot chocolate with way too many marshmallows', hex: '#7B3F00', name: 'Rich Cocoa' },
      { label: 'Ice-cold Coca-Cola', hex: '#E61919', name: 'Classic Cola Red' },
      { label: 'Mulled wine or spiced chai', hex: '#9B111E', name: 'Spiced Ruby' },
      { label: 'Coffee — it is always coffee', hex: '#3C280D', name: 'Dark Espresso' }
    ]
  },
  {
    id: 'q3',
    title: 'Holiday table main event',
    concept: 'Culinary anchor',
    options: [
      { label: 'Tangerines and citrus', hex: '#FF8C00', name: 'Zesty Tangerine' },
      { label: 'Gingerbread cookies and sweets', hex: '#F4A4A4', name: 'Sugar Frosting Pink' },
      { label: 'Classic holiday comfort food & hearty salads', hex: '#6B8E23', name: 'Savory Olive' },
      { label: 'Trying something completely new this year', hex: '#20B2AA', name: 'Wildcard Teal' },
      { label: 'Honestly, the drinks are the main thing', hex: '#DAA520', name: 'Golden Amber' }
    ]
  },
  {
    id: 'q4',
    title: 'Vibe of 2026',
    concept: 'Year-in-review emotional tone',
    options: [
      { label: 'Honestly, one of my best years yet', hex: '#F4C430', name: 'Victory Sun Gold' },
      { label: 'Disaster. Total disaster. Surviving was enough', hex: '#B81D13', name: 'Chaos Crimson' },
      { label: 'A fast-paced marathon of non-stop events', hex: '#00CED1', name: 'Whirlwind Turquoise' },
      { label: 'Fuzzy and blurry haze', hex: '#C8C8D8', name: 'Blurry Mist' },
      { label: 'A wild rollercoaster', hex: '#FF6347', name: 'Thrill Vermilion' },
      { label: 'Pure survival mode: caffeine and hope', hex: '#8B4513', name: 'Grind Espresso Brown' },
      { label: 'Low-power mode: conserving battery for 2027', hex: '#5F9EA0', name: 'Standby Slate Blue' },
      { label: "Character development I didn't ask for", hex: '#CD5C5C', name: 'Growth Terracotta' },
      { label: 'Just winging it and hoping for the best', hex: '#FFA500', name: 'Wildcard Orange' }
    ]
  },
  {
    id: 'q5',
    title: 'Greatest achievement',
    concept: 'Year-end pride',
    options: [
      { label: 'I survived.', hex: '#5C768D', name: 'Deadpan Steel Blue' },
      { label: 'Yeeey!!! I survived!!!', hex: '#FFBE0B', name: 'Hype Confetti Yellow' },
      { label: 'Guys, are you okay? I am doing better than that...', hex: '#00A86B', name: 'Trophy Jade' }
    ]
  },
  {
    id: 'q6',
    title: 'Handling gift shopping',
    concept: 'Organizational habit',
    options: [
      { label: 'List ready since October, wrapped with ribbons', hex: '#B22222', name: 'Ribbon Crimson' },
      { label: 'Sprinting through the store at 6:00 PM eve', hex: '#FF4500', name: 'Last-Minute Flame' },
      { label: 'Sending cash or gift cards', hex: '#2E8B57', name: 'Cash Emerald' },
      { label: 'I am the gift', hex: '#FFD700', name: 'Pure Trophy Gold' }
    ]
  },
  {
    id: 'q7',
    title: 'Gift for an acquaintance',
    concept: 'Default social gift',
    options: [
      { label: 'LEGO set or DIY craft kit', hex: '#4169E1', name: 'Builder Royal Blue' },
      { label: 'Cool mug — safe, universally useful', hex: '#D2691E', name: 'Ceramic Cinnamon' },
      { label: 'Scented candle — vanilla pine, zero effort', hex: '#FFFACD', name: 'Vanilla Candlelight' },
      { label: 'Giant stash of snacks & sweets', hex: '#FF69B4', name: 'Candy Pink' },
      { label: 'Gift card or fuzzy socks', hex: '#66CDAA', name: 'Cozy Mint' }
    ]
  },
  {
    id: 'q8',
    title: 'Signature party role',
    concept: 'Social dynamic',
    options: [
      { label: 'Brings board games, organizes everyone', hex: '#1E90FF', name: 'Game-Night Cobalt' },
      { label: 'Quietly petting the host’s dog or cat all night', hex: '#98FB98', name: 'Soft Mint' },
      { label: 'Pulling an Irish goodbye at 11:30 PM', hex: '#483D8B', name: 'Sneaky Indigo' },
      { label: 'Suggesting an afterparty at 12:05 AM', hex: '#FF1493', name: 'Afterparty Magenta' }
    ]
  },
  {
    id: 'q9',
    title: 'Plan for January 1st morning',
    concept: 'Post-midnight reality',
    options: [
      { label: 'Sleeping until evening', hex: '#191970', name: 'Deep Slumber Navy' },
      { label: 'Starting my brand-new better life!', hex: '#32CD32', name: 'Fresh Start Lime' },
      { label: 'Eating leftovers and binge-watching shows', hex: '#E9967A', name: 'Leftover Terracotta' },
      { label: 'Trying to piece together what even happened', hex: '#C0C0C0', name: 'Hazy Silver' },
      { label: 'Living a completely normal, boring day', hex: '#8F9779', name: 'Neutral Sage' }
    ]
  },
  {
    id: 'q10',
    title: 'What Santa is bringing',
    concept: 'Holiday verdict',
    options: [
      { label: 'A well-deserved gift — I actually tried!', hex: '#D90429', name: 'Festive Scarlet' },
      { label: 'A lump of coal — honestly fair, great for BBQ', hex: '#36454F', name: 'Charcoal Slate' },
      { label: 'I’m way too old for this...', hex: '#FFFDD0', name: 'Creamy Ivory' }
    ]
  }
];

export const TOTAL_PALETTES = QUIZ.reduce((n, q) => n * q.options.length, 1); // 3,240,000

/** Build the palette (with tooltip metadata) from stored answers {q1: idx, ...}. */
export function paletteDetails(quizAnswers) {
  return QUIZ.map((q, i) => {
    const idx = quizAnswers?.[q.id];
    const opt = q.options[idx];
    return opt ? { ...opt, question: q.title, qNumber: i + 1 } : null;
  }).filter(Boolean);
}
