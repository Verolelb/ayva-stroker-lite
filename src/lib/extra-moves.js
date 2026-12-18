import { TempestStroke } from 'ayvajs';

/**
 * Extra TempestStroke moves added on top of the built-in library. They are
 * registered into TempestStroke.library at startup, so they work like any
 * other stroke, and the Strokes panel lists them under an "Extra strokes"
 * fold-out, grouped by family.
 *
 * Axes: L0 stroke, L1 surge, L2 sway, R0 twist, R1 roll, R2 pitch.
 * phase is in quarter turns, ecc bends the speed between the two ends, noise
 * varies the travel randomly on every pass.
 */

const CENTER = 0.5;

function axis (from, to, phase = 0, ecc = 0, noise = 0) {
  const config = {
    from,
    to,
    phase,
    ecc,
  };

  if (noise) {
    config.noise = noise;
  }

  return config;
}

const still = (value = CENTER) => axis(value, value);

/** Full config: every axis not given stays centered. */
function move (axes) {
  return {
    L0: axes.L0 || still(),
    L1: axes.L1 || still(),
    L2: axes.L2 || still(),
    R0: axes.R0 || still(),
    R1: axes.R1 || still(),
    R2: axes.R2 || still(),
  };
}

export const EXTRA_STROKE_FAMILIES = [
  {
    id: 'corkscrews',
    label: 'Corkscrews',
    strokes: [
      ['corkscrew', move({
        L0: axis(0, 1, 0, 0.25),
        R0: axis(0, 1, 1),
        R2: axis(0.45, 0.55, 1),
      })],
      ['corkscrew-back', move({
        L0: axis(0, 1, 0, 0.25),
        R0: axis(1, 0, 1),
        R2: axis(0.55, 0.45, 1),
      })],
      ['twist-tease', move({
        L0: axis(0.85, 1, 0, 0.3),
        R0: axis(0, 1, 0),
        R1: axis(0.4, 0.6, 1),
      })],
      ['twist-grind', move({
        L0: axis(0, 0.1),
        L1: axis(0.2, 0.8),
        R0: axis(0, 1, 1),
      })],
    ],
  },
  {
    id: 'waves',
    label: 'Waves',
    strokes: [
      ['wave-deep', move({
        L0: axis(0.05, 0.9, 0, 0.4),
        L1: axis(0, 1, 0, 0.4),
        R2: axis(0.9, 0.1, 0, 0.4),
      })],
      ['wave-short', move({
        L0: axis(0.3, 0.75, 0, 0.25),
        L2: axis(0.2, 0.8, 1),
        R1: axis(0.7, 0.3, 1),
      })],
      ['milking', move({
        L0: axis(0, 0.8, 0, 0.25),
        L2: axis(0.2, 0.8, 1),
        R2: axis(0.2, 0.8),
        R0: axis(0.45, 0.55),
      })],
    ],
  },
  {
    id: 'floats',
    label: 'Floats',
    strokes: [
      ['float-top', move({
        L0: axis(0.85, 1, 0, 0.6),
        R0: axis(0.45, 0.55),
      })],
      ['float-bottom', move({
        L0: axis(0.05, 0.2, 0, 0.6),
        L2: axis(0.4, 0.6, 1),
      })],
      ['edge-tease', move({
        L0: axis(0.8, 1, 0, 0.3),
        R0: axis(0, 0.4, 1),
        R2: axis(0.4, 0.6, 1),
      })],
    ],
  },
  {
    id: 'pendulums',
    label: 'Pendulums',
    strokes: [
      ['pendulum-tip', move({
        L0: still(0.9),
        L2: axis(0.1, 0.9),
        R0: axis(0, 1, 2),
        R1: axis(0.4, 0.6, 1),
      })],
      ['pendulum-mid', move({
        L2: axis(0, 1),
        R1: axis(0.2, 0.8, 2),
      })],
      ['pendulum-low', move({
        L0: axis(0, 0.4, 0, 0.25),
        L2: axis(0, 1),
        R2: axis(0.5, 0.9, 1),
      })],
    ],
  },
  {
    id: 'curves',
    label: 'Curves',
    strokes: [
      ['crescent', move({
        L1: axis(0.2, 0.8, 1, 0.7),
        L2: axis(0.1, 0.9, 0, 0.7),
      })],
      ['diagonal-cross', move({
        L0: axis(0.3, 0.7),
        L1: axis(0, 1, 0, 0.25),
        L2: axis(1, 0, 0, 0.25),
      })],
    ],
  },
  {
    id: 'random',
    label: 'Random',
    strokes: [
      ['human-stroke', move({
        L0: axis(0.1, 0.9, 0, 0.25, 0.2),
      })],
      ['human-tease', move({
        L0: axis(0.7, 1, 0, 0, 0.3),
      })],
      ['human-grind', move({
        L0: axis(0, 0.15, 0, 0, 0.15),
        L1: axis(0, 0.8, 0, 0, 0.15),
      })],
    ],
  },
  {
    id: 'bounces',
    label: 'Bounces',
    strokes: [
      ['bounce', move({
        L0: axis(0, 0.6, 0, -0.5),
      })],
      ['bounce-tease', move({
        L0: axis(0.7, 1, 0, -0.5),
        R2: axis(0.4, 0.6, 1),
      })],
    ],
  },
];

const TWIST_SUFFIX = '-twist';

// Stroke name -> family id, including the "-twist" duplicates.
const FAMILY_BY_STROKE = new Map();

EXTRA_STROKE_FAMILIES.forEach(({ id, strokes }) => {
  strokes.forEach(([name]) => {
    FAMILY_BY_STROKE.set(name, id);
    FAMILY_BY_STROKE.set(`${name}${TWIST_SUFFIX}`, id);
  });
});

export function extraStrokeFamily (name) {
  if (!name) {
    return null;
  }

  return FAMILY_BY_STROKE.get(name) || null;
}

export function isExtraStroke (name) {
  return extraStrokeFamily(name) !== null;
}

export function registerExtraStrokes () {
  EXTRA_STROKE_FAMILIES.forEach(({ strokes }) => {
    strokes.forEach(([name, config]) => {
      // Never overwrite an existing stroke (built-in or user created).
      if (!TempestStroke.library[name]) {
        TempestStroke.update(name, config);
      }
    });
  });
}

registerExtraStrokes();
