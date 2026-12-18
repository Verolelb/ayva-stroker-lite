/**
 * Thematic families of the built-in TempestStroke strokes. The names come
 * straight from the library; anything else (a custom stroke, a future built-in)
 * is left unclassified and stays out of the category checkboxes.
 */

const TWIST_SUFFIX = '-twist';

export const STROKE_CATEGORIES = [
  {
    id: 'stroke',
    label: 'Full stroke',
    strokes: [
      'down-forward',
      'down-backward',
      'back-thrust-down',
      'back-thrust-down-swirl',
      'thrust-forward',
      'thrust-forward-swirl',
      'lean-forward-thrust-down',
      'lean-forward-thrust-down-swirl',
      'diagonal-down-back',
      'diagonal-down-forward',
    ],
  },
  {
    id: 'tease',
    label: 'Teases',
    strokes: [
      'orbit-tease',
      'left-right-tease',
      'forward-back-tease',
      'vortex-tease',
      'swirl-tease',
      'tease-orbit-right',
      'tease-orbit-left',
      'tease-left-right-rock',
      'tease-down-back',
      'tease-back-swirl-right',
      'tease-back-swirl-left',
      'tease-up-down-circle-right',
      'tease-up-down-circle-left',
    ],
  },
  {
    id: 'grind',
    label: 'Grinds',
    strokes: [
      'forward-back-grind',
      'orbit-grind',
      'grind-circular',
      'grind-vortex',
      'grind-forward-back',
      'grind-forward-back-phased',
      'grind-forward-back-tilt',
      'grind-forward-tilt',
    ],
  },
  {
    id: 'roll',
    label: 'Short strokes',
    strokes: [
      'short-low-roll-forward',
      'short-low-roll-backward',
      'short-mid-roll-forward',
      'short-mid-roll-backward',
      'short-high-roll-backward',
      'short-high-roll-forward',
    ],
  },
  {
    id: 'long',
    label: 'Medium long stroke',
    strokes: [
      'long-stroke-1',
      'long-stroke-2',
      'long-stroke-3',
      'long-stroke-4',
      'long-stroke-5',
    ],
  },
];

const CATEGORY_BY_STROKE = new Map();

STROKE_CATEGORIES.forEach(({ id, strokes }) => {
  strokes.forEach((name) => {
    CATEGORY_BY_STROKE.set(name, id);
    // The "-twist" duplicates added by extra-strokes.js share their family.
    CATEGORY_BY_STROKE.set(`${name}${TWIST_SUFFIX}`, id);
  });
});

/** Category id of a stroke name, or null when it belongs to none. */
export function strokeCategory (name) {
  if (!name) {
    return null;
  }

  return CATEGORY_BY_STROKE.get(name) || null;
}
