<template>
  <div
    id="main"
    class="lil-gui"
  >
    <ayva-mode :mode="mode" />

    <ayva-free-play
      ref="freePlay"
      :mode="mode"
      :current-stroke-name="currentStrokeName"
      :style="hudStyle"
      @update-parameters="updateParameters"
      @update-strokes="updateStrokes"
      @select-stroke="selectStroke"
    />

    <div
      id="emulator"
      ref="emulator"
      @click="onClickEmulator"
    />

    <ayva-gamepad-view :style="hudStyle" />

    <ayva-output
      :style="hudStyle"
      :mode="mode"
      :auto-paused="autoPaused"
      @update-limits="updateLimits"
      @update-parameters="updateParameters"
      @request-connection="requestConnection"
      @disconnect="disconnect"
      @voice-bpm="onVoiceBpm"
      @voice-action="onVoiceAction"
    />

    <div class="actions">
      <div class="hud-button" @click="showHud = !showHud">
        <hud-on-icon v-show="showHud" />
        <hud-off-icon v-show="!showHud" />
      </div>

      <button
        id="home"
        :disabled="homing"
        @click="home()"
      >
        {{ $t('app.home') }}
      </button>

      <button
        id="start-free-play"
        :disabled="mode === 'Free Play' || !strokes.length || homing"
        @click="freePlay()"
      >
        <span>{{ $t('app.freePlay') }}</span> <span style="font-size: 12px">(Space)</span>
      </button>

      <button
        id="stop"
        :disabled="mode === 'Stopped'"
        @click="stop"
      >
        <span>{{ $t('app.stop') }}</span> <span style="font-size: 12px">(Esc)</span>
      </button>
    </div>

    <div id="current-bpm" :style="hudStyle">
      <div class="faux-bpm-track" />

      <ayva-slider
        ref="bpmSlider"
        :options="bpmSliderOptions"
        :disabled="bpmDisabled ? '' : null"
        @update="currentBpm = $event"
        @start="bpmSliderActive = true"
        @end="bpmSliderActive = false"
        @change="onChange"
      />
      <div
        class="label"
        :disabled="bpmDisabled ? '' : null"
      >
        <span>{{ $t('app.currentBpm') }}</span>
      </div>
    </div>

    <ayva-modal :show="showReleaseNotes" lil-gui>
      <ayva-release-notes @close="onCloseReleaseNotes" />
    </ayva-modal>

    <ayva-modal :show="showLicense" lil-gui>
      <ayva-license ref="licenseModal" @close="showLicense = false" />
    </ayva-modal>

    <ayva-modal :show="showGamepad" lil-gui>
      <ayva-gamepad @close="showGamepad = false" />
    </ayva-modal>

    <ayva-modal :show="showUpdate" lil-gui>
      <ayva-update
        v-if="updateInfo"
        :info="updateInfo"
        :busy="updating"
        @install="installUpdate"
        @close="showUpdate = false"
      />
    </ayva-modal>

    <div class="logo" :style="hudStyle">
      <span>
        <n-dropdown
          ref="appSettingsDropdown"
          placement="bottom-start"
          trigger="click"
          size="small"
          :options="settingsDropdownOptions"
          :disabled="mode !== 'Stopped'"
          @select="onSelectSettings"
        >
          <settings-icon class="app-settings" :disabled="mode !== 'Stopped' ? '' : null" />
        </n-dropdown>
      </span>
      <span class="site-gamepad">
        <span class="site-gamepad-label">{{ $t('gamepad.title') }}</span>
        <button type="button" class="site-gamepad-button" :title="$t('gamepad.title')" :aria-label="$t('gamepad.title')" @click="showGamepad = true">
          <span class="site-gamepad-icon">🎮</span>
        </button>
      </span>
      <span class="site-language">
        <n-dropdown
          placement="top-start"
          trigger="click"
          size="small"
          :options="siteLanguageOptions"
          @select="onSelectSiteLanguage"
        >
          <button type="button" class="site-language-button" :title="$t('language.label')">
            <span class="site-language-icon">🌐</span>
            <span>{{ siteLanguageLabel }}</span>
          </button>
        </n-dropdown>
      </span>
      <span ref="logo">Ayva Stroker <span class="ayva">Lite</span>
      </span>
      <span style="margin-left: 2rem">
        <a
          href="https://discord.gg/WKdSFzjdcG"
          target="_blank"
          style="display: flex; color: var(--ayva-blue);"
        >
          <discord-icon style="width: 1.25rem" />
        </a>
      </span>
    </div>

    <div class="bottom-right">
      <button
        type="button"
        class="update-button"
        :class="{ available: updateAvailable, busy: checkingUpdate || updating }"
        :title="updateTitle"
        :aria-label="updateTitle"
        @click="onUpdateClick"
      >
        <span class="update-icon">⟳</span>
        <span>{{ updateButtonText }}</span>
      </button>

      <span class="app-version" :title="$t('update.title')">v{{ appVersion }}</span>

      <a
        class="buy-coffee"
        :href="coffeeUrl"
        target="_blank"
        rel="noopener noreferrer"
        :title="$t('app.buyCoffee')"
      >
        <img
          class="buy-coffee-cup"
          src="https://storage.ko-fi.com/cdn/cup-border.png"
          alt=""
          @error="$event.target.style.display = 'none'"
        />
        <span>{{ $t('app.buyCoffee') }}</span>
      </a>
    </div>
  </div>
</template>

<script>
import OSREmulator from 'osr-emu';
import {
  Ayva, WebSocketDevice, ConsoleDevice, BLEDevice
} from 'ayvajs';
import { computed, h } from 'vue';
import { useNotification, useDialog } from 'naive-ui';
import { createAyva } from './lib/ayva-config.js';
import AyvaSlider from './components/widgets/AyvaSlider.vue';
import AyvaCheckbox from './components/widgets/AyvaCheckbox.vue';
import AyvaOutput from './components/AyvaOutput.vue';
import AyvaModal from './components/AyvaModal.vue';
import AyvaFreePlay from './components/AyvaFreePlay.vue';
import AyvaMode from './components/AyvaMode.vue';
import AyvaController from './lib/controller.js';
import AyvaReleaseNotes from './components/AyvaReleaseNotes.vue';
import AyvaLicense from './components/AyvaLicense.vue';
import AyvaGamepad from './components/AyvaGamepad.vue';
import AyvaGamepadView from './components/AyvaGamepadView.vue';
import AyvaUpdate from './components/AyvaUpdate.vue';
import Storage from './lib/ayva-storage';
import { setLocale, t, SITE_LANGUAGES } from './lib/i18n.js';
import { startGamepadControl, stopGamepadControl } from './lib/gamepad-control.js';
import { APP_VERSION, checkForUpdates, installNativeUpdate } from './lib/updater.js';
import PatreonIcon from './assets/icons/patreon.svg';
import { clamp, formatter, eventMixin, triggerMouseEvent } from './lib/util.js';
import { drawTwistBpm, getTwistBpmRange } from './lib/twist-bpm.js';
import { createBpmSmoother, isBpmSmooth, resetBpmSmoother, stepBpmSmoother } from './lib/bpm-smooth.js';
import CustomBehaviorStorage from './lib/custom-behavior-storage';
import settingsStorage from './lib/settings-storage';
import RubjoyBLEDevice from './lib/rubjoy-ble-device.js';
import LauncherSerialDevice from './lib/launcher-serial-device.js';

// These need to be "globals" so they aren't proxied by Vue... because issues with private members :(
const ayva = createAyva();

let controller;
let emulator;
let connectHomingTimer = null;
let connectHomingDevice = null;

// Slow TCode speed command for the first move after connecting: 120 means
// 0.12 axis length per second, so half a stroke takes a little over 4 s.
const CONNECT_HOME_SPEED = 120;
const CONNECT_HOME_MARGIN_MS = 350;

// Independent twist BPM: rewrite the R0 TCode of every outgoing line
// (stroke ticks, transitions, start moves) with our own oscillator, so the
// twist speed never follows the stroke BPM or the transition speed.
const twistOsc = {
  angle: 0,
  lastTime: 0,
  bpm: 20,
  targetBpm: 20,
  smoother: createBpmSmoother(),
  started: false,
  params: null,
  transition: null,
  // Free Play pause: hold the twist at its current position, resume there.
  paused: false,
  hold: false,
  frozen: null,
};
const twistToken = /(^|\s)R0(\d{4})(?=\s|$)/;

const twistParamsFromState = (state) => {
  const from = Number(state.from ?? 0.5);
  const to = Number(state.to ?? 0.5);

  if (!state.moving) {
    const rest = 0.5 * (from + to);

    return { from: rest, to: rest, phase: 0, ecc: 0, shift: 0 };
  }

  return {
    from,
    to,
    phase: Number(state.phase) || 0,
    ecc: Number(state.ecc) || 0,
    shift: Number(state.shift) || 0,
  };
};

const twistValue = (params, angle) => {
  const p = 0.5 * (params.to + params.from);
  const u = 0.5 * (params.to - params.from);
  const r = angle + 0.5 * Math.PI * params.phase + params.shift;

  return clamp(p - u * Math.cos(r + params.ecc * Math.sin(r)), 0, 1);
};

const twistDerivative = (params, angle) => {
  const u = 0.5 * (params.to - params.from);
  const r = angle + 0.5 * Math.PI * params.phase + params.shift;
  const y = r + params.ecc * Math.sin(r);

  return u * Math.sin(y) * (1 + params.ecc * Math.cos(r));
};

const sameTwistParams = (a, b) => ['from', 'to', 'phase', 'ecc', 'shift']
  .every((key) => Math.abs(a[key] - b[key]) < 1e-6);

const blendTwistParams = (a, b, progress) => {
  const k = progress * progress * (3 - 2 * progress);
  const mix = (key) => a[key] + (b[key] - a[key]) * k;

  return {
    from: mix('from'),
    to: mix('to'),
    phase: mix('phase'),
    ecc: mix('ecc'),
    shift: mix('shift'),
  };
};

// Find an oscillator angle that gives targetValue with these parameters.
// If oldDerivative is set, keep the current direction of motion.
const alignTwistAngle = (params, targetValue, oldAngle, oldDerivative, strict) => {
  const p = 0.5 * (params.to + params.from);
  const u = 0.5 * (params.to - params.from);

  if (Math.abs(u) < 1e-6) {
    return null;
  }

  const c = clamp((p - targetValue) / u, -1, 1);
  const acosC = Math.acos(c);
  const offset = 0.5 * Math.PI * params.phase + params.shift;
  const wantSign = Math.sign(oldDerivative);
  let best = null;

  [acosC, -acosC].forEach((y) => {
    let r = y;

    for (let i = 0; i < 8; i++) {
      r = y - params.ecc * Math.sin(r);
    }

    const derivative = u * Math.sin(y) * (1 + params.ecc * Math.cos(r));
    let angle = r - offset;

    angle += 2 * Math.PI * Math.round((oldAngle - angle) / (2 * Math.PI));

    const distance = Math.abs(angle - oldAngle);
    const matches = strict && Math.abs(oldDerivative) > 1e-6
      ? Math.sign(derivative) === wantSign
      : false;

    if (!best || (matches && !best.matches)
      || (matches === best.matches && distance < best.distance)) {
      best = { angle, distance, matches };
    }
  });

  return best ? best.angle : null;
};

const syncTwistAngle = (params, raw) => {
  const angle = alignTwistAngle(params, raw, twistOsc.angle, 0, false);

  if (angle !== null) {
    twistOsc.angle = angle;
  }
};

const rewriteTwistCommand = (command) => {
  if (typeof command !== 'string' || !twistToken.test(command)) {
    return command;
  }

  const state = controller ? controller.getTwistState() : null;

  if (!state) {
    twistOsc.lastTime = 0;

    // Free Play pause: keep the twist where it was when the pause started.
    // Without this, the stroke's own twist value would pull it away.
    if (twistOsc.paused && twistOsc.params) {
      const axis = ayva.getAxis('R0');
      const min = Number(axis?.min ?? 0);
      const max = Number(axis?.max ?? 1);
      const span = max - min;

      if (Number.isFinite(span) && span > 1e-6) {
        const value = twistValue(twistOsc.params, twistOsc.angle);
        const code = String(clamp(Math.round((span * value * 0.9999 + min) * 10000), 0, 9999)).padStart(4, '0');

        twistOsc.frozen = value;
        twistOsc.hold = true;

        return command.replace(twistToken, `$1R0${code}`);
      }
    }

    return command;
  }

  const axis = ayva.getAxis('R0');
  const min = Number(axis?.min ?? 0);
  const max = Number(axis?.max ?? 1);
  const span = max - min;

  if (!Number.isFinite(span) || span <= 1e-6) {
    return command;
  }

  const match = command.match(twistToken);
  const currentRaw = clamp((Number(match[2]) / 9999 - min) / span, 0, 1);
  const now = performance.now();
  const target = twistParamsFromState(state);
  let params = target;
  let blending = false;
  const transition = twistOsc.transition;

  // Blend the twist settings from the previous stroke to the new one during
  // the movement transition, so center, amplitude and phase never jump.
  if (transition && transition.from) {
    const progress = clamp((now - transition.start) / (transition.duration * 1000), 0, 1);

    if (progress < 1) {
      params = blendTwistParams(transition.from, target, progress);
      blending = true;
    } else {
      twistOsc.transition = null;
    }
  }

  const elapsed = twistOsc.lastTime ? (now - twistOsc.lastTime) / 1000 : Infinity;

  // First tick or long gap (start, resume): match the current position
  // instead of catching up many turns at once.
  if (!twistOsc.lastTime || elapsed > 0.5 || elapsed < 0) {
    twistOsc.lastTime = now;

    // After a pause, restart from the held twist position instead of the
    // stroke's own twist value.
    if (twistOsc.hold) {
      syncTwistAngle(params, twistOsc.frozen ?? currentRaw);
      twistOsc.hold = false;
    } else {
      syncTwistAngle(params, currentRaw);
    }

    if (!twistOsc.started) {
      twistOsc.bpm = drawTwistBpm();
      twistOsc.targetBpm = twistOsc.bpm;
      resetBpmSmoother(twistOsc.smoother, twistOsc.bpm);
      twistOsc.started = true;
    } else {
      // Resume after a gap: restart the ramp from the current speed so the
      // twist does not jump to a new speed.
      resetBpmSmoother(twistOsc.smoother, twistOsc.bpm);
    }
  } else {
    const dt = clamp(elapsed, 0, 0.25);
    const { low, high } = getTwistBpmRange();
    const before = Math.floor(twistOsc.angle / (2 * Math.PI));

    twistOsc.targetBpm = clamp(twistOsc.targetBpm, low, high);
    twistOsc.bpm = stepBpmSmoother(twistOsc.smoother, twistOsc.targetBpm, now);
    twistOsc.angle += ((2 * Math.PI * twistOsc.bpm) / 60) * dt;
    twistOsc.lastTime = now;

    if (Math.floor(twistOsc.angle / (2 * Math.PI)) > before) {
      twistOsc.targetBpm = drawTwistBpm();
    }

    // Safety net if the twist settings change without a transition event
    // (for example a noisy stroke): keep the displayed position continuous.
    if (!blending && twistOsc.params && !sameTwistParams(twistOsc.params, params)) {
      const oldValue = twistValue(twistOsc.params, twistOsc.angle);
      const oldDerivative = twistDerivative(twistOsc.params, twistOsc.angle);
      const angle = alignTwistAngle(params, oldValue, twistOsc.angle, oldDerivative, true);

      if (angle !== null) {
        twistOsc.angle = angle;
      }
    }
  }

  const value = twistValue(params, twistOsc.angle);
  const code = String(clamp(Math.round((span * value * 0.9999 + min) * 10000), 0, 9999)).padStart(4, '0');

  twistOsc.params = { ...params };

  return command.replace(twistToken, `$1R0${code}`);
};

export default {

  components: {
    AyvaOutput,
    AyvaFreePlay,
    AyvaMode,
    AyvaSlider,
    AyvaReleaseNotes,
    AyvaLicense,
    AyvaGamepad,
    AyvaGamepadView,
    AyvaUpdate,
    AyvaModal,
  },

  provide () {
    return {
      globalAyva: ayva,
      globalDevice: computed(() => this.device),
      globalParameters: computed(() => this.parameters),
      globalEvents: computed(() => this.events),
      modals: computed(() => this.modals),
      deviceType: computed(() => this.deviceType),
      createRubjoyEmulator: computed(() => this.createRubjoyEmulator),
    };
  },

  inject: {
    spinner: {
      from: 'globalSpinner',
    },
  },

  props: [],

  setup () {
    const notification = useNotification();
    const dialog = useDialog();
    return {
      dialog,
      notify: notification,
    };
  },

  data () {
    return {
      stopped: true,
      disconnectInterval: null,
      mode: 'Stopped',
      autoPaused: false,
      homing: false,
      strokes: [],
      parameters: {},
      bpmSliderActive: false,
      currentBpm: 60,
      currentStrokeName: 'None',
      bpmDisabled: false,
      bpmAnimationFrame: null,

      bpmSliderOptions: {
        start: [60],
        tooltips: true,
        behaviour: 'snap',
        connect: true,
        step: 1,
        range: {
          min: 0,
          max: 200,
        },
        format: formatter(),
      },

      device: new LauncherSerialDevice(),

      deviceType: null,

      showHud: true,

      showReleaseNotes: false,

      showLicense: false,

      showGamepad: false,

      patreonUrl: 'https://patreon.com/soritesparadox',

      eggplantUrl: 'https://ko-fi.com/Y1S32DARR7',

      coffeeUrl: 'https://ko-fi.com/Y1S32DARR7',

      updateInfo: null,

      appVersion: APP_VERSION,

      showUpdate: false,

      checkingUpdate: false,

      updating: false,

      events: { ...eventMixin },

      globalSettings: new Storage('global-settings'),

      modals: {
        count: 0,
      },
    };
  },

  computed: {
    hudStyle () {
      return this.showHud ? '' : 'visibility: hidden !important';
    },

    settingsDropdownOptions () {
      return [{
        key: 'import',
        label: this.$t('app.importSettings'),
      }, {
        key: 'export',
        label: this.$t('app.exportSettings'),
      }, {
        key: 'settingsFolder',
        label: this.$t('app.settingsFolder'),
      }, {
        key: 'release',
        label: this.$t('app.releaseNotes'),
      }, {
        key: 'license',
        label: this.$t('app.license'),
      }, {
        key: 'patreon',
        label: this.$t('app.patreon'),
      }, {
        key: 'resetSettings',
        label: this.$t('app.resetSettings'),
      }];
    },

    siteLanguageOptions () {
      return SITE_LANGUAGES.map(({ code, label }) => ({ key: code, label }));
    },

    siteLanguageLabel () {
      const current = SITE_LANGUAGES.find(({ code }) => code === this.$i18n.locale);

      return current ? current.label : 'English';
    },

    updateAvailable () {
      return Boolean(this.updateInfo && this.updateInfo.available);
    },

    updateTitle () {
      return this.updateAvailable
        ? this.$t('update.available', { version: this.updateInfo.latest })
        : this.$t('update.check');
    },

    updateButtonText () {
      const label = this.$t('update.button');

      return this.updateAvailable ? `${label} v${this.updateInfo.latest}` : label;
    },
  },

  watch: {
    'device.connected' (connected) {
      if (!connected) {
        this.cancelConnectHoming();
        ayva.removeOutput(this.device);
        ayva.stop();
      }
    },

    deviceType () {
      if (emulator) {
        emulator.destroy();
        ayva.removeOutput(emulator);

        if (this.deviceType === 'RUBJOY') {
          emulator = this.createRubjoyEmulator(this.$refs.emulator);
        } else {
          emulator = new OSREmulator(this.$refs.emulator, { model: this.deviceType });
        }

        ayva.addOutput(emulator);
      }
    },
  },

  beforeCreate () {
    new CustomBehaviorStorage().migrateLegacyStrokes(); // TODO: Remove this in a future release.

    const ayvaStop = ayva.stop.bind(ayva);

    ayva.stop = () => {
      // TODO: Remove this once Ayva supports on stop events.
      ayvaStop();
      this.onAyvaStop();
    };

    const wrappedOutputs = new WeakMap();
    const wrapOutput = (output) => {
      if (!output || typeof output.write !== 'function') {
        return output;
      }

      if (wrappedOutputs.has(output)) {
        return wrappedOutputs.get(output);
      }

      const wrapper = {
        write: (command) => output.write(rewriteTwistCommand(command)),
      };

      wrappedOutputs.set(output, wrapper);
      wrappedOutputs.set(wrapper, wrapper);

      return wrapper;
    };
    const ayvaAddOutput = ayva.addOutput.bind(ayva);
    const ayvaRemoveOutput = ayva.removeOutput.bind(ayva);

    ayva.addOutput = (...outputs) => ayvaAddOutput(...outputs.map(wrapOutput));
    ayva.removeOutput = (output) => ayvaRemoveOutput(wrappedOutputs.get(output) || output);
  },

  beforeMount () {
    this.refreshOutputSettings();
  },

  mounted () {
    const watchProperties = [
      'bpmSliderActive',
      'currentBpm',
      'strokes',
      'parameters',
    ];

    watchProperties.forEach((prop) => this.$watch(prop, () => this.updateController(), { immediate: true, deep: true }));

    window.addEventListener('keyup', (event) => {
      const noModals = this.modals.count === 0;

      if (noModals && event.key === 'Escape') {
        this.stop();
      } else if (noModals && event.key === ' ') {
        // Toggle Free Play Mode on Space Click
        if (this.mode === 'Free Play') {
          this.stop();
        } else {
          this.freePlay();
        }
      }
    });

    window.addEventListener('keydown', (event) => {
      const noModals = this.modals.count === 0;

      if (noModals && event.key === ' ') {
        event.preventDefault();
      }
    });

    this.events.on('refresh-output-settings', () => {
      this.refreshOutputSettings();
    });

    emulator = this.deviceType === 'RUBJOY'
      ? this.createRubjoyEmulator(this.$refs.emulator)
      : new OSREmulator(this.$refs.emulator, { model: this.deviceType });

    ayva.addOutput(emulator);

    this.showReleaseNotes = this.globalSettings.load('show-release-notes-1.47.0') ?? true;

    this.patreonPromo();

    setTimeout(() => this.checkUpdates(false), 1200);

    startGamepadControl({
      togglePlay: () => this.onGamepadPlay(),
      home: () => this.onGamepadHome(),
    });
  },

  beforeUnmount () {
    stopGamepadControl();
  },

  methods: {
    onChange () {
      // Triggered when user clicks a location on slider without dragging...
      if (controller) {
        controller.bpmSliderState.updated = true;
      }
    },

    onSelectSiteLanguage (code) {
      setLocale(code);
    },

    onSelectSettings (key) {
      if (key === 'export') {
        settingsStorage.export();
      } else if (key === 'import') {
        settingsStorage.import().then((success) => {
          if (success) {
            new CustomBehaviorStorage().migrateLegacyStrokes();
            this.spinner.show(new Promise(() => {}));
            window.location.reload();
          }
        });
      } else if (key === 'settingsFolder') {
        this.openSettingsFolder();
      } else if (key === 'release') {
        this.showReleaseNotes = true;
      } else if (key === 'license') {
        this.showLicense = true;
      } else if (key === 'patreon') {
        window.open(this.patreonUrl, '_blank').focus();
      } else if (key === 'resetSettings') {
        this.confirmResetSettings();
      }
    },

    confirmResetSettings () {
      this.dialog.warning({
        title: this.$t('app.resetTitle'),
        content: this.$t('app.resetContent'),
        positiveText: this.$t('app.resetConfirm'),
        negativeText: this.$t('app.resetCancel'),
        autoFocus: false,
        onPositiveClick: () => {
          window.localStorage.clear();
          window.location.reload();
        },
      });
    },

    async openSettingsFolder () {
      let opened = false;

      try {
        const response = await fetch('/api/open-settings', { method: 'POST', cache: 'no-store' });
        const type = response.headers.get('content-type') || '';

        if (response.ok && type.indexOf('application/json') === 0) {
          const data = await response.json();

          opened = Boolean(data && data.ok);
        }
      } catch (error) {
        opened = false;
      }

      if (!opened) {
        this.notify.warning({ content: this.$t('app.settingsFolderUnavailable'), duration: 4000 });
      }
    },

    async checkUpdates (manual) {
      if (this.checkingUpdate || this.updating) {
        return;
      }

      this.checkingUpdate = true;

      let result = null;

      try {
        result = await checkForUpdates();
      } catch (error) {
        result = null;
      }

      this.checkingUpdate = false;

      if (!result || !result.ok) {
        if (manual) {
          this.notify.error({ content: this.$t('update.checkFailed'), duration: 3000 });
        }

        return;
      }

      this.updateInfo = result;

      if (result.available) {
        this.showUpdate = true;
      } else if (manual) {
        this.notify.success({ content: this.$t('update.upToDate', { version: result.current }), duration: 3000 });
      }
    },

    onUpdateClick () {
      if (this.updateAvailable) {
        this.showUpdate = true;
        return;
      }

      this.checkUpdates(true);
    },

    async installUpdate () {
      if (!this.updateInfo || this.updating) {
        return;
      }

      if (this.updateInfo.launcher) {
        this.updating = true;

        const result = await installNativeUpdate();

        if (!result || !result.ok) {
          this.updating = false;
          this.notify.error({ content: this.$t('update.installFailed'), duration: 4000 });
          return;
        }

        this.showUpdate = false;
        this.notify.info({ content: this.$t('update.restarting'), duration: 10000 });
        return;
      }

      const target = this.updateInfo.url || this.updateInfo.page;

      if (target) {
        window.open(target, '_blank', 'noopener');
      }

      this.showUpdate = false;
    },

    onCloseReleaseNotes () {
      this.showReleaseNotes = false;
      this.globalSettings.save('show-release-notes-1.47.0', false);
    },

    onClickEmulator () {
      // Hack to make sure settings dropdown can see click outside event in order to close.
      // For some reason the canvas is swallowing the events.
      triggerMouseEvent(this.$refs.emulator, 'mousedown');
      triggerMouseEvent(this.$refs.emulator, 'mouseup');
    },

    updateLimits (axis) {
      ayva.updateLimits(axis.name, axis.limits.min, axis.limits.max);
    },

    /** `step` is the BPM amount chosen in the Voice Commands window. */
    onVoiceBpm (step) {
      if (this.$refs.freePlay) {
        this.$refs.freePlay.adjustBpmWindow(step);
      }
    },

    /** `action` is the playback command that was spoken: start, stop or home. */
    /** Bottom face button of the gamepad: play when stopped, stop when playing. */
    onGamepadPlay () {
      if (this.modals.count > 0) {
        return;
      }

      if (this.mode === 'Stopped') {
        if (this.strokes.length) {
          this.freePlay();
        }
      } else {
        this.stop();
      }
    },

    /** Left face button of the gamepad: home the device. */
    onGamepadHome () {
      if (this.modals.count > 0) {
        return;
      }

      this.home();
    },

    onVoiceAction (action) {
      if (action === 'home') {
        this.home();
      } else if (action === 'stop') {
        this.stop();
      } else if (action === 'start' && this.mode !== 'Free Play' && this.strokes.length) {
        this.freePlay();
      }
    },

    updateParameters (parameter) {
      this.parameters[parameter.name] = parameter.value;
    },

    updateStrokes (strokes) {
      this.strokes = strokes;
    },

    updateController () {
      if (controller) {
        controller.strokes = this.strokes;
        controller.parameters = this.parameters;
        controller.bpmSliderState.active = this.bpmSliderActive;
        controller.bpmSliderState.value = this.currentBpm;
      }
    },

    selectStroke (stroke) {
      if (this.homing) {
        return;
      }

      this.startController();
      controller.startManualMode(stroke);
      this.mode = 'Manual';
    },

    freePlay () {
      if (this.homing || !this.strokes.length) {
        return;
      }

      this.startController();
      controller.startFreePlayMode();
      this.mode = 'Free Play';
    },

    getBpm () {
      return Number(this.$refs.bpmSlider.get());
    },

    setBpm (bpm) {
      this.$refs.bpmSlider.set(bpm);
    },

    createBpmAnimation (duration, targetBpm) {
      const startTime = performance.now();
      const endTime = startTime + duration * 1000;
      const startBpm = this.getBpm();

      const updateFrame = () => {
        const currentBpm = Math.round(Ayva.map(performance.now(), startTime, endTime, startBpm, targetBpm));
        this.setBpm(currentBpm);

        this.bpmAnimationFrame = requestAnimationFrame(updateFrame);
      };

      this.bpmAnimationFrame = requestAnimationFrame(updateFrame);
    },

    clearBpmAnimation () {
      cancelAnimationFrame(this.bpmAnimationFrame);
    },

    startController () {
      // TODO: Check if Ayva's current behavior is equal to the controller as well.
      if (!controller) {
        controller = new AyvaController();

        // Random pauses of Free Play also freeze the auto windows and the twist.
        controller.on('pause-state', (paused) => {
          this.autoPaused = Boolean(paused);
          twistOsc.paused = Boolean(paused);
        });

        controller.on('transition-start', (duration, targetBpm) => {
          twistOsc.transition = {
            start: performance.now(),
            duration: Math.max(0.05, Number(duration) || 1),
            from: twistOsc.params ? { ...twistOsc.params } : null,
          };

          if (!isBpmSmooth()) {
            this.createBpmAnimation(duration, targetBpm);
          }
          this.currentStrokeName = 'Transitioning...';
          this.bpmDisabled = true;
        });

        controller.on('transition-end', (stroke, bpm) => {
          twistOsc.transition = null;
          this.currentStrokeName = typeof stroke === 'string' ? stroke : 'Custom';
          this.bpmDisabled = false;
          this.clearBpmAnimation();
          if (bpm && !isBpmSmooth()) {
            this.setBpm(bpm);
          }
        });

        controller.on('update-bpm', (bpm) => {
          this.setBpm(bpm);
        });

        controller.on('update-current-behavior', (name) => {
          this.currentStrokeName = name;
        });

        controller.on('toggle-bpm-enabled', (value) => {
          this.bpmDisabled = !value;
        });

        controller.on('script-error', (scriptName, error) => {
          ayva.stop();
          this.notify.error({
            content: t('app.scriptError', { name: scriptName }),
            meta: error.message,
          });
        });

        this.updateController();
        ayva.do(controller);
      }
    },

    home () {
      if (this.homing) {
        return;
      }

      ayva.stop();
      ayva.home();
    },

    stop () {
      ayva.stop();
    },

    onAyvaStop () {
      controller = null;
      this.autoPaused = false;
      twistOsc.lastTime = 0;
      twistOsc.params = null;
      twistOsc.transition = null;
      twistOsc.paused = false;
      twistOsc.hold = false;
      twistOsc.frozen = null;
      this.mode = 'Stopped';
      this.currentStrokeName = 'None';
      this.bpmDisabled = false;
      this.clearBpmAnimation();
    },

    /**
     * TCode line that moves all axes slowly to their home position. Linear and
     * rotation axes ramp from the device's current position with a speed
     * command (S); auxiliary outputs switch off at once.
     */
    buildConnectHomeCommand () {
      const pieces = [];
      let farthest = 0;

      ayva.getAxes().forEach((axis) => {
        const normalized = Math.min(1, Math.max(0, Number(axis.defaultValue) * 0.9999));
        const scaled = (axis.max - axis.min) * normalized + axis.min;
        const magnitude = Math.min(9999, Math.max(0, Math.round(scaled * 10000)));
        const text = String(magnitude).padStart(4, '0');

        if (axis.type === 'linear' || axis.type === 'rotation') {
          pieces.push(`${axis.name}${text}S${CONNECT_HOME_SPEED}`);
          farthest = Math.max(farthest, magnitude / 10000, 1 - magnitude / 10000);
        } else {
          pieces.push(`${axis.name}${text}`);
        }
      });

      return {
        line: pieces.length ? `${pieces.join(' ')}\n` : '',
        seconds: farthest / (CONNECT_HOME_SPEED / 1000),
      };
    },

    /**
     * First move after connecting: the device goes to its home position slowly.
     * The TCode speed command is written directly (the firmware ramps from its
     * own current position), the app axis values and emulator follow the same
     * target, and the device is only added to Ayva's outputs once the slow move
     * is over. Playback and Home are blocked during that move.
     */
    startConnectHoming () {
      if (!this.device || !this.device.connected) {
        return;
      }

      if (connectHomingDevice === this.device) {
        return;
      }

      this.cancelConnectHoming();
      connectHomingDevice = this.device;

      // Rubjoy centers itself during its own connection handshake.
      if (this.deviceType === 'RUBJOY') {
        for (const axis in ayva.$) { // eslint-disable-line guard-for-in
          ayva.$[axis].value = ayva.$[axis].defaultValue;
        }
        ayva.addOutput(this.device);
        return;
      }

      const home = this.buildConnectHomeCommand();

      try {
        if (home.line) {
          this.device.write(home.line);
        }
      } catch (error) {
        console.warn(error); // eslint-disable-line no-console
      }

      for (const axis in ayva.$) { // eslint-disable-line guard-for-in
        ayva.$[axis].value = ayva.$[axis].defaultValue;
      }

      this.homing = true;
      const wait = Math.ceil(home.seconds * 1000) + CONNECT_HOME_MARGIN_MS;

      connectHomingTimer = setTimeout(() => {
        connectHomingTimer = null;
        // Always release the Play/Home buttons when the move is over, even if
        // the device was replaced in the meantime.
        this.homing = false;

        if (connectHomingDevice === this.device && this.device && this.device.connected) {
          ayva.addOutput(this.device);
        }
      }, wait);
    },

    cancelConnectHoming () {
      if (connectHomingTimer !== null) {
        clearTimeout(connectHomingTimer);
        connectHomingTimer = null;
      }

      connectHomingDevice = null;
      this.homing = false;
    },

    requestConnection () {
      const promise = this.device.requestConnection().then(() => {
        this.startConnectHoming();
      }).catch((error) => {
        if (error instanceof DOMException) {
          /* For serial connections, do nothing if no port was selected. */
          console.warn(error); // eslint-disable-line no-console
        } else {
          this.notify.error({
            content: error.message,
          });
        }
      });

      this.spinner.show(promise);
    },

    disconnect () {
      this.cancelConnectHoming();
      ayva.removeOutput(this.device);
      this.device.disconnect();
    },

    refreshOutputSettings () {
      const outputSettingsStorage = new Storage('output-settings');

      const deviceType = outputSettingsStorage.load('deviceType') || 'OSR2';
      const host = outputSettingsStorage.load('host') || 'localhost';
      const port = Number(outputSettingsStorage.load('port') || 80);
      const frequency = Number(outputSettingsStorage.load('frequency') || 50);
      const connectionType = outputSettingsStorage.load('connectionType') || 'serial';

      ayva.frequency = frequency;

      this.cancelConnectHoming();

      // TODO: This shouldn't happen, but maybe handle case where device is currently connected.
      if (deviceType === 'RUBJOY') {
        this.device = new RubjoyBLEDevice(() => new Promise((resolve) => {
          this.$nextTick(() => resolve(ayva.$.stroke.value));
        }));
      } else if (connectionType === 'websocket') {
        this.device = new WebSocketDevice(host, port);
      } else if (connectionType === 'console') {
        this.device = new ConsoleDevice();
      } else if (connectionType === 'ble') {
        this.device = new BLEDevice();
      } else {
        this.device = new LauncherSerialDevice();
      }

      this.deviceType = deviceType;
    },

    patreonPromo () {
      const checkboxStorage = new Storage('checkbox-value');
      const resetPromoStorage = new Storage('promo-reset');

      if (!resetPromoStorage.load('patreon')) {
        checkboxStorage.save('patreon-promo-disabled', false);
        resetPromoStorage.save('patreon', true);
      }

      const patreonPromoDisabled = checkboxStorage.load('patreon-promo-disabled');

      if (patreonPromoDisabled) {
        return;
      }

      const patreonStyle = { style: 'color: rgb(255, 66, 77)' };

      setTimeout(() => {
        this.notify.info({
          content: t('app.promo.title'),
          meta: () => h(
            'div',
            [
              t('app.promo.text'),
              h('a', {
                href: this.patreonUrl,
                target: '_blank',
                ...patreonStyle,
              }, t('app.promo.link')),
              h(
                'div',
                { class: 'lil-gui patreon-promo-disable' },
                [
                  h('span', t('app.promo.hide')),
                  h(AyvaCheckbox, {
                    storageKey: 'patreon-promo-disabled',
                  })]
              )]
          ),
          avatar: () => h(PatreonIcon, patreonStyle),
        });
      }, 30000);
    },

    createRubjoyEmulator (element) {
      const indigo = [0.294 * 0.75, 0.0, 0.51 * 0.75];

      const rubjoyEmulator = new OSREmulator(element);
      rubjoyEmulator.osrModel.objects.base.children[0].material.color.fromArray([0.075, 0.075, 0.075]);
      rubjoyEmulator.osrModel.objects.receiver.children[0].material.color.fromArray(indigo);

      return rubjoyEmulator;
    },
  },
};
</script>

<style src="./assets/main.css"></style>
<style>
.ayva-remote-promo {
  position: fixed;
  bottom: 10vh;
  z-index: 1000;
  left: 2vw;
  font-size: 0.75rem;
}
</style>
