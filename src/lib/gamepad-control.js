import { reactive } from 'vue';
import Storage from './ayva-storage.js';
import { clamp } from './util.js';

/**
 * Gamepad control for range sliders.
 *
 * Any controller exposed by the browser Gamepad API works (Xbox, PlayStation,
 * Switch, Wii, generic USB / Bluetooth pads on Windows). Each analog stick is
 * assigned to one slider: up/down shifts the whole range (both handles keep
 * their distance), right/left widens or narrows it around its center.
 */

const storage = new Storage('gamepad-settings');

/** Sliders that can be assigned to a stick, with their translation key. */
export const GAMEPAD_TARGETS = [
  { id: 'stroke', labelKey: 'axis.stroke' },
  { id: 'surge', labelKey: 'axis.surge' },
  { id: 'sway', labelKey: 'axis.sway' },
  { id: 'twist', labelKey: 'axis.twist' },
  { id: 'roll', labelKey: 'axis.roll' },
  { id: 'pitch', labelKey: 'axis.pitch' },
  { id: 'master', labelKey: 'output.all' },
  { id: 'bpm', labelKey: 'fp.bpmRange' },
  { id: 'pause-interval', labelKey: 'fp.pauseInterval' },
  { id: 'pause-duration', labelKey: 'fp.pauseDuration' },
  { id: 'acceleration', labelKey: 'fp.acceleration' },
  { id: 'pattern-duration', labelKey: 'fp.patternDuration' },
  { id: 'transition-duration', labelKey: 'fp.transitionDuration' },
  { id: 'twist-range', labelKey: 'fp.twistRange' },
];

const TARGET_IDS = new Set(GAMEPAD_TARGETS.map(({ id }) => id));

const DEFAULT_LEFT = 'stroke';
const DEFAULT_RIGHT = 'bpm';

const validTarget = (value, fallback) => (TARGET_IDS.has(value) ? value : fallback);

export const gamepadState = reactive({
  leftTarget: validTarget(storage.load('leftTarget'), DEFAULT_LEFT),
  rightTarget: validTarget(storage.load('rightTarget'), DEFAULT_RIGHT),
  connected: false,
  name: '',
});

/** Live sticks and buttons, used by the on-screen controller view. */
export const gamepadLive = reactive({
  left: { x: 0, y: 0 },
  right: { x: 0, y: 0 },
  buttons: [],
});

export function setStickTarget (stick, target) {
  if (!TARGET_IDS.has(target)) {
    return;
  }

  if (stick === 'left') {
    gamepadState.leftTarget = target;
    storage.save('leftTarget', target);
  } else if (stick === 'right') {
    gamepadState.rightTarget = target;
    storage.save('rightTarget', target);
  }
}

/* --------------------------------------------------------------------------
 * Slider registry
 * ------------------------------------------------------------------------ */

const sliders = new Map();

export function registerGamepadTarget (id, slider) {
  if (slider) {
    sliders.set(id, slider);
  }
}

export function unregisterGamepadTarget (id) {
  sliders.delete(id);
}

/* --------------------------------------------------------------------------
 * Polling loop
 * ------------------------------------------------------------------------ */

const DEADZONE = 0.15;
/** Share of the slider travel moved per second at full stick deflection. */
const SHIFT_SPEED = 0.55;
const SCALE_SPEED = 0.65;

const sticks = {
  left: {
    raw: null, target: null, axis: null, smooth: 0,
  },
  right: {
    raw: null, target: null, axis: null, smooth: 0,
  },
};

const HIDDEN_POLL_MS = 100;
// Background timers can be delayed (Edge throttles hidden pages), so accept a
// longer step when the page is hidden.
const MAX_VISIBLE_STEP = 0.025;
const MAX_HIDDEN_STEP = 1.1;

/*
 * Native gamepad bridge
 *
 * The Windows launcher (exe) reads an XInput controller itself and serves its
 * state at /api/gamepad. Edge stops delivering gamepad input when another app
 * has focus, so the app uses that source when it exists and keeps the browser
 * Gamepad API as a fallback.
 */
const NATIVE_POLL_MS = 33;

let running = false;
let frame = null;
let pollTimer = null;
let nativeTimer = null;
let nativeBridge = false;
let nativePad = null;
let nativeBusy = false;
let lastTime = 0;
let gamepadActions = {};
let previousButtons = [];
let activePadKey = '';

function deadzone (value) {
  const amount = Math.abs(value);

  if (amount <= DEADZONE) {
    return 0;
  }

  return Math.sign(value) * ((amount - DEADZONE) / (1 - DEADZONE));
}

function updateNativePad (data) {
  if (!data || !data.connected) {
    nativePad = null;
    return;
  }

  nativePad = {
    index: 0,
    id: data.id || 'Gamepad',
    connected: true,
    mapping: data.mapping || 'standard',
    axes: data.axes || [],
    buttons: data.buttons || [],
  };
}

function pollNativePad () {
  if (!running || !nativeBridge || nativeBusy) {
    return;
  }

  nativeBusy = true;

  fetch('/api/gamepad', { cache: 'no-store' })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      if (running && nativeBridge) {
        updateNativePad(data);
      }
    })
    .catch(() => {})
    .then(() => {
      nativeBusy = false;
    });
}

function startNativePad () {
  fetch('/api/gamepad', { cache: 'no-store' })
    .then((response) => {
      const type = response.headers.get('content-type') || '';

      if (!running || !response.ok || type.indexOf('application/json') !== 0) {
        return;
      }

      nativeBridge = true;
      pollNativePad();

      if (nativeTimer === null) {
        nativeTimer = setInterval(pollNativePad, NATIVE_POLL_MS);
      }
    })
    .catch(() => {});
}

function stopNativePad () {
  nativeBridge = false;
  nativePad = null;
  nativeBusy = false;

  if (nativeTimer !== null) {
    clearInterval(nativeTimer);
    nativeTimer = null;
  }
}

function getActiveGamepad () {
  if (nativePad) {
    return nativePad;
  }

  if (typeof navigator === 'undefined' || !navigator.getGamepads) {
    return null;
  }

  let pads = [];

  try {
    pads = Array.from(navigator.getGamepads()).filter((pad) => pad && pad.connected !== false);
  } catch (error) {
    return null;
  }

  if (!pads.length) {
    return null;
  }

  return pads.find((pad) => pad.mapping === 'standard') || pads[0];
}

function readSticks (pad) {
  const axes = Array.from(pad.axes || []).map(Number);

  // Standard mapping: axes 0/1 are the left stick, 2/3 the right stick.
  // Most non-standard pads use the same order when they expose four axes.
  const left = {
    x: deadzone(axes[0] || 0),
    y: -deadzone(axes[1] || 0), // Stick up = positive = widen the range.
  };
  const right = {
    x: axes.length >= 4 ? deadzone(axes[2] || 0) : 0,
    y: axes.length >= 4 ? -deadzone(axes[3] || 0) : 0,
  };

  return { left, right };
}

function isButtonPressed (button) {
  if (!button) {
    return false;
  }

  if (typeof button === 'object') {
    return Boolean(button.pressed) || Number(button.value) > 0.5;
  }

  return Boolean(button);
}

function updateLive (pad) {
  if (!pad) {
    gamepadLive.left.x = 0;
    gamepadLive.left.y = 0;
    gamepadLive.right.x = 0;
    gamepadLive.right.y = 0;

    if (gamepadLive.buttons.length) {
      gamepadLive.buttons = [];
    }

    return;
  }

  const axes = Array.from(pad.axes || []);
  const x0 = clamp(Number(axes[0]) || 0, -1, 1);
  const y0 = clamp(Number(axes[1]) || 0, -1, 1);
  const x1 = clamp(Number(axes[2]) || 0, -1, 1);
  const y1 = clamp(Number(axes[3]) || 0, -1, 1);

  if (Math.abs(gamepadLive.left.x - x0) > 0.004) gamepadLive.left.x = x0;
  if (Math.abs(gamepadLive.left.y - y0) > 0.004) gamepadLive.left.y = y0;
  if (Math.abs(gamepadLive.right.x - x1) > 0.004) gamepadLive.right.x = x1;
  if (Math.abs(gamepadLive.right.y - y1) > 0.004) gamepadLive.right.y = y1;

  const buttons = Array.from(pad.buttons || []).map(isButtonPressed);
  const changed = buttons.length !== gamepadLive.buttons.length
    || buttons.some((pressed, index) => pressed !== gamepadLive.buttons[index]);

  if (changed) {
    gamepadLive.buttons = buttons;
  }
}

function refreshConnection (pad) {
  if (pad) {
    const shortName = (pad.id || 'Gamepad').replace(/\s*\(.*$/, '').trim() || 'Gamepad';

    if (!gamepadState.connected) {
      gamepadState.connected = true;
    }

    if (gamepadState.name !== shortName) {
      gamepadState.name = shortName;
    }
  } else if (gamepadState.connected) {
    gamepadState.connected = false;
    gamepadState.name = '';
  }
}

function handleButtons (pad) {
  const padKey = `${pad.index ?? ''}:${pad.id || ''}`;
  const buttons = Array.from(pad.buttons || []).map(isButtonPressed);

  if (padKey !== activePadKey) {
    activePadKey = padKey;
    previousButtons = [];
  }

  // Wait one frame after (re)connecting so a button held at connection time
  // does not fire by itself.
  if (!previousButtons.length) {
    previousButtons = buttons;
    return;
  }

  const justPressed = (index) => Boolean(buttons[index]) && !previousButtons[index];

  // Standard mapping: 0 = bottom face button (A / Cross / B), 2 = left face
  // button (X / Square / Y).
  if (justPressed(0)) {
    gamepadActions.togglePlay?.();
  }

  if (justPressed(2)) {
    gamepadActions.home?.();
  }

  previousButtons = buttons;
}

function releaseStick (state) {
  state.raw = null;
  state.target = null;
  state.axis = null;
  state.smooth = 0;
}

function applyStick (stickKey, input, dt) {
  const state = sticks[stickKey];
  const active = input.x !== 0 || input.y !== 0;
  const targetId = stickKey === 'left' ? gamepadState.leftTarget : gamepadState.rightTarget;
  const slider = sliders.get(targetId);

  if (!active || !slider || slider.isDisabled?.()) {
    releaseStick(state);
    return;
  }

  if (!state.raw || state.target !== targetId) {
    const bounds = slider.getWindowBounds?.();

    if (!bounds) {
      releaseStick(state);
      return;
    }

    state.raw = bounds.values.slice();
    state.target = targetId;
    state.bounds = bounds;
    state.smooth = 0;
    // Lock the dominant direction for the whole stick movement: a slightly
    // diagonal push only moves one axis, and the lock holds until the stick
    // returns to rest.
    state.axis = Math.abs(input.y) >= Math.abs(input.x) ? 'y' : 'x';
  }

  const { min, max, minSpan } = state.bounds;
  const full = max - min;
  let [lo, hi] = state.raw;

  if (full <= 0) {
    releaseStick(state);
    return;
  }

  // Soften quick stick changes so the slider speeds up and slows down
  // gradually instead of jumping in a single frame.
  const target = state.axis === 'y' ? input.y : input.x;
  const blend = 1 - Math.exp(-dt / 0.045);

  state.smooth += (target - state.smooth) * blend;

  const horizontal = state.axis === 'x' ? state.smooth : 0;
  const vertical = state.axis === 'y' ? state.smooth : 0;

  // Left/right: shift both handles together, keeping the span.
  if (horizontal !== 0) {
    let delta = horizontal * SHIFT_SPEED * full * dt;
    const room = delta > 0 ? max - hi : lo - min;

    // Ease the movement near the slider ends instead of stopping abruptly.
    if (room <= 0) {
      delta = 0;
    } else if (room < full * 0.06) {
      delta *= Math.max(room / (full * 0.06), 0.05);
    }

    const shift = clamp(delta, min - lo, max - hi);

    lo += shift;
    hi += shift;
  }

  // Up/down: widen (up) or narrow (down) around the center.
  if (vertical !== 0) {
    const half = (vertical * SCALE_SPEED * full * dt) / 2;

    if (half > 0) {
      // Move each handle outward at the same speed. When a handle reaches
      // an edge, it stops without speeding up the other handle.
      lo = Math.max(min, lo - half);
      hi = Math.min(max, hi + half);
    } else {
      const span = hi - lo;
      const room = span - minSpan;
      let reduce = -half * 2;

      // Ease the last part of the narrowing instead of stopping abruptly.
      if (room <= 0) {
        reduce = 0;
      } else if (room < full * 0.06) {
        reduce *= Math.max(room / (full * 0.06), 0.05);
      }

      reduce = Math.min(reduce, room);

      const center = (lo + hi) / 2;
      const targetSpan = span - reduce;

      lo = center - targetSpan / 2;
      hi = center + targetSpan / 2;
    }
  }

  state.raw = [lo, hi];
  slider.setWindow(state.raw);
}

function step (time, hidden) {
  if (!running) {
    return;
  }

  const pad = getActiveGamepad();

  refreshConnection(pad);
  updateLive(pad);

  if (!pad) {
    releaseStick(sticks.left);
    releaseStick(sticks.right);
    previousButtons = [];
    activePadKey = '';
    lastTime = time;
    return;
  }

  handleButtons(pad);

  // Cap the step so a delayed frame cannot produce a sudden jump.
  const maxStep = hidden ? MAX_HIDDEN_STEP : MAX_VISIBLE_STEP;
  const dt = lastTime ? Math.min((time - lastTime) / 1000, maxStep) : 0;

  lastTime = time;

  if (dt <= 0) {
    return;
  }

  const { left, right } = readSticks(pad);

  applyStick('left', left, dt);
  applyStick('right', right, dt);
}

function tick (time) {
  if (!running) {
    return;
  }

  frame = requestAnimationFrame(tick);
  step(time, false);
}

function pollTick () {
  step(performance.now(), true);
}

function startPolling () {
  if (pollTimer === null) {
    pollTimer = setInterval(pollTick, HIDDEN_POLL_MS);
  }
}

function stopPolling () {
  if (pollTimer !== null) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

// Browsers pause requestAnimationFrame when the window is hidden, covered or
// minimized. A timer takes over so the gamepad still moves the sliders while
// another window is in front.
function onVisibilityChange () {
  lastTime = 0;

  if (document.hidden) {
    startPolling();
  } else {
    stopPolling();
  }
}

function onGamepadChange (event) {
  if (event.type === 'gamepadconnected' || event.type === 'gamepaddisconnected') {
    refreshConnection(getActiveGamepad());
  }
}

export function startGamepadControl (actions = {}) {
  if (running || typeof window === 'undefined') {
    return;
  }

  gamepadActions = actions;
  running = true;
  window.addEventListener('gamepadconnected', onGamepadChange);
  window.addEventListener('gamepaddisconnected', onGamepadChange);
  document.addEventListener('visibilitychange', onVisibilityChange);

  if (navigator.getGamepads) {
    refreshConnection(getActiveGamepad());
  }

  if (document.hidden) {
    startPolling();
  }

  startNativePad();

  if (frame === null) {
    frame = requestAnimationFrame(tick);
  }
}

export function stopGamepadControl () {
  running = false;

  if (frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
  }

  window.removeEventListener('gamepadconnected', onGamepadChange);
  window.removeEventListener('gamepaddisconnected', onGamepadChange);
  document.removeEventListener('visibilitychange', onVisibilityChange);
  stopPolling();
  stopNativePad();
  releaseStick(sticks.left);
  releaseStick(sticks.right);
  updateLive(null);
  previousButtons = [];
  activePadKey = '';
  gamepadActions = {};
  lastTime = 0;
}
