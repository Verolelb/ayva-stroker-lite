<template>
  <div class="modal-body-gamepad">
    <div class="toolbar">
      <span class="toolbar-left">
        <span>{{ $t('gamepad.title') }}</span>
      </span>
      <span class="toolbar-right">
        <span>
          <close-icon class="close icon" @click="$emit('close')" />
        </span>
      </span>
    </div>

    <div class="gamepad-content lil-gui children">
      <div class="gamepad-status" :class="{ connected }">
        <span class="gamepad-dot" />
        <span>{{ connected ? $t('gamepad.statusConnected', { name }) : $t('gamepad.statusNone') }}</span>
      </div>

      <p v-if="!connected" class="gamepad-detect">
        {{ $t('gamepad.detectHint') }}
      </p>

      <div class="gamepad-row">
        <div class="gamepad-label">
          {{ $t('gamepad.leftStick') }}
        </div>
        <ayva-dropdown
          :model-value="leftTarget"
          :options="targetOptions"
          @change="onChange('left', $event)"
        />
      </div>

      <div class="gamepad-row">
        <div class="gamepad-label">
          {{ $t('gamepad.rightStick') }}
        </div>
        <ayva-dropdown
          :model-value="rightTarget"
          :options="targetOptions"
          @change="onChange('right', $event)"
        />
      </div>

      <p class="gamepad-hint">
        {{ $t('gamepad.hint') }}
      </p>

      <p class="gamepad-hint">
        {{ $t('gamepad.buttonsHint') }}
      </p>
    </div>
  </div>
</template>

<script>
import AyvaDropdown from './widgets/AyvaDropdown.vue';
import { gamepadState, setStickTarget, GAMEPAD_TARGETS } from '../lib/gamepad-control.js';

export default {
  components: {
    AyvaDropdown,
  },

  emits: ['close'],

  computed: {
    connected () {
      return gamepadState.connected;
    },

    name () {
      return gamepadState.name;
    },

    leftTarget () {
      return gamepadState.leftTarget;
    },

    rightTarget () {
      return gamepadState.rightTarget;
    },

    targetOptions () {
      return GAMEPAD_TARGETS.map(({ id, labelKey }) => ({
        key: id,
        label: this.$t(labelKey),
      }));
    },
  },

  methods: {
    onChange (stick, target) {
      setStickTarget(stick, target);
    },
  },
};
</script>

<style scoped>
.modal-body-gamepad {
  width: 330px;
}

.gamepad-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px;
  font-size: 12px;
}

.gamepad-status {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ayva-text-color-light-gray);
  line-height: 1.35;
}

.gamepad-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--ayva-color-error, #d03050);
}

.gamepad-status.connected .gamepad-dot {
  background-color: #4caf50;
}

.gamepad-detect {
  margin: -4px 0 0 16px;
  color: var(--ayva-text-color-blue);
  font-size: 11px;
  line-height: 1.35;
}

.gamepad-row {
  display: grid;
  grid-template-columns: 95px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
}

.gamepad-label {
  font-weight: bold;
  color: var(--ayva-text-color-off-white);
}

.gamepad-hint {
  margin: 0;
  padding-top: 8px;
  border-top: 1px solid var(--widget-color);
  color: var(--ayva-text-color-light-gray);
  line-height: 1.4;
}
</style>
