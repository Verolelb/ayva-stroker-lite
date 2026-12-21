import Storage from './ayva-storage.js';
import { clamp } from './util.js';

/*
 * Size of one voice command step. These used to be fixed constants inside the
 * Output panel; they are now editable from the Voice Commands window and saved
 * per browser, so every user can tune how far a phrase moves the sliders.
 */

const storage = new Storage('voice-control');

export const STEP_FIELDS = [{
  key: 'strokeShift',
  label: 'Stroke height',
  hint: 'higher / lower',
  fallback: 0.05,
  min: 0.01,
  max: 0.5,
  input: 0.01,
}, {
  key: 'strokeRange',
  label: 'Stroke range',
  hint: 'wider / narrower',
  fallback: 0.1,
  min: 0.02,
  max: 0.5,
  input: 0.01,
}, {
  key: 'twistRange',
  label: 'Twist range',
  hint: 'more / less twist',
  fallback: 0.1,
  min: 0.02,
  max: 0.5,
  input: 0.01,
}, {
  key: 'bpm',
  label: 'BPM',
  hint: 'faster / slower',
  fallback: 5,
  min: 1,
  max: 30,
  input: 1,
  integer: true,
}];

/**
 * Keep one step inside its bounds. An empty or unreadable value falls back to
 * the default so a half-typed number never reaches a command.
 */
export function clampStep (key, value) {
  const field = STEP_FIELDS.find((entry) => entry.key === key);
  const number = Number(value);

  if (!field) {
    return number;
  }

  if (value === '' || value === null || value === undefined || !Number.isFinite(number)) {
    return field.fallback;
  }

  const clamped = clamp(number, field.min, field.max);

  return field.integer ? Math.round(clamped) : Math.round(clamped * 1000) / 1000;
}

/** The four steps as shipped. */
export function defaultSteps () {
  return STEP_FIELDS.reduce((steps, field) => {
    steps[field.key] = field.fallback;

    return steps;
  }, {});
}

/** Steps to use right now: whatever this browser saved, defaults otherwise. */
export function loadSteps () {
  const stored = storage.load('steps') || {};

  return STEP_FIELDS.reduce((steps, field) => {
    steps[field.key] = clampStep(field.key, stored[field.key]);

    return steps;
  }, {});
}

export function saveSteps (steps) {
  const saved = STEP_FIELDS.reduce((values, field) => {
    values[field.key] = clampStep(field.key, steps[field.key]);

    return values;
  }, {});

  storage.save('steps', saved);

  return saved;
}

/** Extended commands (axis name first, then the move): off by default. */
export function loadExtended () {
  return Boolean(storage.load('extended'));
}

export function saveExtended (enabled) {
  const value = Boolean(enabled);

  storage.save('extended', value);

  return value;
}

/** Confirmation beeps (selected function, applied move): off by default. */
export function loadBeeps () {
  return Boolean(storage.load('beeps'));
}

export function saveBeeps (enabled) {
  const value = Boolean(enabled);

  storage.save('beeps', value);

  return value;
}

/** Oldest voice log entries are dropped past this count. */
export const MAX_VOICE_LOG = 500;

/** Voice log entries saved in this browser, oldest first. */
export function loadVoiceLog () {
  const stored = storage.load('log');

  return Array.isArray(stored) ? stored : [];
}

/** Add one entry and keep only the newest ones. Returns the whole list. */
export function appendVoiceLog (entry) {
  const list = [...loadVoiceLog(), entry].slice(-MAX_VOICE_LOG);

  storage.save('log', list);

  return list;
}

export function clearVoiceLog () {
  storage.save('log', []);

  return [];
}
