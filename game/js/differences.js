// Twinlight Atelier — Level definitions, difference catalogs, and hit-testing helpers.
// All coordinates are in logical 600x600 scene space.

export const SCENE_SIZE = 600;

export const LEVEL_DEFINITIONS = [
  {
    id: 'harbor',
    number: 1,
    name: 'Harbor at Dawn',
    subtitle: 'Quiet tide, painted hulls, and lighthouse brass',
    durationSec: 150,
    differences: [
      { id: 'harbor-sun-color', x: 318, y: 118, r: 38, kind: 'recolor', label: 'Rising sun hue' },
      { id: 'harbor-gull-high', x: 215, y: 84, r: 34, kind: 'missing', label: 'Soaring coastal gull' },
      { id: 'harbor-lighthouse-stripe', x: 110, y: 210, r: 36, kind: 'recolor', label: 'Lighthouse band' },
      { id: 'harbor-cottage-smoke', x: 492, y: 202, r: 36, kind: 'added', label: 'Cottage chimney smoke' },
      { id: 'harbor-sail-color', x: 366, y: 318, r: 40, kind: 'recolor', label: 'Main sailboat sail' },
      { id: 'harbor-bell-buoy', x: 172, y: 406, r: 36, kind: 'missing', label: 'Harbor bell buoy' },
      { id: 'harbor-dock-crate', x: 472, y: 506, r: 38, kind: 'pattern', label: 'Dockside cargo emblem' },
    ],
  },
  {
    id: 'market',
    number: 2,
    name: 'Night Market',
    subtitle: 'Paper lanterns, spice awnings, and warm steam',
    durationSec: 165,
    differences: [
      { id: 'market-moon-phase', x: 488, y: 78, r: 36, kind: 'shape', label: 'Night sky moon phase' },
      { id: 'market-center-lantern', x: 298, y: 132, r: 36, kind: 'recolor', label: 'Central festival lantern' },
      { id: 'market-sign-glyph', x: 92, y: 252, r: 36, kind: 'pattern', label: 'Teahouse signboard glyph' },
      { id: 'market-right-awning', x: 482, y: 272, r: 40, kind: 'recolor', label: 'Spice stall awning' },
      { id: 'market-noodle-steam', x: 222, y: 356, r: 36, kind: 'missing', label: 'Noodle cauldron steam' },
      { id: 'market-lucky-cat', x: 116, y: 504, r: 36, kind: 'missing', label: 'Ceramic lucky cat' },
      { id: 'market-cart-pennant', x: 446, y: 458, r: 38, kind: 'missing', label: 'Pastry cart pennant & bowl' },
      { id: 'market-floor-lantern', x: 306, y: 536, r: 36, kind: 'missing', label: 'Cobble path floor lantern' },
    ],
  },
  {
    id: 'alpine',
    number: 3,
    name: 'Alpine Cabin',
    subtitle: 'Emerald aurora, timber eaves, and mirror ice',
    durationSec: 165,
    differences: [
      { id: 'alpine-aurora-arc', x: 162, y: 86, r: 38, kind: 'missing', label: 'Upper aurora ribbon' },
      { id: 'alpine-peak-star', x: 452, y: 122, r: 34, kind: 'missing', label: 'North peak beacon star' },
      { id: 'alpine-chimney-smoke', x: 368, y: 212, r: 36, kind: 'missing', label: 'Cabin chimney smoke' },
      { id: 'alpine-loft-window', x: 284, y: 318, r: 34, kind: 'recolor', label: 'Cabin loft window light' },
      { id: 'alpine-trail-sign', x: 96, y: 360, r: 38, kind: 'shape', label: 'Wooden trail signpost' },
      { id: 'alpine-stump-axe', x: 476, y: 364, r: 36, kind: 'missing', label: 'Woodpile stump hatchet' },
      { id: 'alpine-deer-antlers', x: 492, y: 468, r: 38, kind: 'missing', label: 'Lakeside stag antlers' },
      { id: 'alpine-sled-color', x: 178, y: 516, r: 40, kind: 'recolor', label: 'Foreground wooden sled' },
    ],
  },
  {
    id: 'glasshouse',
    number: 4,
    name: 'Botanical Glasshouse',
    subtitle: 'Sunlit iron ribs, rare orchids, and stone water',
    durationSec: 180,
    differences: [
      { id: 'glass-dome-crest', x: 300, y: 82, r: 36, kind: 'recolor', label: 'Glass dome finial crest' },
      { id: 'glass-hanging-fern', x: 136, y: 164, r: 36, kind: 'missing', label: 'Hanging fern basket' },
      { id: 'glass-butterfly-color', x: 472, y: 172, r: 36, kind: 'recolor', label: 'Hovering monarch butterfly' },
      { id: 'glass-hibiscus-bloom', x: 84, y: 306, r: 36, kind: 'missing', label: 'Coral hibiscus bloom' },
      { id: 'glass-fountain-jet', x: 300, y: 294, r: 36, kind: 'missing', label: 'Fountain water plume' },
      { id: 'glass-watering-can', x: 492, y: 348, r: 38, kind: 'recolor', label: 'Bench watering can' },
      { id: 'glass-orchid-pot', x: 162, y: 454, r: 38, kind: 'pattern', label: 'Glazed orchid planter' },
      { id: 'glass-lily-blossom', x: 326, y: 446, r: 34, kind: 'missing', label: 'Fountain lotus blossom' },
      { id: 'glass-seed-basket', x: 462, y: 522, r: 36, kind: 'missing', label: 'Woven seed basket' },
    ],
  },
  {
    id: 'observatory',
    number: 5,
    name: 'Desert Observatory',
    subtitle: 'Starlit dunes, brass optics, and launch gantry',
    durationSec: 195,
    differences: [
      { id: 'obs-planet-ring', x: 124, y: 86, r: 36, kind: 'missing', label: 'Ringed planet halo' },
      { id: 'obs-comet-streak', x: 342, y: 76, r: 36, kind: 'missing', label: 'Shooting comet streak' },
      { id: 'obs-rocket-band', x: 506, y: 184, r: 36, kind: 'recolor', label: 'Expedition rocket stripe' },
      { id: 'obs-telescope-tube', x: 244, y: 204, r: 38, kind: 'missing', label: 'Observatory brass telescope' },
      { id: 'obs-porthole-glow', x: 166, y: 312, r: 34, kind: 'recolor', label: 'Observatory door porthole' },
      { id: 'obs-radar-dish', x: 380, y: 298, r: 36, kind: 'shape', label: 'Mesa parabolic radar dish' },
      { id: 'obs-cactus-arm', x: 78, y: 422, r: 36, kind: 'missing', label: 'Saguaro flowering arm' },
      { id: 'obs-campfire-kettle', x: 252, y: 458, r: 36, kind: 'missing', label: 'Campfire hanging kettle' },
      { id: 'obs-rover-flag', x: 422, y: 458, r: 36, kind: 'recolor', label: 'Desert rover surveyor flag' },
      { id: 'obs-crate-stencil', x: 516, y: 526, r: 36, kind: 'pattern', label: 'Supply crate emblem' },
    ],
  },
  {
    id: 'bookshop',
    number: 6,
    name: 'Rainy Bookshop Street',
    subtitle: 'Amber shopfronts, umbrellas, and puddle light',
    durationSec: 210,
    differences: [
      { id: 'book-dormer-light', x: 146, y: 92, r: 34, kind: 'recolor', label: 'Attic dormer window' },
      { id: 'book-weathervane', x: 432, y: 84, r: 34, kind: 'missing', label: 'Rooftop bird weathervane' },
      { id: 'book-hanging-sign', x: 268, y: 184, r: 36, kind: 'pattern', label: 'Bookshop hanging signboard' },
      { id: 'book-cafe-awning', x: 492, y: 242, r: 38, kind: 'recolor', label: 'Corner cafe striped awning' },
      { id: 'book-window-cat', x: 112, y: 326, r: 34, kind: 'missing', label: 'Sleeping shop window cat' },
      { id: 'book-lamp-glow', x: 342, y: 298, r: 34, kind: 'recolor', label: 'Cast-iron streetlamp glow' },
      { id: 'book-bike-basket', x: 452, y: 408, r: 36, kind: 'missing', label: 'Bicycle wicker book basket' },
      { id: 'book-umbrella-hue', x: 238, y: 422, r: 38, kind: 'recolor', label: 'Walker umbrella canopy' },
      { id: 'book-crate-stack', x: 84, y: 468, r: 38, kind: 'recolor', label: 'Sidewalk bookstall bindings' },
      { id: 'book-paper-boat', x: 362, y: 536, r: 36, kind: 'missing', label: 'Puddle origami paper boat' },
    ],
  },
];

export function getLevelDefinition(index) {
  const clamped = Math.max(0, Math.min(LEVEL_DEFINITIONS.length - 1, index));
  return LEVEL_DEFINITIONS[clamped];
}

export function buildDiffSet(level) {
  return new Set(level.differences.map((d) => d.id));
}

export function hitTestDifference(level, foundIds, px, py) {
  let closestUnfound = null;
  let closestUnfoundDist = Infinity;

  for (const diff of level.differences) {
    const dx = px - diff.x;
    const dy = py - diff.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= diff.r) {
      if (foundIds.has(diff.id)) {
        return { status: 'already_found', diff };
      }
      if (dist < closestUnfoundDist) {
        closestUnfoundDist = dist;
        closestUnfound = diff;
      }
    }
  }

  if (closestUnfound) {
    return { status: 'found', diff: closestUnfound };
  }
  return { status: 'miss', diff: null };
}

export function pickHintTarget(level, foundIds) {
  const remaining = level.differences.filter((d) => !foundIds.has(d.id));
  if (remaining.length === 0) return null;
  const pickIndex = Math.floor(Math.random() * remaining.length);
  return remaining[pickIndex];
}
