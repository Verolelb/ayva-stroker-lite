/**
 * Live axis values written by the auto surge and auto sway blocks.
 *
 * AyvaOutput animates the Output limit window of these axes; App.vue reads
 * these values to also drive the axis itself (L1 / L2) inside that window, so
 * auto surge moves surge and auto sway moves sway even when the playing stroke
 * keeps them still. A null entry means the auto block is off.
 */

const overrides = {
  stroke: null,
  surge: null,
  sway: null,
};

/** Set the normalized (0..1) value of one auto-driven axis, or null. */
export function setAutoAxisOverride (axis, value) {
  if (!(axis in overrides)) {
    return;
  }

  const number = Number(value);

  overrides[axis] = value !== null && value !== undefined && Number.isFinite(number)
    ? Math.min(1, Math.max(0, number))
    : null;
}

/** Current normalized value of one auto-driven axis, or null when off. */
export function getAutoAxisOverride (axis) {
  return overrides[axis] ?? null;
}
