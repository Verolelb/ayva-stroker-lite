/**
 * Shared twist BPM range. The Output panel slider saves the two bounds in
 * browser storage; App.vue reads them through this small module to drive the
 * twist axis at its own speed, independently from the main stroke BPM.
 */

const DEFAULT_LOW = 20;
const DEFAULT_HIGH = 40;
const MIN_BPM = 1;
const MAX_BPM = 120;
const STORAGE_KEY = 'slider-value--free-play-twist-bpm';

function clampBpm (value) {
  return Math.min(MAX_BPM, Math.max(MIN_BPM, value));
}

/** Read the saved slider value so playback uses it even before the slider emits. */
function loadStoredRange () {
  try {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null || raw === undefined || raw === '') {
      return null;
    }

    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : [parsed, Number(parsed) + 0.1];
    const first = Number(list[0]);
    const second = Number(list[1]);

    if (!Number.isFinite(first) || !Number.isFinite(second)) {
      return null;
    }

    const low = clampBpm(Math.min(first, second));
    const high = clampBpm(Math.max(first, second));

    return { low, high };
  } catch (error) {
    return null;
  }
}

let range = loadStoredRange() || { low: DEFAULT_LOW, high: DEFAULT_HIGH };

/** Keep a [low, high] twist BPM range, ordered. */
export function setTwistBpmRange (low, high) {
  const first = Number(low);
  const second = Number(high);

  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    return;
  }

  range = {
    low: clampBpm(Math.min(first, second)),
    high: clampBpm(Math.max(first, second)),
  };
}

/** Current twist BPM bounds. */
export function getTwistBpmRange () {
  return range;
}

/** Speed of one twist round trip, drawn between the two bounds. */
export function drawTwistBpm () {
  const { low, high } = range;

  return low === high ? low : low + Math.random() * (high - low);
}
