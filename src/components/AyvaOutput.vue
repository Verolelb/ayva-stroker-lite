<template>
  <div class="limits-container lil-gui root">
    <div class="title" style="padding-right: 0">
      <span>{{ $t('output.title') }}</span>

      <ayva-connected
        :connected="device.connected"
        :mode="mode"
        @click.stop="toggleConnection"
      />

      <edit-settings-icon
        :disabled="mode !== 'Stopped' || device.connected ? '' : null" class="settings icon"
        @click.stop="mode != 'Stopped' || device.connected ? '' : (showSettings=true)"
      />

      <button
        type="button"
        class="advanced-mode-button"
        :class="{ active: advancedMode }"
        :aria-pressed="advancedMode ? 'true' : 'false'"
        @click.stop="toggleAdvancedMode"
      >
        {{ $t('output.advancedMode') }}
      </button>
    </div>
    <div class="limits lil-gui children">
      <!-- Voice commands: they move the stroke and twist limit sliders below. -->
      <div class="voice-bar">
        <button
          class="voice-toggle"
          :class="{ listening: voiceListening }"
          :disabled="voiceSupported ? null : ''"
          :title="voiceToggleTitle"
          @click.stop="toggleVoice"
        >
          <microphone-icon class="voice-icon" />
          <span>{{ voiceListening ? $t('voice.listening') : $t('voice.voice') }}</span>
        </button>

        <ayva-dropdown
          v-model="voiceLanguage"
          class="voice-language"
          :options="voiceLanguageOptions"
          @change="onVoiceLanguageChange"
        />

        <span class="voice-status" :title="voiceStatus">{{ voiceDisplay }}</span>

        <span class="voice-extended">
          <label class="voice-extended-toggle" :title="$t('voice.extended') ">
            <input
              type="checkbox"
              class="voice-extended-input"
              :checked="voiceExtended"
              @change="onVoiceExtendedBarChange"
            >
            <span>{{ $t('voice.extendedShort') }}</span>
          </label>
          <button
            type="button"
            class="voice-extended-help"
            :title="$t('voice.extendedHelp')"
            :aria-label="$t('voice.extendedHelp')"
            @click.stop="showExtendedHelp = !showExtendedHelp"
          >
            ?
          </button>
          <div v-if="showExtendedHelp" class="voice-extended-popup">
            {{ $t('voice.extendedPopup') }}
          </div>
        </span>

        <span class="voice-extended">
          <label class="voice-extended-toggle" :title="$t('voice.beepsHelp')">
            <input
              type="checkbox"
              class="voice-extended-input"
              :checked="voiceBeeps"
              @change="onVoiceBeepsChange"
            >
            <span>{{ $t('voice.beepsShort') }}</span>
          </label>
        </span>

        <a class="voice-help-link" @click.stop="showVoiceHelp = true">{{ $t('voice.helpLink') }}</a>
      </div>

      <div v-if="voicePendingAxis" class="voice-pending">
        <span class="voice-pending-dot" />
        <span>{{ voicePendingText }}</span>
      </div>

      <template v-for="axis of axes" :key="axis">
        <div
          class="limit"
          :class="[axis, { 'voice-selected': voicePendingAxis === axis }]"
        >
          <div class="axis">
            {{ axisLabel(axis) }}
          </div>
          <!-- Gates whether the master "ALL" slider also drives this axis. -->
          <div class="checkbox">
            <ayva-checkbox
              v-model="allLimitsEnabled[axis]"
              :storage-key="allLimitsStorageKey(axis)"
            />
          </div>
          <ayva-slider
            :ref="(el) => registerGamepadSlider(axis, el)"
            class="axis-slider"
            :class="{ 'auto-driven': autoActive(axis) }"
            :options="sliderOptions"
            :model-value="limitValues[axis]"
            :disabled="autoActive(axis) ? '' : null"
            :storage-key="`${axis}-limit`"
            @update="onUpdate(axis, $event)"
          />
          <div class="axis max-axis">
            {{ maxLabel(axis) }}
          </div>
          <!-- Gates whether the master "max all" slider also drives this axis. -->
          <div class="checkbox">
            <ayva-checkbox
              v-model="allMaxEnabled[axis]"
              :storage-key="allMaxStorageKey(axis)"
            />
          </div>
          <ayva-slider
            :options="maxSliderOptions"
            :model-value="maxValues[axis]"
            :storage-key="maxStorageKey(axis)"
            @update="onMaxUpdate(axis, $event)"
          />
        </div>

        <div
          v-if="advancedMode && autoAxes.includes(axis)"
          class="auto-block"
          :class="{ enabled: autoActive(axis), open: autoOpen(axis), 'voice-selected': voicePendingAxis === 'auto:' + axis }"
        >
          <div class="auto-head">
            <div class="axis auto-label">
              <span>{{ autoTitle(axis) }}</span>
              <span class="new-badge">{{ $t('auto.new') }}</span>
            </div>
            <div class="checkbox">
              <ayva-checkbox
                v-model="autos[axis].enabled"
                @change="onAutoToggle(axis, $event)"
              />
            </div>
            <button
              type="button"
              class="auto-expand"
              :aria-expanded="autoOpen(axis) ? 'true' : 'false'"
              @click.stop="toggleAutoOpen(axis)"
            >
              <span class="auto-chevron">{{ autoOpen(axis) ? '▾' : '▸' }}</span>
              <span class="auto-expand-label">{{ autoOpen(axis) ? $t('common.collapse') : $t('common.expand') }}</span>
              <span v-if="!autoOpen(axis)" class="auto-summary">{{ autoSummary(axis) }}</span>
            </button>
          </div>
          <template v-if="autoOpen(axis)">
            <div class="auto-head auto-options-head">
              <div></div>
              <div></div>
              <div class="length-chip">
                <span>{{ $t('auto.length') }} <b>{{ autoLengthPct(axis) }} %</b></span>
                <span class="length-sub">{{ $t('auto.fromAxis', { axis: axisLabel(axis) }) }}</span>
              </div>
              <div class="barriers">
                <div class="barrier-head">
                  <span>{{ $t('auto.barriers') }}</span>
                  <span>{{ $t('auto.low') }} <b>{{ autoLowPct(axis) }} %</b> · {{ $t('auto.high') }} <b>{{ autoHighPct(axis) }} %</b></span>
                </div>
                <ayva-slider
                  :ref="(el) => setAutoSlider(axis, 'barrier', el)"
                  :options="barrierOptions"
                  :merge-tooltips="false"
                  :storage-key="autoStorageKey(axis, 'barriers')"
                  @update="onBarrierUpdate(axis, $event)"
                />
              </div>
            </div>
            <div class="auto-line">
              <div class="axis auto-bpm-label">
                <span>{{ $t('auto.bpm') }}</span>
                <span class="auto-bpm-bounds">{{ autoBpmBounds(axis) }}</span>
              </div>
              <div class="auto-line-content">
                <ayva-slider
                  :ref="(el) => setAutoSlider(axis, 'bpm', el)"
                  class="auto-slider"
                  :options="autoBpmOptions"
                  :storage-key="autoStorageKey(axis, 'bpm')"
                  @update="onAutoBpmUpdate(axis, $event)"
                />
                <span class="auto-note">{{ autoCycleNote(axis) }}</span>
              </div>
            </div>
            <div class="auto-line">
              <div class="axis">{{ $t('auto.shape') }}</div>
              <div class="auto-line-content">
                <span class="shape-end">{{ $t('auto.pointed') }}</span>
                <ayva-slider
                  :ref="(el) => setAutoSlider(axis, 'shape', el)"
                  class="auto-slider"
                  :options="shapeOptions"
                  :storage-key="autoStorageKey(axis, 'shape')"
                  @update="onShapeUpdate(axis, $event)"
                />
                <span class="shape-end">{{ $t('auto.rounded') }}</span>
                <span class="auto-note shape-name">{{ autoShapeName(axis) }}</span>
              </div>
            </div>
            <div class="auto-hint">{{ autoHint(axis) }}</div>
          </template>
        </div>

        <!-- Independent twist BPM: drives the twist axis at its own speed. -->
        <div
          v-if="axis === 'twist'"
          class="auto-block twist-bpm-block"
        >
          <div class="auto-line twist-bpm-line">
            <div class="axis auto-bpm-label">
              <span>{{ $t('twist.bpm') }}</span>
              <span class="auto-bpm-bounds">{{ twistBpmBounds() }}</span>
            </div>
            <div class="auto-line-content">
              <ayva-slider
                :ref="(el) => setTwistBpmSlider(el)"
                class="auto-slider"
                :options="twistBpmOptions"
                storage-key="free-play-twist-bpm"
                @update="onTwistBpmUpdate"
              />
              <span class="auto-note">{{ twistCycleNote() }}</span>
            </div>
          </div>
        </div>
      </template>

      <!-- Master sliders: one value applied to every axis at once. -->
      <div class="limit all-limits" :class="{ 'voice-selected': voicePendingAxis === 'master' }">
        <div class="axis">
          {{ $t('output.all') }}
        </div>
        <!-- Checked when every axis is enabled: toggles the whole column. -->
        <div class="checkbox">
          <ayva-checkbox v-model="allLimitsChecked" />
        </div>
        <ayva-slider
          :ref="(el) => registerGamepadSlider('master', el)"
          :options="sliderOptions"
          storage-key="all-limits"
          @update="onAllLimitsUpdate"
        />
        <div class="axis max-axis">
          {{ $t('output.maxAll') }}
        </div>
        <div class="checkbox">
          <ayva-checkbox v-model="allMaxChecked" />
        </div>
        <ayva-slider
          :options="maxSliderOptions"
          storage-key="max-all"
          @update="onAllMaxUpdate"
        />
      </div>
    </div>

    <ayva-modal :show="showSettings" lil-gui>
      <ayva-settings ref="ayvaSettings" @close="showSettings = false" />
    </ayva-modal>

    <!-- Floating, draggable while the app keeps running behind it. -->
    <ayva-voice-help
      v-if="showVoiceHelp"
      :error="voiceError"
      :extended="voiceExtended"
      :log="voiceLog"
      @close="showVoiceHelp = false"
      @change="onVoiceStepsChange"
      @extended="onVoiceExtendedChange"
      @clear-log="onClearVoiceLog"
    />
  </div>
</template>

<script>
import AyvaSlider from './widgets/AyvaSlider.vue';
import AyvaCheckbox from './widgets/AyvaCheckbox.vue';
import AyvaDropdown from './widgets/AyvaDropdown.vue';
import AyvaConnected from './AyvaConnected.vue';
import AyvaSettings from './AyvaSettings.vue';
import AyvaModal from './AyvaModal.vue';
import AyvaVoiceHelp from './AyvaVoiceHelp.vue';
import { makeCollapsible, clamp, formatter } from '../lib/util.js';
import Storage from '../lib/ayva-storage.js';
import VoiceControl from '../lib/voice-control.js';
import { LANGUAGES, parseCommands, parsePrefix } from '../lib/voice-commands.js';
import {
  appendVoiceLog,
  clearVoiceLog,
  loadBeeps,
  loadExtended,
  loadSteps,
  loadVoiceLog,
  saveBeeps,
  saveExtended,
} from '../lib/voice-settings.js';
import { commandLabel } from '../lib/i18n.js';
import { setTwistBpmRange } from '../lib/twist-bpm.js';
import { createBpmSmoother, isBpmSmooth, resetBpmSmoother, stepBpmSmoother } from '../lib/bpm-smooth.js';
import { registerGamepadTarget, unregisterGamepadTarget } from '../lib/gamepad-control.js';

const sliderStorage = new Storage('slider-value');
const voiceStorage = new Storage('voice-control');

/**
 * Maps every Output axis to the free play parameter that limits its motion.
 * The stroke axis keeps the historical "max-amplitude" name so existing saved
 * values (and scripts reading `parameters.maxAmplitude`) keep working.
 */
const MAX_PARAMETERS = {
  stroke: 'max-amplitude',
  surge: 'max-surge',
  sway: 'max-sway',
  twist: 'max-twist',
  roll: 'max-roll',
  pitch: 'max-pitch',
};

/** Every axis of the Output panel, in display order. */
const AXES = ['stroke', 'surge', 'sway', 'twist', 'roll', 'pitch'];

/** Builds the per-axis map that tells whether a master slider drives an axis. */
const everyAxisEnabled = (enabled) => AXES.reduce((map, axis) => {
  map[axis] = enabled;

  return map;
}, {});

/*
 * Voice commands
 *
 * They drive the stroke and twist limit sliders. Both use a 0..1 travel and
 * keep at least 0.1 between their handles, so the helpers stay inside that.
 */

/** Smallest distance between the two handles of a limit slider. */
const MIN_SPAN = 0.1;

const roundLimit = (value) => Math.round(value * 1000) / 1000;

/** Move a [min, max] window up or down without changing its span. */
function shiftLimits ([min, max], delta) {
  const shift = clamp(delta, -min, 1 - max);

  return [roundLimit(min + shift), roundLimit(max + shift)];
}

/** Widen (positive delta) or narrow (negative delta) a window, keeping its center. */
function scaleLimits ([min, max], delta) {
  const center = (min + max) / 2;
  const span = clamp(max - min + delta, MIN_SPAN, 1);

  let from = center - span / 2;
  let to = center + span / 2;

  // Keep the window inside 0..1 by sliding it back when one side hits an edge.
  if (from < 0) {
    to -= from;
    from = 0;
  }

  if (to > 1) {
    from -= to - 1;
    to = 1;
  }

  return [roundLimit(Math.max(0, from)), roundLimit(to)];
}

const formatLimits = ([min, max]) => `${Math.round(min * 100)}% – ${Math.round(max * 100)}%`;

const formatBpm = (range) => {
  if (!Array.isArray(range) || range.length < 2) {
    return '';
  }

  return `${Math.round(Number(range[0]))} – ${Math.round(Number(range[1]))} BPM`;
};

// Kept out of Vue's data so the native SpeechRecognition object is never proxied.
let voiceControl = null;

/*
 * Extended commands heard in two parts: the axis name alone ("surge") is kept
 * for a few seconds, and the next sentence is tried with it in front.
 */
const PREFIX_WAIT_MS = 8000;
let voicePendingPrefix = null;
let voicePrefixTimer = null;

// Small audio context for the confirmation beeps (created on a user click).
let voiceAudio = null;
let voiceUnlockBound = false;
const voiceToneCache = new Map();

/** Tiny WAV data URL for one confirmation tone (no asset file needed). */
function voiceToneUrl (frequency, duration) {
  const key = `${frequency}:${duration}`;

  if (!voiceToneCache.has(key)) {
    const rate = 16000;
    const samples = Math.round(rate * duration);
    const buffer = new ArrayBuffer(44 + samples * 2);
    const view = new DataView(buffer);
    const writeText = (offset, text) => {
      for (let index = 0; index < text.length; index += 1) {
        view.setUint8(offset + index, text.charCodeAt(index));
      }
    };

    writeText(0, 'RIFF');
    view.setUint32(4, 36 + samples * 2, true);
    writeText(8, 'WAVE');
    writeText(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeText(36, 'data');
    view.setUint32(40, samples * 2, true);

    for (let index = 0; index < samples; index += 1) {
      const time = index / rate;
      const attack = Math.min(1, time / 0.012);
      const release = Math.min(1, (duration - time) / 0.04);
      const envelope = Math.max(0, Math.min(attack, release));
      const wave = Math.sin(2 * Math.PI * frequency * time) + (0.35 * Math.sin(4 * Math.PI * frequency * time));
      const value = Math.max(-1, Math.min(1, wave * envelope * 0.5));

      view.setInt16(44 + index * 2, Math.round(value * 32767), true);
    }

    const bytes = new Uint8Array(buffer);
    let binary = '';

    for (let index = 0; index < bytes.length; index += 1) {
      binary += String.fromCharCode(bytes[index]);
    }

    voiceToneCache.set(key, `data:audio/wav;base64,${btoa(binary)}`);
  }

  return voiceToneCache.get(key);
}

/** Wake the audio context on any click or key press so beeps are not blocked. */
function unlockVoiceAudioContext () {
  if (typeof window === 'undefined') {
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return;
  }

  if (!voiceAudio) {
    try {
      voiceAudio = new AudioContextClass();
    } catch (error) {
      voiceAudio = null;

      return;
    }
  }

  if (voiceAudio.state === 'suspended') {
    voiceAudio.resume().catch(() => {});
  }
}

/*
 * The browser ends a continuous recognition session after a silence and the
 * app restarts it at once. That short gap is not a microphone problem: the
 * "reconnecting" status only shows when the restart takes noticeably longer
 * (network error, microphone busy).
 */
const RECONNECT_SHOW_MS = 900;
let voiceReconnectTimer = null;

/*
 * Auto stroke
 *
 * The stroke window keeps the length selected on the "stroke" slider and
 * glides between two barriers (low point, high point), shaped as a wave at
 * its own BPM. Plain stroke voice commands are ignored while it is on and
 * the stroke slider is locked. Its own commands ("auto stroke on", "auto
 * stroke faster", ...) only work when the extended commands option is on.
 */
// Axes that get an automatic block: stroke (course), surge (avance), sway (latéral).
const AUTO_AXES = ['stroke', 'surge', 'sway'];
const AUTO_MIN_STEP = 0.01;
const AUTO_BPM_MIN = 1;
const AUTO_BPM_MAX = 120;
// Smallest gap between the two auto BPM handles, and slider step.
const AUTO_BPM_GAP = 0.1;
const AUTO_BPM_DEFAULT_LOW = 20;
const AUTO_BPM_DEFAULT_HIGH = 40;
const AUTO_TITLE_KEYS = {
  stroke: 'auto.title',
  surge: 'auto.titleSurge',
  sway: 'auto.titleSway',
};

/** Storage key of one auto block setting (same stroke keys as before). */
const autoKey = (axis, name) => `free-play-auto-${axis}-${name}`;

const roundBpm = (value) => Math.round(value * 10) / 10;

/** Keep an auto BPM range inside 1..120, ordered, with at least 0.1 between handles. */
function clampAutoBpmRange (first, second) {
  let low = Number(first);
  let high = Number(second);

  if (!Number.isFinite(low)) {
    low = AUTO_BPM_DEFAULT_LOW;
  }

  if (!Number.isFinite(high)) {
    high = low + AUTO_BPM_GAP;
  }

  if (low > high) {
    [low, high] = [high, low];
  }

  low = clamp(roundBpm(low), AUTO_BPM_MIN, AUTO_BPM_MAX);
  high = clamp(roundBpm(high), AUTO_BPM_MIN, AUTO_BPM_MAX);

  if (high - low < AUTO_BPM_GAP - 1e-9) {
    high = roundBpm(Math.min(AUTO_BPM_MAX, low + AUTO_BPM_GAP));

    if (high - low < AUTO_BPM_GAP - 1e-9) {
      low = roundBpm(Math.max(AUTO_BPM_MIN, high - AUTO_BPM_GAP));
    }
  }

  return [low, high];
}

/** One-decimal BPM label, without a trailing ".0". */
const formatBpmValue = (value) => String(roundBpm(value)).replace('.', ',');

/** Random BPM inside the low/high bounds, for one round trip. */
function randomAutoBpm (low, high) {
  const min = Math.min(low, high);
  const max = Math.max(low, high);

  return min === max ? min : min + Math.random() * (max - min);
}

/** One auto axis block: off and collapsed, with the default settings. */
function createAutoState () {
  return {
    enabled: false,
    open: false,
    len: 0.6,
    low: 0.1,
    high: 0.9,
    bpmLow: AUTO_BPM_DEFAULT_LOW,
    bpmHigh: AUTO_BPM_DEFAULT_HIGH,
    shape: 50,
  };
}

// Kept out of Vue's data: updated every frame, nothing renders from it.
function createAutoAnim () {
  return {
    running: false,
    rafId: null,
    timer: null,
    lastTime: 0,
    phase: 0,
    bpm: AUTO_BPM_DEFAULT_LOW,
    targetBpm: AUTO_BPM_DEFAULT_LOW,
    smoother: createBpmSmoother(),
    center: 0.5,
  };
}

const autoAnims = {};
// Auto sliders per axis (barriers, own BPM, shape), set through function refs.
const autoSliders = {};
// Twist BPM slider (inside the axis template loop, so a function ref is needed).
let twistBpmSlider = null;

AUTO_AXES.forEach((axis) => {
  autoAnims[axis] = createAutoAnim();
  autoSliders[axis] = { barrier: null, bpm: null, shape: null };
});

// Axis limit sliders registered for the auto axes, driven by the animation.
const axisSliderRefs = { stroke: null, surge: null, sway: null };
// The Master limit slider: voice master commands move this very slider, so the
// per-axis checkboxes and the auto guards apply exactly as on screen.
let masterSliderRef = null;
const autoPanelStorage = new Storage('auto-panel-open');
const checkboxStorage = new Storage('checkbox-value');
const advancedModeStorage = checkboxStorage;
const ADVANCED_MODE_KEY = 'free-play-auto-advanced';

function loadAdvancedMode () {
  return advancedModeStorage.load(ADVANCED_MODE_KEY) === true;
}

function storedNumber (key, fallback) {
  const raw = sliderStorage.load(key);

  if (raw === null || raw === undefined || raw === '') {
    return fallback;
  }

  const value = Number(Array.isArray(raw) ? raw[0] : raw);

  return Number.isFinite(value) ? value : fallback;
}

/**
 * Normalized wave, from 0 to 1, for a phase in cycles.
 * shape 50 = simple sine, 0 = pointed (triangle), 100 = rounded (smoothstep).
 */
function autoWave (phase, shape) {
  const fraction = ((phase % 1) + 1) % 1;
  const sine = (1 - Math.cos(fraction * Math.PI * 2)) / 2;
  const amount = clamp((Number(shape) - 50) / 50, -1, 1);

  if (amount < 0) {
    const triangle = 1 - Math.abs(fraction * 2 - 1);

    return sine + (triangle - sine) * -amount;
  }

  const smooth = sine * sine * (3 - 2 * sine);

  return sine + (smooth - sine) * amount;
}

export default {
  components: {
    AyvaSlider,
    AyvaCheckbox,
    AyvaDropdown,
    AyvaConnected,
    AyvaSettings,
    AyvaModal,
    AyvaVoiceHelp,
  },

  inject: {
    device: {
      from: 'globalDevice',
    },
    parameters: {
      from: 'globalParameters',
    },
  },

  props: {
    mode: {
      type: String,
      default: null,
    },
    // True during a random Free Play pause: the auto windows hold still.
    autoPaused: {
      type: Boolean,
      default: false,
    },
  },

  emits: ['update-limits', 'update-parameters', 'request-connection', 'disconnect', 'voice-bpm', 'voice-action'],

  data () {
    return {
      axes: AXES,
      sliderOptions: {
        start: [0.2, 0.8],
        tooltips: true,
        margin: 0.1,
        connect: true,
        range: {
          min: [0],
          max: [1],
        },
      },
      // Mirrors the original "Max Amplitude" slider (100% = no limit).
      maxSliderOptions: {
        range: { min: 10, max: 100 },
        start: [100],
        step: 1,
      },
      // Last known value of every axis slider, bound back as :model-value so
      // the master sliders can move them all at once.
      limitValues: {},
      maxValues: {},
      // Checkbox per axis: when unchecked, the matching master slider leaves
      // that axis alone. Checked by default, persisted like the sliders.
      allLimitsEnabled: everyAxisEnabled(true),
      allMaxEnabled: everyAxisEnabled(true),
      /*
       * While the sliders replay their stored value the matching "update" must
       * not be taken for a user move: the two master sliders restore their own
       * value on open, and applying it would overwrite the six per-axis ones.
       * Cleared at the end of mounted(), once every slider has restored itself.
       */
      restoring: true,
      showSettings: false,

      // Voice commands.
      showVoiceHelp: false,
      voiceLanguage: 'en-US',
      voiceListening: false,
      voiceInterim: '',
      voiceStatus: '',
      // Size of one command step, editable from the Voice Commands window.
      voiceSteps: loadSteps(),
      // Axis-prefixed commands ("stroke wider"): off by default.
      voiceExtended: loadExtended(),
      // Confirmation beeps (selected function, applied move): off by default.
      voiceBeeps: loadBeeps(),
      // Axis (or "auto") selected by voice and waiting for its move.
      voicePendingAxis: '',
      // Local voice report: last recognized sentences and errors.
      voiceLog: loadVoiceLog(),
      // True when the speech session takes a while to restart.
      voiceReconnecting: false,
      // Last error code of the current listening session ('' when none).
      voiceErrorCode: '',
      // Short explanation bubble of the extended commands checkbox.
      showExtendedHelp: false,
      // Last recognition problem, shown in the Voice commands window only.
      voiceError: '',

      // Auto blocks (stroke, surge, sway): hidden and disabled until the
      // advanced mode button is turned on.
      advancedMode: loadAdvancedMode(),
      autoAxes: AUTO_AXES,
      autos: AUTO_AXES.reduce((map, axis) => {
        map[axis] = createAutoState();

        return map;
      }, {}),
      autoReady: false,
      barrierOptions: {
        start: [0.1, 0.9],
        step: 0.01,
        margin: 0.05,
        connect: true,
        behaviour: 'drag-all tap',
        tooltips: false,
        range: { min: 0, max: 1 },
        format: formatter(2),
      },
      autoBpmOptions: {
        start: [AUTO_BPM_DEFAULT_LOW, AUTO_BPM_DEFAULT_HIGH],
        step: AUTO_BPM_GAP,
        margin: AUTO_BPM_GAP,
        connect: true,
        behaviour: 'drag-all tap',
        range: { min: AUTO_BPM_MIN, max: AUTO_BPM_MAX },
        format: formatter(1, ' BPM'),
      },
      twistBpmLow: AUTO_BPM_DEFAULT_LOW,
      twistBpmHigh: AUTO_BPM_DEFAULT_HIGH,
      twistBpmOptions: {
        start: [AUTO_BPM_DEFAULT_LOW, AUTO_BPM_DEFAULT_HIGH],
        step: AUTO_BPM_GAP,
        margin: AUTO_BPM_GAP,
        connect: true,
        behaviour: 'drag-all tap',
        range: { min: AUTO_BPM_MIN, max: AUTO_BPM_MAX },
        format: formatter(1, ' BPM'),
      },
      shapeOptions: {
        start: [50],
        step: 1,
        connect: true,
        range: { min: 0, max: 100 },
        format: formatter(0),
      },
    };
  },

  computed: {
    /*
     * Checkboxes of the master row: checked while every axis is enabled. Toggling
     * them flips the whole column at once.
     */
    allLimitsChecked: {
      get () {
        return this.axes.every((axis) => this.allLimitsEnabled[axis]);
      },
      set (checked) {
        this.axes.forEach((axis) => {
          this.allLimitsEnabled[axis] = checked;
        });
      },
    },

    allMaxChecked: {
      get () {
        return this.axes.every((axis) => this.allMaxEnabled[axis]);
      },
      set (checked) {
        this.axes.forEach((axis) => {
          this.allMaxEnabled[axis] = checked;
        });
      },
    },

    voiceSupported () {
      return VoiceControl.supported;
    },

    voiceLanguageOptions () {
      return LANGUAGES.map((language) => ({
        key: language.code,
        label: language.label,
      }));
    },

    voiceDisplay () {
      if (this.voiceInterim) {
        return `“${this.voiceInterim}”`;
      }

      if (this.voiceReconnecting && this.voiceListening) {
        return this.$t('voice.reconnecting');
      }

      if (this.voiceStatus) {
        return this.voiceStatus;
      }

      return this.voiceListening ? this.$t('voice.say') : this.$t('voice.off');
    },

    voiceToggleTitle () {
      if (!this.voiceSupported) {
        return this.$t('voice.unavailable');
      }

      return this.voiceListening ? this.$t('voice.stop') : this.$t('voice.start');
    },

    /** Banner shown while an axis (or auto stroke) is selected and awaits its move. */
    voicePendingText () {
      if (!this.voicePendingAxis) {
        return '';
      }

      if (this.voicePendingAxis.startsWith('auto:')) {
        const axis = this.voicePendingAxis.slice(5);

        return this.$t('voice.pendingAuto', { axis: this.axisLabel(axis) });
      }

      const label = this.voicePendingAxis === 'master' ? this.$t('output.all') : this.axisLabel(this.voicePendingAxis);

      return this.$t('voice.pendingAxis', { axis: label });
    },
  },

  watch: {
    // A random Free Play pause holds the waves where they are, then they go on
    // from the same point when the stroke resumes.
    autoPaused (paused) {
      if (!this.autoReady) {
        return;
      }

      AUTO_AXES.forEach((axis) => {
        if (!this.autos[axis].enabled) {
          return;
        }

        if (paused) {
          this.stopAutoLoop(axis);
        } else if (this.mode !== 'Stopped') {
          this.startAutoLoop(axis);
        }
      });
    },

    // Stop pauses the waves where they are; Play resumes from the same point.
    mode (mode) {
      if (!this.autoReady) {
        return;
      }

      AUTO_AXES.forEach((axis) => {
        if (!this.autos[axis].enabled) {
          return;
        }

        if (mode === 'Stopped') {
          this.stopAutoLoop(axis);
        } else {
          this.startAutoLoop(axis);
        }
      });
    },
  },

  beforeMount () {
    // Older versions saved a single auto BPM value; turn it into a two-handle
    // range before the BPM sliders restore their stored value.
    AUTO_AXES.forEach((axis) => {
      const stored = sliderStorage.load(autoKey(axis, 'bpm'));

      if (stored === null || stored === undefined || stored === '') {
        return;
      }

      const list = Array.isArray(stored) ? stored : [stored];

      if (list.length >= 2) {
        return;
      }

      const first = Number(list[0]);

      if (Number.isFinite(first)) {
        const [low, high] = clampAutoBpmRange(first, first + AUTO_BPM_GAP);

        sliderStorage.save(autoKey(axis, 'bpm'), [low, high]);
      }
    });
  },

  mounted () {
    makeCollapsible(this.$el);

    // Push every max value once so the controller always has them. Sliders
    // restored from storage emit on their own, but untouched ones do not.
    this.axes.forEach((axis) => {
      const stored = sliderStorage.load(this.maxStorageKey(axis));
      this.onMaxUpdate(axis, stored ?? this.maxSliderOptions.start);
    });

    // Children are mounted before their parent, so every slider has replayed
    // its stored value by now: from here on an update comes from the user.
    this.restoring = false;

    this.initVoice();
    this.initAuto();

    // Any click outside the explanation bubble closes it.
    this.closeExtendedHelp = () => {
      this.showExtendedHelp = false;
    };
    document.addEventListener('click', this.closeExtendedHelp);
  },

  beforeUnmount () {
    document.removeEventListener('click', this.closeExtendedHelp);
    this.clearVoicePendingPrefix();
    clearTimeout(voiceReconnectTimer);
    voiceReconnectTimer = null;

    if (voiceControl) {
      voiceControl.stop();
      voiceControl = null;
    }

    AUTO_AXES.forEach((axis) => {
      this.stopAutoLoop(axis);
      axisSliderRefs[axis] = null;
    });
    masterSliderRef = null;

    AXES.forEach((axis) => unregisterGamepadTarget(axis));

    unregisterGamepadTarget('master');
  },

  methods: {
    registerGamepadSlider (target, slider) {
      if (slider) {
        if (AUTO_AXES.includes(target)) {
          axisSliderRefs[target] = slider;
        }

        if (target === 'master') {
          masterSliderRef = slider;
        }

        registerGamepadTarget(target, slider);
      } else {
        if (AUTO_AXES.includes(target)) {
          axisSliderRefs[target] = null;
        }

        if (target === 'master') {
          masterSliderRef = null;
        }

        unregisterGamepadTarget(target);
      }
    },

    maxParameterName (axis) {
      return MAX_PARAMETERS[axis];
    },

    maxLabel (axis) {
      return this.$t(`axis.max.${axis}`);
    },

    axisLabel (axis) {
      return this.$t(`axis.${axis}`);
    },

    maxStorageKey (axis) {
      return `free-play-${MAX_PARAMETERS[axis]}`;
    },

    allLimitsStorageKey (axis) {
      return `all-limits-${axis}`;
    },

    allMaxStorageKey (axis) {
      return `all-max-${axis}`;
    },

    onMaxUpdate (axis, values) {
      const value = Number(Array.isArray(values) ? values[0] : values);

      // Keep the value in sync so a later "max all" drag can move this handle.
      this.maxValues[axis] = value;

      this.$emit('update-parameters', {
        name: this.maxParameterName(axis),
        value: [value],
      });
    },

    onUpdate (axis, values) {
      // The animation drives the window while the axis auto block is on.
      if (this.autoActive(axis)) {
        return;
      }

      const [min, max] = values;

      // Keep the values in sync so a later "ALL" drag can move these handles.
      this.limitValues[axis] = [min, max];

      this.updateLimit(axis, min, max);
    },

    /*
     * The master sliders only write into limitValues / maxValues. Those maps are
     * bound to the axis sliders as :model-value, so the new values move all six
     * handles at once and each of them emits its usual update event.
     */
    onAllLimitsUpdate (values) {
      // Replayed a stored value instead of a real drag.
      if (this.restoring) {
        return;
      }

      const [min, max] = values.map((value) => Number(value));

      this.axes.forEach((axis) => {
        // Unchecked axes keep their own limits. An auto block owns its axis
        // window while it is on: the master slider leaves it alone.
        if (!this.allLimitsEnabled[axis] || this.autoActive(axis)) {
          return;
        }

        this.limitValues[axis] = [min, max];
      });
    },

    onAllMaxUpdate (values) {
      // Replayed a stored value instead of a real drag.
      if (this.restoring) {
        return;
      }

      const value = Number(Array.isArray(values) ? values[0] : values);

      this.axes.forEach((axis) => {
        // Unchecked axes keep their own max value.
        if (!this.allMaxEnabled[axis]) {
          return;
        }

        this.maxValues[axis] = value;
      });
    },

    updateLimit (axis, min, max) {
      const limits = {
        min: Number(min),
        max: Number(max),
      };

      this.$emit('update-limits', {
        name: axis,
        limits,
      });
    },

    /* ---------------------------------------------------------------------
     * Auto blocks (stroke, surge, sway)
     * ------------------------------------------------------------------- */

    autoActive (axis) {
      return this.advancedMode && Boolean(this.autos[axis] && this.autos[axis].enabled);
    },

    toggleAdvancedMode () {
      this.setAdvancedMode(!this.advancedMode);
    },

    setAdvancedMode (enabled) {
      const next = Boolean(enabled);

      if (next === this.advancedMode) {
        return;
      }

      this.advancedMode = next;
      advancedModeStorage.save(ADVANCED_MODE_KEY, next);

      if (next) {
        // Advanced mode starts with the three auto blocks collapsed.
        AUTO_AXES.forEach((axis) => {
          this.autos[axis].open = false;
          autoPanelStorage.save(axis, false);
        });
        return;
      }

      // Leaving advanced mode turns every auto block off completely.
      AUTO_AXES.forEach((axis) => {
        this.stopAutoLoop(axis);
        checkboxStorage.save(autoKey(axis, 'enabled'), false);

        if (this.autos[axis].enabled) {
          this.autos[axis].enabled = false;
          this.disableAuto(axis);
        }
      });

      if (this.voicePendingAxis.startsWith('auto:')) {
        this.clearVoicePendingPrefix();
      }
    },

    autoOpen (axis) {
      return Boolean(this.autos[axis] && this.autos[axis].open);
    },

    toggleAutoOpen (axis) {
      const open = !this.autos[axis].open;

      this.autos[axis].open = open;
      autoPanelStorage.save(axis, open);
    },

    autoTitle (axis) {
      return this.$t(AUTO_TITLE_KEYS[axis] || 'auto.title');
    },

    autoStorageKey (axis, name) {
      return autoKey(axis, name);
    },

    autoLengthPct (axis) {
      return Math.round(this.autos[axis].len * 100);
    },

    autoLowPct (axis) {
      return Math.round(this.autos[axis].low * 100);
    },

    autoHighPct (axis) {
      return Math.round(this.autos[axis].high * 100);
    },

    autoBpmBounds (axis) {
      const { bpmLow, bpmHigh } = this.autos[axis];
      const low = formatBpmValue(bpmLow);
      const high = formatBpmValue(bpmHigh);

      return `${low} – ${high} BPM`;
    },

    autoCycleNote (axis) {
      const { bpmLow, bpmHigh } = this.autos[axis];
      const slowest = (60 / Math.min(bpmLow, bpmHigh)).toFixed(1).replace('.', ',');
      const fastest = (60 / Math.max(bpmLow, bpmHigh)).toFixed(1).replace('.', ',');
      const seconds = fastest === slowest ? slowest : `${fastest}–${slowest}`;

      return this.$t('auto.cycle', { seconds });
    },

    autoShapeName (axis) {
      const { shape } = this.autos[axis];

      if (shape <= 35) {
        return this.$t('auto.pointed');
      }

      if (shape >= 65) {
        return this.$t('auto.rounded');
      }

      return this.$t('auto.sine');
    },

    autoHint (axis) {
      const state = this.autos[axis];
      const axisName = this.axisLabel(axis);

      if (!state.enabled) {
        return this.$t('auto.hintOff', { axis: axisName });
      }

      const gap = state.high - state.low;

      if (gap - state.len <= 0.001) {
        return this.$t('auto.hintFlat', { axis: axisName });
      }

      return this.$t('auto.hintOn', { axis: axisName });
    },

    autoSummary (axis) {
      return `${this.autoLengthPct(axis)} % · ${this.autoLowPct(axis)}–${this.autoHighPct(axis)} % · ${this.autoBpmBounds(axis)}`;
    },

    twistBpmBounds () {
      const low = formatBpmValue(this.twistBpmLow);
      const high = formatBpmValue(this.twistBpmHigh);

      return `${low} – ${high} BPM`;
    },

    twistCycleNote () {
      const slowest = (60 / Math.min(this.twistBpmLow, this.twistBpmHigh)).toFixed(1).replace('.', ',');
      const fastest = (60 / Math.max(this.twistBpmLow, this.twistBpmHigh)).toFixed(1).replace('.', ',');
      const seconds = fastest === slowest ? slowest : `${fastest}–${slowest}`;

      return this.$t('auto.cycle', { seconds });
    },

    setAutoSlider (axis, name, slider) {
      if (autoSliders[axis]) {
        autoSliders[axis][name] = slider;
      }
    },

    initAuto () {
      AUTO_AXES.forEach((axis) => {
        const state = this.autos[axis];
        const current = this.currentLimits(axis);
        const span = Math.abs(current[1] - current[0]);
        const storedLen = storedNumber(autoKey(axis, 'length'), null);
        const len = clamp(storedLen !== null && storedLen > 0 ? storedLen : span, AUTO_MIN_STEP, 1);

        const storedBarriers = sliderStorage.load(autoKey(axis, 'barriers'));
        let low = 0.1;
        let high = 0.9;

        if (Array.isArray(storedBarriers) && storedBarriers.length === 2) {
          const a = Number(storedBarriers[0]);
          const b = Number(storedBarriers[1]);

          if (Number.isFinite(a) && Number.isFinite(b)) {
            low = clamp(Math.min(a, b), 0, 1);
            high = clamp(Math.max(a, b), 0, 1);
          }
        }

        const storedBpm = sliderStorage.load(autoKey(axis, 'bpm'));
        let bpmLow = AUTO_BPM_DEFAULT_LOW;
        let bpmHigh = AUTO_BPM_DEFAULT_HIGH;

        if (storedBpm !== null && storedBpm !== undefined && storedBpm !== '') {
          // Older versions stored one fixed value: turn it into a very narrow range.
          const list = Array.isArray(storedBpm) ? storedBpm : [storedBpm];
          const first = Number(list[0]);
          const second = list.length > 1 ? Number(list[1]) : first + AUTO_BPM_GAP;

          if (Number.isFinite(first) && Number.isFinite(second)) {
            [bpmLow, bpmHigh] = clampAutoBpmRange(first, second);
          }
        }

        const shape = clamp(Math.round(storedNumber(autoKey(axis, 'shape'), 50)), 0, 100);
        const open = Boolean(autoPanelStorage.load(axis));

        state.len = len;
        state.low = low;
        state.high = high;
        state.bpmLow = bpmLow;
        state.bpmHigh = bpmHigh;
        state.shape = shape;
        state.open = open;
        // Without advanced mode the auto block is off, whatever was saved.
        // The stored choice is read here, not replayed by the checkbox on
        // mount: that replay used to call disableAuto() and move the axis.
        const storedEnabled = checkboxStorage.load(autoKey(axis, 'enabled'));
        state.enabled = this.advancedMode && storedEnabled === true;
        if (!this.advancedMode) {
          checkboxStorage.save(autoKey(axis, 'enabled'), false);
        }

        // When the auto block starts enabled, the window must fit between the barriers.
        if (state.enabled && high - low < len) {
          state.low = clamp(low, 0, 1 - len);
          state.high = state.low + len;
        }

        const anim = autoAnims[axis];
        const initialBpm = randomAutoBpm(bpmLow, bpmHigh);
        anim.bpm = initialBpm;
        anim.targetBpm = initialBpm;
        resetBpmSmoother(anim.smoother, initialBpm);
      });

      this.autoReady = true;

      AUTO_AXES.forEach((axis) => {
        const state = this.autos[axis];
        const sliders = autoSliders[axis];

        if (sliders.barrier) {
          sliders.barrier.set(state.low, state.high);
        }
        if (sliders.bpm) {
          sliders.bpm.set(state.bpmLow, state.bpmHigh);
        }
        if (sliders.shape) {
          sliders.shape.set(state.shape);
        }

        if (state.enabled) {
          this.enableAuto(axis);
        }
      });
    },

    onAutoToggle (axis, checked) {
      if (!this.autoReady) {
        return;
      }

      if (!this.advancedMode) {
        this.autos[axis].enabled = false;
        return;
      }

      if (checked) {
        this.enableAuto(axis);
      } else {
        this.disableAuto(axis);
      }
    },

    enableAuto (axis) {
      if (!this.advancedMode) {
        this.autos[axis].enabled = false;
        return;
      }

      checkboxStorage.save(autoKey(axis, 'enabled'), true);

      const state = this.autos[axis];
      const anim = autoAnims[axis];
      const current = this.currentLimits(axis);
      const { low, high } = state;
      const gap = high - low;
      const span = Math.abs(Number(current[1]) - Number(current[0]));
      const len = Math.round(clamp(Math.min(span, gap), AUTO_MIN_STEP, 1) * 1000) / 1000;

      state.len = len;
      sliderStorage.save(autoKey(axis, 'length'), len);

      const cMin = low + len / 2;
      const cMax = Math.max(cMin, high - len / 2);
      const center = clamp((Number(current[0]) + Number(current[1])) / 2, cMin, cMax);

      anim.center = center;
      anim.lastTime = 0;
      anim.bpm = randomAutoBpm(state.bpmLow, state.bpmHigh);
      anim.targetBpm = anim.bpm;
      resetBpmSmoother(anim.smoother, anim.bpm);
      this.syncAutoPhase(axis, center);
      this.renderAuto(axis);

      // The wave waits while stopped and starts on Play.
      if (this.mode === 'Stopped') {
        this.stopAutoLoop(axis);
      } else {
        this.startAutoLoop(axis);
      }
    },

    disableAuto (axis) {
      this.stopAutoLoop(axis);
      checkboxStorage.save(autoKey(axis, 'enabled'), false);

      const state = this.autos[axis];
      const anim = autoAnims[axis];
      const { len, low, high } = state;
      const cMin = low + len / 2;
      const cMax = Math.max(cMin, high - len / 2);
      const center = clamp(anim.center, cMin, cMax);
      const lo = clamp(center - len / 2, 0, 1);
      const hi = clamp(center + len / 2, 0, 1);
      const slider = axisSliderRefs[axis];

      if (slider) {
        slider.setWindow([lo, hi]);
      } else {
        this.limitValues[axis] = [lo, hi];
        this.updateLimit(axis, lo, hi);
      }
    },

    /** Phase that puts the window centre at `center` (so enabling does not jump). */
    syncAutoPhase (axis, center) {
      const { len, low, high } = this.autos[axis];
      const anim = autoAnims[axis];
      const cMin = low + len / 2;
      const cMax = Math.max(cMin, high - len / 2);
      const travel = cMax - cMin;

      if (travel <= 1e-6) {
        anim.phase = 0;
        return;
      }

      const u = clamp(1 - 2 * (center - cMin) / travel, -1, 1);

      anim.phase = Math.acos(u) / (2 * Math.PI);
    },

    renderAuto (axis) {
      const { len, low, high, shape } = this.autos[axis];
      const anim = autoAnims[axis];
      const cMin = low + len / 2;
      const cMax = Math.max(cMin, high - len / 2);
      const travel = cMax - cMin;
      const center = travel <= 1e-6
        ? (cMin + cMax) / 2
        : cMin + travel * autoWave(anim.phase, shape);
      const lo = clamp(center - len / 2, 0, 1);
      const hi = clamp(center + len / 2, 0, 1);
      const slider = axisSliderRefs[axis];

      anim.center = center;

      if (slider) {
        slider.setVisual([lo, hi]);
      }

      this.updateLimit(axis, lo, hi);
    },

    startAutoLoop (axis) {
      const anim = autoAnims[axis];

      // Held while a random Free Play pause is active; the autoPaused watcher
      // restarts the wave when the pause ends.
      if (this.autoPaused || anim.running) {
        return;
      }

      anim.running = true;
      anim.lastTime = 0;

      const tick = (now) => {
        if (!anim.running) {
          return;
        }

        anim.rafId = requestAnimationFrame(tick);
        this.autoStep(axis, now);
      };

      anim.rafId = requestAnimationFrame(tick);

      // Hidden pages stop requestAnimationFrame and throttle timers: keep
      // stepping so the window still moves while another app is in front.
      if (anim.timer === null) {
        anim.timer = setInterval(() => {
          if (document.hidden) {
            this.autoStep(axis, performance.now());
          }
        }, 50);
      }
    },

    stopAutoLoop (axis) {
      const anim = autoAnims[axis];

      anim.running = false;

      if (anim.rafId !== null) {
        cancelAnimationFrame(anim.rafId);
        anim.rafId = null;
      }

      if (anim.timer !== null) {
        clearInterval(anim.timer);
        anim.timer = null;
      }
    },

    autoStep (axis, now) {
      const state = this.autos[axis];
      const anim = autoAnims[axis];
      const last = anim.lastTime;

      anim.lastTime = now;

      if (!last) {
        return;
      }

      const dt = clamp((now - last) / 1000, 0, 5);
      const previous = anim.phase;

      anim.targetBpm = clamp(anim.targetBpm, state.bpmLow, state.bpmHigh);
      anim.bpm = stepBpmSmoother(anim.smoother, anim.targetBpm, now);
      anim.phase += (dt * anim.bpm) / 60;

      // A round trip just ended: draw the speed of the next one between the bounds.
      if (Math.floor(anim.phase) > Math.floor(previous)) {
        anim.targetBpm = randomAutoBpm(state.bpmLow, state.bpmHigh);
      }

      this.renderAuto(axis);
    },

    onAutoBpmUpdate (axis, values) {
      if (!this.autoReady) {
        return;
      }

      const state = this.autos[axis];
      const list = Array.isArray(values) ? values : [values, Number(values) + AUTO_BPM_GAP];
      const first = Number(list[0]);
      const second = Number(list[1]);

      if (!Number.isFinite(first) || !Number.isFinite(second)) {
        return;
      }

      const [low, high] = clampAutoBpmRange(first, second);

      state.bpmLow = low;
      state.bpmHigh = high;

      const anim = autoAnims[axis];
      anim.targetBpm = clamp(anim.targetBpm, low, high);

      if (!isBpmSmooth()) {
        anim.bpm = clamp(anim.bpm, low, high);
        resetBpmSmoother(anim.smoother, anim.bpm);
      }
    },

    onTwistBpmUpdate (values) {
      const list = Array.isArray(values) ? values : [values, Number(values) + AUTO_BPM_GAP];
      const first = Number(list[0]);
      const second = Number(list[1]);

      if (!Number.isFinite(first) || !Number.isFinite(second)) {
        return;
      }

      const [low, high] = clampAutoBpmRange(first, second);

      this.twistBpmLow = low;
      this.twistBpmHigh = high;
      setTwistBpmRange(low, high);
    },

    onShapeUpdate (axis, value) {
      if (!this.autoReady) {
        return;
      }

      const shape = Number(Array.isArray(value) ? value[0] : value);

      if (Number.isFinite(shape)) {
        this.autos[axis].shape = clamp(Math.round(shape), 0, 100);

        // While paused, show the new shape right away.
        if (this.autos[axis].enabled && !autoAnims[axis].running) {
          this.renderAuto(axis);
        }
      }
    },

    onBarrierUpdate (axis, values) {
      if (!this.autoReady || !Array.isArray(values) || values.length !== 2) {
        return;
      }

      const state = this.autos[axis];
      const len = state.len;
      const prevLow = state.low;
      const prevHigh = state.high;
      let low = clamp(Number(values[0]), 0, 1);
      let high = clamp(Number(values[1]), 0, 1);

      if (!Number.isFinite(low) || !Number.isFinite(high)) {
        return;
      }

      if (low > high) {
        [low, high] = [high, low];
      }

      // While the auto block is on, the barriers must keep room for the window.
      if (state.enabled && high - low < len - 1e-9) {
        const lowMoved = Math.abs(low - prevLow) > Math.abs(high - prevHigh);

        if (lowMoved) {
          low = clamp(low, 0, high - len);
        } else {
          high = clamp(high, low + len, 1);
        }

        if (high - low < len - 1e-9) {
          low = clamp(prevLow, 0, 1 - len);
          high = low + len;
        }

        if (autoSliders[axis].barrier) {
          autoSliders[axis].barrier.set(low, high);
        }

        return;
      }

      state.low = low;
      state.high = high;
    },

    toggleConnection () {
      if (!this.device.connected && this.mode === 'Stopped') {
        this.$emit('request-connection');
      } else if (this.device.connected && this.mode === 'Stopped') {
        this.$emit('disconnect');
      }
    },

    /* ---------------------------------------------------------------------
     * Voice commands
     * ------------------------------------------------------------------- */

    initVoice () {
      this.bindVoiceUnlock();

      const stored = voiceStorage.load('language');
      const browserLanguage = LANGUAGES.find((language) => language.code.slice(0, 2) === (navigator.language || '').slice(0, 2));

      this.voiceLanguage = stored || (browserLanguage ? browserLanguage.code : 'en-US');

      voiceControl = new VoiceControl({ language: this.voiceLanguage });
      voiceControl.setExtended(this.voiceExtended);

      voiceControl.on('listening', (listening) => {
        this.voiceListening = listening;
        voiceStorage.save('enabled', listening);
        clearTimeout(voiceReconnectTimer);
        voiceReconnectTimer = null;

        if (listening) {
          this.voiceReconnecting = false;
        } else {
          this.voiceInterim = '';
          this.voiceReconnecting = false;
          this.clearVoicePendingPrefix();
        }
      });

      voiceControl.on('reconnecting', (info) => {
        const details = info || {};

        // Network and microphone-busy errors are logged; a quiet silence end is
        // the normal browser cycle and would fill the log.
        if (details.error) {
          this.recordVoiceLog('reconnect', {
            code: details.error,
            count: details.count || 0,
          });
        }

        clearTimeout(voiceReconnectTimer);
        voiceReconnectTimer = setTimeout(() => {
          voiceReconnectTimer = null;

          if (voiceControl && voiceControl.active) {
            this.voiceReconnecting = true;
          }
        }, RECONNECT_SHOW_MS);
      });

      voiceControl.on('interim', (text) => {
        this.voiceInterim = text;
      });

      voiceControl.on('result', ({
        command,
        count,
        transcript,
        alternatives,
        confidence,
        flushed,
      }) => {
        this.voiceInterim = '';
        this.voiceError = '';

        let heard = [];

        if (Array.isArray(alternatives) && alternatives.length) {
          heard = alternatives;
        } else if (transcript) {
          heard = [transcript];
        }

        let effective = command;
        let repeats = 0;

        if (command) {
          repeats = command.group === 'transport' ? 1 : Math.min(count || 1, 5);
        }

        let usedPrefix = null;

        // A function (axis or auto stroke) is selected: try the sentence with
        // it in front ("roulis" then "plus serré" -> "roulis plus serré").
        if (this.voiceExtended && voicePendingPrefix) {
          const pending = voicePendingPrefix;
          const fresh = Date.now() - pending.at <= PREFIX_WAIT_MS;

          if (fresh && !(effective && effective.group === 'extended')) {
            const separator = this.voiceLanguage.startsWith('ja') || this.voiceLanguage.startsWith('zh') ? '' : ' ';
            const combined = heard.reduce((found, alternative) => {
              if (found || !alternative) {
                return found;
              }

              const parsed = parseCommands(`${pending.text}${separator}${alternative}`, this.voiceLanguage, { extended: true });

              return parsed.command && parsed.command.group === 'extended' ? parsed.command : null;
            }, null);

            if (combined) {
              effective = combined;
              repeats = 1;
              usedPrefix = pending.text;
            }
          }
        }

        const isAutoCommand = Boolean(effective
          && effective.group === 'extended'
          && effective.extended
          && effective.extended.scope === 'auto');

        // Advanced mode off: ignore every auto block voice command.
        if (isAutoCommand && !this.advancedMode) {
          this.voiceStatus = this.$t('voice.heardNoCommand', { text: transcript || '' });
          this.recordVoiceLog('no-command', {
            transcript,
            alternatives: heard,
            confidence: confidence ?? null,
            reason: 'advanced-off',
            ...(flushed ? { flushed: true } : {}),
          });
          return;
        }

        if (!effective) {
          const prefixCandidate = this.voiceExtended
            ? parsePrefix(transcript || '', this.voiceLanguage, { extended: true })
            : null;
          const prefix = prefixCandidate && (this.advancedMode || prefixCandidate.scope !== 'auto')
            ? prefixCandidate
            : null;

          if (prefix) {
            this.setVoicePendingPrefix(transcript, prefix);
            this.voiceStatus = this.$t('voice.prefixWaiting', { prefix: transcript.trim() });
            this.recordVoiceLog('prefix', {
              transcript,
              alternatives: heard,
              confidence: confidence ?? null,
              ...(flushed ? { flushed: true } : {}),
            });
            return;
          }

          // Extended mode: a move said alone does nothing, so a missed axis
          // name never moves the stroke by mistake.
          const loose = this.voiceExtended ? parseCommands(transcript || '', this.voiceLanguage) : null;
          const needAxis = Boolean(loose && loose.command && loose.command.group !== 'transport');

          this.voiceStatus = this.$t(needAxis ? 'voice.needAxis' : 'voice.heardNoCommand', { text: transcript });
          this.recordVoiceLog('no-command', {
            transcript,
            alternatives: heard,
            confidence: confidence ?? null,
            ...(needAxis ? { reason: 'need-axis' } : {}),
            ...(flushed ? { flushed: true } : {}),
          });
          return;
        }

        // Selected function (axis / auto stroke) and confirmation beeps.
        if (this.voiceExtended) {
          if (usedPrefix) {
            // The move applies to the selected function: keep it selected.
            this.touchVoicePendingPrefix();
            this.playVoiceConfirm(['action']);
          } else if (effective.group === 'extended') {
            const { scope, axis, prefix } = effective.extended;

            this.setVoicePendingPrefix(prefix || transcript, scope === 'auto' ? { scope: 'auto', axis } : { scope: 'axis', axis }, false);
            this.playVoiceConfirm(['function', 'action']);
          } else {
            this.clearVoicePendingPrefix();
            this.playVoiceConfirm(['action']);
          }
        } else {
          // Usual commands get the move beep too.
          this.playVoiceConfirm(['action']);
        }

        // One final result can hold the phrase several times ("plus haut plus
        // haut"): apply it once per repetition. Playback commands fire once.
        for (let step = 0; step < repeats; step += 1) {
          this.voiceStatus = this.applyVoiceCommand(effective);
        }

        const details = {
          transcript,
          alternatives: heard,
          confidence: confidence ?? null,
          command: effective.id,
          group: effective.group,
          count: repeats,
          status: this.voiceStatus,
        };

        if (usedPrefix) {
          details.prefix = usedPrefix;
        }

        if (flushed) {
          details.flushed = true;
        }

        this.recordVoiceLog('command', details);
      });

      voiceControl.on('error', (code) => {
        const messages = {
          unsupported: this.$t('voice.error.unsupported'),
          'not-allowed': this.$t('voice.error.notAllowed'),
          'service-not-allowed': this.$t('voice.error.notAllowed'),
          'audio-capture': this.$t('voice.error.noMic'),
          network: this.$t('voice.error.network'),
          'language-not-supported': this.$t('voice.error.languageNotSupported'),
        };

        const content = messages[code] || this.$t('voice.error.generic', { code });

        // Nothing shows up while listening: no pop-up and no message in the
        // panel. The reason is kept for the Voice commands window.
        this.voiceError = content;
        this.voiceErrorCode = code;
        this.recordVoiceLog('error', { code, message: content });
      });

      // Keep the microphone on from one launch to the next once the user
      // turned it on: listening stays permanent until they press the button.
      if (voiceStorage.load('enabled') && VoiceControl.supported) {
        voiceControl.start();
      }
    },

    /**
     * Save one line of the local voice report: what was heard, what matched,
     * and the language settings that were active at that moment.
     */
    recordVoiceLog (kind, details) {
      const entry = {
        time: new Date().toISOString(),
        kind,
        speechLanguage: this.voiceLanguage,
        uiLanguage: this.$i18n.locale,
        extendedCommands: this.voiceExtended,
        // Session restarts since listening started: helps diagnose micro cuts.
        reconnects: voiceControl ? voiceControl.stats.reconnects : 0,
        ...details,
      };

      this.voiceLog = appendVoiceLog(entry);

      return entry;
    },

    onClearVoiceLog () {
      this.voiceLog = clearVoiceLog();
    },

    /** Keep an axis (or "auto stroke") selected until its move is said. */
    setVoicePendingPrefix (text, target, beep = true) {
      this.clearVoicePendingPrefix();

      const prefix = String(text || '').trim();

      if (!prefix) {
        return;
      }

      voicePendingPrefix = { text: prefix, at: Date.now() };

      if (target && target.scope === 'auto') {
        this.voicePendingAxis = `auto:${target.axis || 'stroke'}`;
      } else {
        this.voicePendingAxis = target && target.axis ? target.axis : '';
      }

      if (beep) {
        this.playVoiceConfirm(['function']);
      }

      this.armVoicePrefixTimer();
    },

    /** A move used the selected function: keep it selected a bit longer. */
    touchVoicePendingPrefix () {
      if (!voicePendingPrefix) {
        return;
      }

      voicePendingPrefix.at = Date.now();
      this.armVoicePrefixTimer();
    },

    armVoicePrefixTimer () {
      clearTimeout(voicePrefixTimer);
      voicePrefixTimer = setTimeout(() => {
        const prefix = voicePendingPrefix ? voicePendingPrefix.text : '';

        voicePendingPrefix = null;
        voicePrefixTimer = null;
        this.voicePendingAxis = '';

        if (prefix && this.voiceStatus === this.$t('voice.prefixWaiting', { prefix })) {
          this.voiceStatus = '';
        }
      }, PREFIX_WAIT_MS + 100);
    },

    clearVoicePendingPrefix () {
      voicePendingPrefix = null;
      this.voicePendingAxis = '';

      if (voicePrefixTimer !== null) {
        clearTimeout(voicePrefixTimer);
        voicePrefixTimer = null;
      }
    },

    /** Wake the small audio context used by the fallback beeps. */
    primeVoiceAudio () {
      if (!this.voiceBeeps) {
        return null;
      }

      unlockVoiceAudioContext();

      return voiceAudio;
    },

    /** Fallback beep through Web Audio, used if the audio element is blocked. */
    playWebAudioBeep (tone) {
      const context = this.primeVoiceAudio();

      if (!context || context.state !== 'running') {
        return;
      }

      const start = context.currentTime + 0.01;
      const end = start + tone.duration;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(tone.frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.4, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(end + 0.02);
    },

    /** One tone: lower and short for the function, higher and longer for the move. */
    playVoiceBeep (kind) {
      if (!this.voiceBeeps || typeof window === 'undefined') {
        return;
      }

      const tone = kind === 'function'
        ? { frequency: 600, duration: 0.15 }
        : { frequency: 920, duration: 0.22 };

      // Normal audio element first: same output as any media, works in Edge.
      try {
        const audio = new Audio(voiceToneUrl(tone.frequency, tone.duration));

        audio.volume = 0.85;

        const started = audio.play();

        if (started && typeof started.catch === 'function') {
          started.catch(() => this.playWebAudioBeep(tone));
        }

        return;
      } catch (error) {
        // Fall back to Web Audio below.
      }

      this.playWebAudioBeep(tone);
    },

    /** Play the beeps one after the other, so function and move sound different. */
    playVoiceConfirm (steps) {
      if (!this.voiceBeeps || !Array.isArray(steps) || !steps.length) {
        return;
      }

      steps.forEach((kind, index) => {
        if (index === 0) {
          this.playVoiceBeep(kind);

          return;
        }

        setTimeout(() => this.playVoiceBeep(kind), index * 260);
      });
    },

    onVoiceBeepsChange (event) {
      this.voiceBeeps = saveBeeps(event.target.checked);

      if (this.voiceBeeps) {
        this.primeVoiceAudio();
        this.playVoiceBeep('action');
      }
    },

    /** First click or key press unlocks the sound for the next beeps. */
    bindVoiceUnlock () {
      if (voiceUnlockBound) {
        return;
      }

      voiceUnlockBound = true;
      document.addEventListener('pointerdown', unlockVoiceAudioContext, true);
      document.addEventListener('keydown', unlockVoiceAudioContext, true);
    },

    toggleVoice () {
      if (!voiceControl) {
        return;
      }

      if (voiceControl.active) {
        voiceControl.stop();
      } else {
        // New manual attempt: start from a clean bar.
        this.voiceError = '';
        this.voiceErrorCode = '';
        this.voiceStatus = '';
        // This click unlocks the audio context used by the confirmation beeps.
        this.primeVoiceAudio();
        voiceControl.start();
      }
    },

    onVoiceLanguageChange (language) {
      this.voiceLanguage = language;
      voiceStorage.save('language', language);
      this.clearVoicePendingPrefix();

      if (voiceControl) {
        voiceControl.setLanguage(language);
      }
    },

    /** The Voice Commands window reports new step sizes: keep them for the next command. */
    onVoiceStepsChange (steps) {
      this.voiceSteps = steps;
    },

    /** The Voice Commands window turns the extended (axis-prefixed) commands on or off. */
    onVoiceExtendedChange (extended) {
      this.voiceExtended = extended;
      this.clearVoicePendingPrefix();

      if (voiceControl) {
        voiceControl.setExtended(extended);
      }
    },

    /** Checkbox of the voice bar: same option as in the Voice Commands window. */
    onVoiceExtendedBarChange (event) {
      this.onVoiceExtendedChange(saveExtended(event.target.checked));
    },

    /** Current [min, max] of an axis limit slider. */
    currentLimits (axis) {
      const values = this.limitValues[axis] ?? sliderStorage.load(`${axis}-limit`) ?? this.sliderOptions.start;

      return values.map((value) => Number(value));
    },

    /**
     * Apply one recognized command. Writing into limitValues is enough: the
     * slider applies and saves the value, and its update event pushes the new
     * limits to the device.
     */
    applyVoiceCommand (command) {
      if (command.group === 'extended') {
        return this.applyExtendedVoiceCommand(command);
      }

      if (command.id === 'start' || command.id === 'stop' || command.id === 'home') {
        // Playback commands: the app owns the controller and the device.
        this.$emit('voice-action', command.id);

        return commandLabel(command);
      }

      if (command.id === 'bpm-faster' || command.id === 'bpm-slower') {
        // The BPM range lives in the Parameters panel: the app moves its slider.
        const direction = command.id === 'bpm-faster' ? 1 : -1;

        this.$emit('voice-bpm', direction * this.voiceSteps.bpm);

        return `${commandLabel(command)}: ${formatBpm(this.parameters.bpm)}`;
      }

      const axis = command.id.startsWith('twist') ? 'twist' : 'stroke';

      // Auto stroke glides between its barriers by itself: higher and lower do
      // not apply to it, but its length can still follow wider and narrower,
      // as long as the window fits between the barriers.
      if (this.autoActive(axis)) {
        if (command.id === 'stroke-wider' || command.id === 'stroke-narrower') {
          const delta = command.id === 'stroke-wider' ? this.voiceSteps.strokeRange : -this.voiceSteps.strokeRange;

          return `${commandLabel(command)} (${this.axisLabel(axis)}): ${this.adjustAutoLength(axis, delta)} %`;
        }

        return this.$t('voice.autoStrokeLocked', { axis: this.axisLabel(axis) });
      }

      const limits = this.currentLimits(axis);
      let next;

      switch (command.id) {
        case 'stroke-up':
          next = shiftLimits(limits, this.voiceSteps.strokeShift);
          break;

        case 'stroke-down':
          next = shiftLimits(limits, -this.voiceSteps.strokeShift);
          break;

        case 'stroke-wider':
          next = scaleLimits(limits, this.voiceSteps.strokeRange);
          break;

        case 'stroke-narrower':
          next = scaleLimits(limits, -this.voiceSteps.strokeRange);
          break;

        case 'twist-more':
          next = scaleLimits(limits, this.voiceSteps.twistRange);
          break;

        case 'twist-less':
          next = scaleLimits(limits, -this.voiceSteps.twistRange);
          break;

        default:
          return this.voiceStatus;
      }

      this.limitValues[axis] = next;

      return `${commandLabel(command)} (${this.axisLabel(axis)}): ${formatLimits(next)}`;
    },

    /**
     * Extended commands, only available when the option is on: "<axis> +
     * move" for the six limit sliders, "<axis> faster / slower" for the BPM,
     * and "auto stroke + action" for the auto stroke block.
     */
    applyExtendedVoiceCommand (command) {
      const { scope, axis, action } = command.extended;

      if (scope === 'auto') {
        return this.applyAutoVoiceAction(axis || 'stroke', action);
      }

      // "stroke faster", "roll slower"…: the speed lives in the BPM range.
      // For twist, move the twist BPM slider instead of the main BPM.
      if (action === 'faster' || action === 'slower') {
        const direction = action === 'faster' ? 1 : -1;

        if (axis === 'twist') {
          const [low, high] = this.stepTwistBpm(direction);

          return `${this.$t('twist.bpm')}: ${formatBpmValue(low)} – ${formatBpmValue(high)} BPM`;
        }

        this.$emit('voice-bpm', direction * this.voiceSteps.bpm);

        return `${this.$t(`cmd.bpm-${action}`)}: ${formatBpm(this.parameters.bpm)}`;
      }

      // "master ...": the same move on every axis at once.
      if (axis === 'master') {
        return this.applyMasterVoiceAction(action);
      }

      const rangeStep = axis === 'twist' ? this.voiceSteps.twistRange : this.voiceSteps.strokeRange;

      // Auto mode for this axis: only its length still makes sense (inside the barriers).
      if (this.autoActive(axis)) {
        if (action === 'up' || action === 'down') {
          return this.$t('voice.autoStrokeLocked', { axis: this.axisLabel(axis) });
        }

        const delta = action === 'wider' ? rangeStep : -rangeStep;

        return `${this.$t(`cmd.stroke-${action}`)} (${this.axisLabel(axis)}): ${this.adjustAutoLength(axis, delta)} %`;
      }

      const limits = this.currentLimits(axis);
      let next;

      switch (action) {
        case 'up':
          next = shiftLimits(limits, this.voiceSteps.strokeShift);
          break;

        case 'down':
          next = shiftLimits(limits, -this.voiceSteps.strokeShift);
          break;

        case 'wider':
          next = scaleLimits(limits, rangeStep);
          break;

        case 'narrower':
          next = scaleLimits(limits, -rangeStep);
          break;

        default:
          return this.voiceStatus;
      }

      this.limitValues[axis] = next;

      let labelKey = `cmd.stroke-${action}`;

      if (axis === 'sway' && action === 'up') {
        labelKey = 'cmd.sway-right';
      } else if (axis === 'sway' && action === 'down') {
        labelKey = 'cmd.sway-left';
      }

      return `${this.$t(labelKey)} (${this.axisLabel(axis)}): ${formatLimits(next)}`;
    },

    /**
     * Change the auto window length of one axis. While its auto block is on,
     * the window must fit between the barriers: the barrier gap is the upper
     * limit. Returns the new length in percent.
     */
    adjustAutoLength (axis, delta) {
      const state = this.autos[axis];
      const anim = autoAnims[axis];
      const { low, high } = state;
      const gap = high - low;
      const maxLen = Math.max(AUTO_MIN_STEP, Math.min(1, gap));
      const len = Math.round(clamp(state.len + delta, AUTO_MIN_STEP, maxLen) * 1000) / 1000;

      if (len !== state.len) {
        state.len = len;
        sliderStorage.save(autoKey(axis, 'length'), len);

        // Keep the window where it is, then show the new length right away.
        const cMin = low + len / 2;
        const cMax = Math.max(cMin, high - len / 2);

        anim.center = clamp(anim.center, cMin, cMax);
        this.syncAutoPhase(axis, anim.center);
        this.renderAuto(axis);
      }

      return Math.round(len * 100);
    },

    /**
     * Write the two barriers (in hundredths, 0..100) and save them through the
     * slider when it is mounted. Returns the stored barriers in percent.
     */
    commitAutoBarriers (axis, lowC, highC) {
      const state = this.autos[axis];
      const anim = autoAnims[axis];
      const slider = autoSliders[axis].barrier;
      const low = clamp(Math.round(lowC), 0, 100) / 100;
      const high = clamp(Math.round(highC), 0, 100) / 100;

      if (slider) {
        // Moving the slider fires its update event: onBarrierUpdate() stores
        // the new barriers and the slider saves them.
        slider.set(low, high);
      } else {
        state.low = low;
        state.high = high;
        sliderStorage.save(autoKey(axis, 'barriers'), [low, high]);
      }

      if (state.enabled) {
        const { len } = state;
        const cMin = state.low + len / 2;
        const cMax = Math.max(cMin, state.high - len / 2);

        anim.center = clamp(anim.center, cMin, cMax);
        this.syncAutoPhase(axis, anim.center);
        this.renderAuto(axis);
      }

      return [Math.round(state.low * 100), Math.round(state.high * 100)];
    },

    /**
     * Widen or narrow the barriers around their center. The gap never drops
     * under the auto window length (the window must fit) nor under the 0.05
     * margin of the barrier slider.
     */
    scaleAutoBarriers (axis, delta) {
      const state = this.autos[axis];
      const {
        low, high, enabled, len,
      } = state;
      const minGap = Math.ceil((enabled ? Math.max(0.05, len) : 0.05) * 100 - 1e-9);
      const gap = Math.round(clamp(Math.round((high - low) * 100) + delta * 100, minGap, 100));
      const center = ((low + high) * 100) / 2;
      const lowC = Math.round(clamp(center - gap / 2, 0, 100 - gap));

      return this.commitAutoBarriers(axis, lowC, lowC + gap);
    },

    /** Move both barriers up or down, keeping the same gap. */
    shiftAutoBarriers (axis, delta) {
      const state = this.autos[axis];
      const gap = Math.round((state.high - state.low) * 100);
      const lowC = Math.round(clamp(Math.round(state.low * 100) + delta * 100, 0, 100 - gap));

      return this.commitAutoBarriers(axis, lowC, lowC + gap);
    },

    /** One step on the shape slider: rounder (towards 100) or pointier (towards 0). */
    stepAutoShape (axis, delta) {
      const state = this.autos[axis];
      const slider = autoSliders[axis].shape;
      const step = Math.max(1, Math.round(this.voiceSteps.strokeRange * 100));
      const shape = clamp(Math.round(state.shape + delta * step), 0, 100);

      if (shape !== state.shape) {
        if (slider) {
          slider.set(shape);
        } else {
          state.shape = shape;
          sliderStorage.save(autoKey(axis, 'shape'), shape);
        }

        if (state.enabled && !autoAnims[axis].running) {
          this.renderAuto(axis);
        }
      }

      return shape;
    },

    /**
     * "master ...": move the Master slider itself. Its own update handler then
     * pushes the new min/max to every axis whose left checkbox is ticked, and
     * leaves out the axes driven by an auto block — exactly like a drag on the
     * slider.
     */
    applyMasterVoiceAction (action) {
      if (!masterSliderRef) {
        return this.voiceStatus;
      }

      const bounds = masterSliderRef.getWindowBounds();

      if (!bounds) {
        return this.voiceStatus;
      }

      const [min, max] = bounds.values;
      const upDown = action === 'up' || action === 'down';
      let delta;

      if (upDown) {
        delta = action === 'up' ? this.voiceSteps.strokeShift : -this.voiceSteps.strokeShift;
      } else {
        delta = action === 'wider' ? this.voiceSteps.strokeRange : -this.voiceSteps.strokeRange;
      }

      const next = upDown ? shiftLimits([min, max], delta) : scaleLimits([min, max], delta);

      // set() fires the slider update event: the Master value is saved and
      // onAllLimitsUpdate() drives the ticked axes.
      masterSliderRef.set(next[0], next[1]);

      const count = this.axes.filter((axis) => this.allLimitsEnabled[axis] && !this.autoActive(axis)).length;

      return `${this.$t(`cmd.stroke-${action}`)} (${this.$t('output.all')}): ${this.$t('voice.masterCount', { count })}`;
    },

    /** Shift both auto BPM bounds of one axis by one voice step, keeping their gap. */
    stepAutoBpm (axis, direction) {
      const state = this.autos[axis];
      const anim = autoAnims[axis];
      const slider = autoSliders[axis].bpm;
      const gap = state.bpmHigh - state.bpmLow;
      const low = clamp(
        roundBpm(state.bpmLow + direction * this.voiceSteps.bpm),
        AUTO_BPM_MIN,
        roundBpm(AUTO_BPM_MAX - gap),
      );
      const [nextLow, nextHigh] = clampAutoBpmRange(low, roundBpm(low + gap));

      if (slider) {
        // Moving the slider fires its update event: onAutoBpmUpdate() stores
        // the new bounds and the slider saves them.
        slider.set(nextLow, nextHigh);
      } else {
        state.bpmLow = nextLow;
        state.bpmHigh = nextHigh;
        sliderStorage.save(autoKey(axis, 'bpm'), [nextLow, nextHigh]);
      }

      anim.targetBpm = clamp(anim.targetBpm, nextLow, nextHigh);

      if (!isBpmSmooth()) {
        anim.bpm = clamp(anim.bpm, nextLow, nextHigh);
        resetBpmSmoother(anim.smoother, anim.bpm);
      }

      return [nextLow, nextHigh];
    },

    setTwistBpmSlider (slider) {
      twistBpmSlider = slider;
    },

    /** Shift both twist BPM bounds by one voice step, keeping their gap. */
    stepTwistBpm (direction) {
      const gap = this.twistBpmHigh - this.twistBpmLow;
      const low = clamp(
        roundBpm(this.twistBpmLow + direction * this.voiceSteps.bpm),
        AUTO_BPM_MIN,
        roundBpm(AUTO_BPM_MAX - gap),
      );
      const [nextLow, nextHigh] = clampAutoBpmRange(low, roundBpm(low + gap));
      const slider = twistBpmSlider;

      if (slider && typeof slider.set === 'function') {
        slider.set(nextLow, nextHigh);
      } else {
        this.twistBpmLow = nextLow;
        this.twistBpmHigh = nextHigh;
        setTwistBpmRange(nextLow, nextHigh);
        sliderStorage.save('free-play-twist-bpm', [nextLow, nextHigh]);
      }

      return [nextLow, nextHigh];
    },

    /**
     * Auto block voice actions. Each one drives the slider it makes sense for:
     * on/off for the block, faster/slower for its BPM, larger/smaller and
     * higher/lower for the barrier slider, rounder/pointier for the shape.
     */
    applyAutoVoiceAction (axis, action) {
      if (!this.autoReady || !this.advancedMode) {
        return this.voiceStatus;
      }

      const state = this.autos[axis];
      const label = () => (axis === 'stroke'
        ? this.$t(`cmd.auto-${action}`)
        : `${this.autoTitle(axis)} : ${this.$t(`auto.act.${action}`)}`);

      if (action === 'on' || action === 'off') {
        const enable = action === 'on';

        if (state.enabled !== enable) {
          state.enabled = enable;

          if (enable) {
            this.enableAuto(axis);
          } else {
            this.disableAuto(axis);
          }
        }

        return label();
      }

      // BPM, barriers and shape can be prepared while the auto block is off.
      if (action === 'faster' || action === 'slower') {
        const [low, high] = this.stepAutoBpm(axis, action === 'faster' ? 1 : -1);

        return `${label()}: ${formatBpmValue(low)} – ${formatBpmValue(high)} BPM`;
      }

      if (action === 'larger' || action === 'smaller') {
        const delta = action === 'larger' ? this.voiceSteps.strokeRange : -this.voiceSteps.strokeRange;
        const [low, high] = this.scaleAutoBarriers(axis, delta);

        return `${label()}: ${low} % – ${high} %`;
      }

      if (action === 'up' || action === 'down') {
        const delta = action === 'up' ? this.voiceSteps.strokeShift : -this.voiceSteps.strokeShift;
        const [low, high] = this.shiftAutoBarriers(axis, delta);

        return `${label()}: ${low} % – ${high} %`;
      }

      if (action === 'rounder' || action === 'pointier') {
        const shape = this.stepAutoShape(axis, action === 'rounder' ? 1 : -1);

        return `${label()}: ${shape}`;
      }

      return this.voiceStatus;
    },
  },
};
</script>

<style scoped>
.limits-container.lil-gui.root {
  width: 640px;
}

/*
 * Each axis row now holds six columns: the axis name, the checkbox that lets
 * the master "ALL" slider drive it, its limit slider, the matching "max"
 * label, the checkbox for the "max all" slider and the max slider.
 */
.limit {
  grid-template-columns: 76px 20px 162px 96px 20px minmax(0, 1fr);
  column-gap: 10px;
}

.limit .checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
}

.all-limits {
  border-top: 1px solid var(--widget-color);
}

/* Auto block, under each auto axis row (stroke, surge, sway). */
.auto-block {
  --auto-gold: #d9a441;
  margin: 2px 10px 6px 4px;
  padding: 6px 8px 7px 6px;
  background: rgba(103, 132, 187, 0.08);
  border: 1px solid rgba(103, 132, 187, 0.38);
  border-left: 3px solid var(--ayva-blue);
  border-radius: 4px;
}

.auto-head {
  display: grid;
  grid-template-columns: 76px 20px 162px minmax(0, 1fr);
  column-gap: 10px;
  align-items: center;
}

.auto-label {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.auto-label .new-badge {
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ayva-blue);
}

.auto-head .checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Collapse / expand button on the one-line header. */
.auto-expand {
  grid-column: 3 / -1;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--ayva-text-color-light-gray);
  font: inherit;
  font-size: 10px;
  text-align: left;
  cursor: pointer;
}

.auto-expand:hover {
  color: var(--ayva-text-color-off-white);
}

.auto-chevron {
  flex: none;
  width: 10px;
  color: var(--ayva-blue);
  font-size: 11px;
  line-height: 1;
}

.auto-expand-label {
  flex: none;
}

.auto-summary {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #9a9a9a;
}

.auto-options-head {
  padding-top: 8px;
}

.length-chip {
  font-size: 11px;
  color: var(--ayva-text-color-light-gray);
  white-space: nowrap;
}

.length-chip b {
  color: var(--ayva-text-color-off-white);
  font-weight: 600;
}

.length-sub {
  display: block;
  font-size: 9px;
  opacity: 0.75;
}

.barrier-head {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 10px;
  color: var(--ayva-text-color-light-gray);
  white-space: nowrap;
}

.barrier-head b {
  color: var(--auto-gold);
  font-weight: 600;
}

.barriers :deep(.noUi-connect),
.barriers :deep(.noUi-handle) {
  background: var(--auto-gold);
}

.auto-line {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  column-gap: 10px;
  align-items: center;
  padding-top: 16px;
}

.twist-bpm-block .twist-bpm-line {
  padding-top: 0;
}

.twist-bpm-block :deep(.noUi-connect),
.twist-bpm-block :deep(.noUi-handle) {
  background: var(--auto-gold);
}

.auto-line-content {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.auto-line-content .auto-slider {
  flex: 1 1 auto;
  min-width: 60px;
}

.auto-bpm-label {
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.15;
}

.auto-bpm-bounds {
  font-size: 9px;
  color: var(--auto-gold);
  font-weight: 600;
  white-space: nowrap;
}

.auto-note {
  font-size: 10px;
  color: #9a9a9a;
  white-space: nowrap;
}

.shape-end {
  font-size: 10px;
  color: var(--ayva-text-color-light-gray);
  white-space: nowrap;
}

.shape-name {
  min-width: 58px;
  text-align: right;
  color: var(--ayva-blue);
}

.auto-hint {
  padding-top: 6px;
  font-size: 10px;
  color: #9a9a9a;
}

/* While an auto block is on, its handles are driven by the animation. */
.limit .axis-slider.auto-driven {
  pointer-events: none;
}

.limit .axis-slider.auto-driven[disabled] {
  opacity: 1;
}

.settings.icon {
  width: 25px;
  outline: none;
  position: relative;
  top: 1px;
  padding-right: 7px;
  margin-left: 10px;
}

.settings.icon[disabled] {
  opacity: 0.25;
}

.title {
  display: flex;
  align-items: flex-start;
}

.advanced-mode-button {
  flex: none;
  width: auto;
  margin-left: auto;
  align-self: center;
  height: 22px;
  padding: 0 10px;
  border: 1px solid var(--widget-color, #444);
  border-radius: 4px;
  background: transparent;
  color: var(--ayva-text-color-light-gray, #aaa);
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.advanced-mode-button:hover {
  color: var(--ayva-text-color-off-white, #fff);
}

.advanced-mode-button.active {
  background: var(--ayva-button-primary-color);
  border-color: var(--ayva-button-primary-color);
  color: var(--ayva-text-color-off-white, #fff);
}

.advanced-mode-button.active:hover {
  background: var(--ayva-button-primary-color-hover);
}

/* Voice command bar, above the axis rows. */
.voice-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 21px 8px 4px;
  border-bottom: 1px solid var(--widget-color);
  margin-bottom: 4px;
  font-size: 11px;
  color: var(--ayva-text-color-light-gray);
}

.voice-bar .voice-toggle {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: none;
  width: auto;
  height: 22px;
  padding: 0 8px;
  line-height: 1;
  color: var(--ayva-text-color-off-white);
}

.voice-bar .voice-toggle.listening {
  background-color: var(--ayva-button-primary-color);
  border-color: var(--ayva-button-primary-color);
  color: var(--ayva-text-color-off-white);
}

.voice-bar .voice-toggle.listening:hover {
  background-color: var(--ayva-button-primary-color-hover);
}

.voice-icon {
  width: 13px;
  height: 13px;
}

.voice-bar .voice-language {
  flex: none;
}

/* Extended commands checkbox and short explanation bubble. */
.voice-extended {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  flex: none;
  white-space: nowrap;
}

.voice-extended-toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.voice-extended-input {
  margin: 0;
  accent-color: var(--ayva-blue);
  cursor: pointer;
}

.voice-extended-help {
  width: 16px;
  height: 16px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--widget-color);
  background: transparent;
  color: var(--ayva-blue);
  font-size: 10px;
  line-height: 1;
  cursor: pointer;
}

.voice-extended-help:hover {
  border-color: var(--ayva-blue);
}

.voice-extended-popup {
  position: absolute;
  top: calc(100% + 8px);
  right: -70px;
  z-index: 30;
  width: 310px;
  padding: 8px 10px;
  background: var(--ayva-background-medium);
  border: 1px solid var(--ayva-blue);
  border-radius: 6px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
  color: var(--ayva-text-color-off-white);
  font-size: 11px;
  line-height: 1.45;
  white-space: normal;
  cursor: default;
}

.voice-bar .voice-language :deep(.ayva-dropdown-input) {
  height: 22px;
  gap: 6px;
  padding: 0 6px;
  font-size: 11px;
}

.voice-status {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.voice-help-link {
  flex: none;
  color: var(--ayva-blue);
  cursor: pointer;
  text-decoration: underline dotted;
}

.voice-help-link:hover {
  opacity: var(--ayva-hover-opacity);
}

/* Selected function waiting for its move: banner plus row highlight. */
.voice-pending {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 4px 4px;
  padding: 4px 8px;
  border: 1px solid var(--ayva-blue);
  border-radius: 4px;
  background: rgba(103, 132, 187, 0.18);
  color: var(--ayva-text-color-off-white);
  font-size: 11px;
  font-weight: 600;
}

.voice-pending-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ayva-blue);
  box-shadow: 0 0 6px var(--ayva-blue);
  animation: voice-pending-pulse 1s ease-in-out infinite;
}

@keyframes voice-pending-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.75); }
}

.limit.voice-selected,
.auto-block.voice-selected {
  outline: 1px solid var(--ayva-blue);
  outline-offset: -1px;
  background-color: rgba(103, 132, 187, 0.14);
}
</style>
