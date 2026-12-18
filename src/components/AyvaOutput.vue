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

        <a class="voice-help-link" @click.stop="showVoiceHelp = true">{{ $t('voice.helpLink') }}</a>
      </div>

      <template v-for="axis of axes" :key="axis">
        <div
          class="limit"
          :class="axis"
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
            :options="sliderOptions"
            :model-value="limitValues[axis]"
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
      </template>

      <!-- Master sliders: one value applied to every axis at once. -->
      <div class="limit all-limits">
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

    <ayva-modal :show="showVoiceHelp" lil-gui>
      <ayva-voice-help :error="voiceError" @close="showVoiceHelp = false" @change="onVoiceStepsChange" />
    </ayva-modal>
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
import { makeCollapsible, clamp } from '../lib/util.js';
import Storage from '../lib/ayva-storage.js';
import VoiceControl from '../lib/voice-control.js';
import { LANGUAGES } from '../lib/voice-commands.js';
import { loadSteps } from '../lib/voice-settings.js';
import { commandLabel } from '../lib/i18n.js';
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
      // Last recognition problem, shown in the Voice commands window only.
      voiceError: '',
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
  },

  beforeUnmount () {
    if (voiceControl) {
      voiceControl.stop();
      voiceControl = null;
    }

    AXES.forEach((axis) => unregisterGamepadTarget(axis));

    unregisterGamepadTarget('master');
  },

  methods: {
    registerGamepadSlider (target, slider) {
      if (slider) {
        registerGamepadTarget(target, slider);
      } else {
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
        // Unchecked axes keep their own limits.
        if (!this.allLimitsEnabled[axis]) {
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
      const stored = voiceStorage.load('language');
      const browserLanguage = LANGUAGES.find((language) => language.code.slice(0, 2) === (navigator.language || '').slice(0, 2));

      this.voiceLanguage = stored || (browserLanguage ? browserLanguage.code : 'en-US');

      voiceControl = new VoiceControl({ language: this.voiceLanguage });

      voiceControl.on('listening', (listening) => {
        this.voiceListening = listening;

        if (!listening) {
          this.voiceInterim = '';
        }
      });

      voiceControl.on('interim', (text) => {
        this.voiceInterim = text;
      });

      voiceControl.on('result', ({ command, count, transcript }) => {
        this.voiceInterim = '';
        this.voiceError = '';

        if (!command) {
          this.voiceStatus = this.$t('voice.heardNoCommand', { text: transcript });
          return;
        }

        // One final result can hold the phrase several times ("plus haut plus
        // haut"): apply it once per repetition. Playback commands fire once.
        const repeats = command.group === 'transport' ? 1 : Math.min(count || 1, 5);

        for (let step = 0; step < repeats; step += 1) {
          this.voiceStatus = this.applyVoiceCommand(command);
        }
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
      });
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
        this.voiceStatus = '';
        voiceControl.start();
      }
    },

    onVoiceLanguageChange (language) {
      this.voiceLanguage = language;
      voiceStorage.save('language', language);

      if (voiceControl) {
        voiceControl.setLanguage(language);
      }
    },

    /** The Voice Commands window reports new step sizes: keep them for the next command. */
    onVoiceStepsChange (steps) {
      this.voiceSteps = steps;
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
</style>
