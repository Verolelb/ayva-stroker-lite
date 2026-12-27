/**
 * Shared smooth BPM changes.
 *
 * When the option is on, every BPM change (main stroke BPM, auto stroke/surge/
 * sway BPM, twist BPM) eases from the old speed to the new one with an S curve:
 * smoothstep, over a short time proportional to the size of the change. All
 * speeds stay continuous, so a new random speed at a stroke or cycle boundary
 * no longer feels like a jolt.
 */

const STORAGE_KEY = 'checkbox-value--free-play-bpm-smooth';
const MIN_SECONDS = 0.7;
const MAX_SECONDS = 2.5;

function clamp (value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function loadSetting () {
  try {
    if (typeof localStorage === 'undefined') {
      return false;
    }

    const raw = localStorage.getItem(STORAGE_KEY);

    if (raw === null || raw === undefined || raw === '') {
      return false;
    }

    return JSON.parse(raw) === true;
  } catch (error) {
    return false;
  }
}

let enabled = loadSetting();

/** True when BPM changes should be eased. */
export function isBpmSmooth () {
  return enabled;
}

/** Turn smooth BPM changes on or off; the checkbox saves the same setting. */
export function setBpmSmooth (value) {
  enabled = Boolean(value);

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(enabled));
    }
  } catch (error) {
    // Storage may be unavailable: keep the in-memory choice.
  }
}

/** Ramp time: short changes stay responsive, big jumps take longer. */
export function bpmRampSeconds (from, to) {
  return clamp(0.5 + 0.06 * Math.abs(Number(to) - Number(from)), MIN_SECONDS, MAX_SECONDS);
}

/** A smoother keeps the current speed and the curve in progress. */
export function createBpmSmoother () {
  return {
    current: null,
    from: 0,
    to: null,
    start: 0,
    duration: 0,
  };
}

/**
 * Start a fresh smoother at a known speed (first start, enabling a block).
 * With no value, the next step snaps to its target without a ramp.
 */
export function resetBpmSmoother (smoother, value = null) {
  if (!smoother) {
    return;
  }

  const fixed = Number(value);

  if (value === null || value === undefined || !Number.isFinite(fixed)) {
    smoother.current = null;
    smoother.to = null;
    smoother.start = 0;
    smoother.duration = 0;
    return;
  }

  smoother.current = fixed;
  smoother.from = fixed;
  smoother.to = fixed;
  smoother.start = 0;
  smoother.duration = 0;
}

/**
 * Advance a smoother toward `target` at time `now` (milliseconds) and return
 * the current speed. With the option off, the target is returned at once, so
 * playback behaves exactly as before.
 */
export function stepBpmSmoother (smoother, target, now = performance.now()) {
  const goal = Number(target);
  const time = Number(now);

  if (!Number.isFinite(goal)) {
    return Number.isFinite(smoother.current) ? smoother.current : 0;
  }

  if (!enabled) {
    resetBpmSmoother(smoother, goal);
    return goal;
  }

  if (smoother.current === null || !Number.isFinite(smoother.current)) {
    resetBpmSmoother(smoother, goal);
    return goal;
  }

  if (smoother.to === null || smoother.duration <= 0) {
    smoother.from = smoother.current;
    smoother.to = goal;
    smoother.start = time;
    smoother.duration = bpmRampSeconds(smoother.from, goal);
  } else if (Math.abs(goal - smoother.to) > 1e-6) {
    // A new target arrives (new random auto/twist speed, or slider move).
    // Freeze the speed of the curve in progress at this instant, then start
    // a fresh curve from that speed: the returned value never jumps.
    const progress = clamp((time - smoother.start) / (smoother.duration * 1000), 0, 1);
    const eased = progress * progress * (3 - 2 * progress);
    const current = smoother.from + (smoother.to - smoother.from) * eased;

    smoother.current = Number.isFinite(current) ? current : smoother.current;
    smoother.from = smoother.current;
    smoother.to = goal;
    smoother.start = time;
    smoother.duration = bpmRampSeconds(smoother.from, goal);
  }

  const progress = clamp((time - smoother.start) / (smoother.duration * 1000), 0, 1);
  const eased = progress * progress * (3 - 2 * progress);

  smoother.current = smoother.from + (smoother.to - smoother.from) * eased;

  return smoother.current;
}
