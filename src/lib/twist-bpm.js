/**
 * Shared twist BPM range. The Output panel slider saves the two bounds in
 * browser storage; App.vue reads them through this small module to drive the
 * twist axis at its own speed, independently from the main stroke BPM.
 */

const DEFAULT_LOW = 20;
const DEFAULT_HIGH = 40;

let range = { low: DEFAULT_LOW, high: DEFAULT_HIGH };

/** Keep a [low, high] twist BPM range, ordered. */
export function setTwistBpmRange (low, high) {
  const first = Number(low);
  const second = Number(high);

  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    return;
  }

  range = {
    low: Math.min(first, second),
    high: Math.max(first, second),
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
