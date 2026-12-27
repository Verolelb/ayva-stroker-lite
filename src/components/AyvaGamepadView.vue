<template>
  <div v-if="connected" class="gamepad-view" :style="placement">
    <div class="gamepad-view-head">
      <span class="gamepad-view-dot" />
      <span class="gamepad-view-title">{{ $t('gamepad.title') }}</span>
      <span class="gamepad-view-name">{{ name }}</span>
    </div>

    <svg class="gamepad-svg" viewBox="0 0 300 186" role="img" :aria-label="$t('gamepad.title')">
      <!-- Shoulder buttons (LB / RB) -->
      <rect class="shoulder" :class="{ pressed: pressed(4) }" x="62" y="6" width="46" height="16" rx="7" />
      <rect class="shoulder" :class="{ pressed: pressed(5) }" x="192" y="6" width="46" height="16" rx="7" />

      <!-- Body -->
      <path
        class="pad-body"
        d="M 102 20
           C 72 20 56 36 48 60
           C 42 78 26 104 18 128
           C 10 152 24 174 46 174
           C 64 174 76 158 84 142
           L 96 128
           C 110 122 128 121 150 121
           C 172 121 190 122 204 128
           L 216 142
           C 224 158 236 174 254 174
           C 276 174 290 152 282 128
           C 274 104 258 78 252 60
           C 244 36 228 20 198 20 Z"
      />

      <!-- D-pad -->
      <rect class="dpad-arm" :class="{ pressed: pressed(12) }" x="76" y="92" width="8" height="13" rx="2" />
      <rect class="dpad-arm" :class="{ pressed: pressed(13) }" x="76" y="111" width="8" height="13" rx="2" />
      <rect class="dpad-arm" :class="{ pressed: pressed(14) }" x="63" y="102" width="13" height="8" rx="2" />
      <rect class="dpad-arm" :class="{ pressed: pressed(15) }" x="80" y="102" width="13" height="8" rx="2" />

      <!-- Left stick -->
      <g class="stick" :class="{ active: leftActive }">
        <circle class="stick-well" cx="94" cy="64" r="27" />
        <circle class="stick-glow" cx="94" cy="64" r="28" />
        <g class="stick-move" :style="leftStyle">
          <circle class="stick-knob" cx="94" cy="64" r="17" />
          <circle class="stick-cap" cx="94" cy="64" r="6" />
        </g>
      </g>

      <!-- Right stick -->
      <g class="stick" :class="{ active: rightActive }">
        <circle class="stick-well" cx="178" cy="102" r="20" />
        <circle class="stick-glow" cx="178" cy="102" r="21" />
        <g class="stick-move" :style="rightStyle">
          <circle class="stick-knob" cx="178" cy="102" r="13" />
          <circle class="stick-cap" cx="178" cy="102" r="4.5" />
        </g>
      </g>

      <!-- Menu / view buttons -->
      <circle class="small-btn" :class="{ pressed: pressed(8) }" cx="133" cy="50" r="5" />
      <circle class="small-btn" :class="{ pressed: pressed(9) }" cx="150" cy="50" r="5" />

      <!-- Face buttons: X = home (index 2), A = play/stop (index 0) -->
      <g class="face-btn home-btn" :class="{ pressed: pressed(2) }">
        <circle cx="204" cy="58" r="9.5" />
        <text x="204" y="58" text-anchor="middle" dominant-baseline="central">X</text>
      </g>
      <g class="face-btn" :class="{ pressed: pressed(3) }">
        <circle cx="204" cy="36" r="9.5" />
        <text x="204" y="36" text-anchor="middle" dominant-baseline="central">Y</text>
      </g>
      <g class="face-btn" :class="{ pressed: pressed(1) }">
        <circle cx="226" cy="58" r="9.5" />
        <text x="226" y="58" text-anchor="middle" dominant-baseline="central">B</text>
      </g>
      <g class="face-btn play-btn" :class="{ pressed: pressed(0) }">
        <circle cx="204" cy="80" r="9.5" />
        <text x="204" y="80" text-anchor="middle" dominant-baseline="central">A</text>
      </g>
    </svg>

    <div class="gamepad-view-mappings">
      <div class="gamepad-mapping">
        <span class="mapping-tag left">L</span>
        <span class="mapping-label">{{ $t('gamepad.leftStick') }}</span>
        <span class="mapping-arrow">→</span>
        <span class="mapping-target">{{ leftTargetLabel }}</span>
      </div>
      <div class="gamepad-mapping">
        <span class="mapping-tag right">R</span>
        <span class="mapping-label">{{ $t('gamepad.rightStick') }}</span>
        <span class="mapping-arrow">→</span>
        <span class="mapping-target">{{ rightTargetLabel }}</span>
      </div>
    </div>

    <div class="gamepad-view-legend">
      <span class="legend-item">
        <span class="legend-dot play" />{{ $t('gamepadView.playStop') }}
      </span>
      <span class="legend-item">
        <span class="legend-dot home" />{{ $t('gamepadView.home') }}
      </span>
    </div>
  </div>
</template>

<script>
import { gamepadState, gamepadLive, GAMEPAD_TARGETS } from '../lib/gamepad-control.js';

export default {
  data () {
    return {
      // Placed below the Output panel so advanced mode cannot cover it.
      placement: { top: '524px', left: '10px' },
    };
  },

  computed: {
    connected () {
      return gamepadState.connected;
    },

    name () {
      return gamepadState.name;
    },

    leftActive () {
      return Math.hypot(gamepadLive.left.x, gamepadLive.left.y) > 0.15;
    },

    rightActive () {
      return Math.hypot(gamepadLive.right.x, gamepadLive.right.y) > 0.15;
    },

    leftStyle () {
      const x = (gamepadLive.left.x * 11).toFixed(2);
      const y = (gamepadLive.left.y * 11).toFixed(2);

      return { transform: `translate(${x}px, ${y}px)` };
    },

    rightStyle () {
      const x = (gamepadLive.right.x * 8).toFixed(2);
      const y = (gamepadLive.right.y * 8).toFixed(2);

      return { transform: `translate(${x}px, ${y}px)` };
    },

    leftTargetLabel () {
      return this.targetLabel(gamepadState.leftTarget);
    },

    rightTargetLabel () {
      return this.targetLabel(gamepadState.rightTarget);
    },
  },

  watch: {
    connected (value) {
      if (value) {
        this.$nextTick(() => this.updatePlacement());
      }
    },
  },

  mounted () {
    this.limitsElement = document.querySelector('.limits-container');
    this.resizeObserver = null;

    if (this.limitsElement && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.updatePlacement());
      this.resizeObserver.observe(this.limitsElement);
    }

    this.onWindowResize = () => this.updatePlacement();
    window.addEventListener('resize', this.onWindowResize);
    this.$nextTick(() => this.updatePlacement());
  },

  beforeUnmount () {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    window.removeEventListener('resize', this.onWindowResize);
  },

  methods: {
    /** Keep the whole pad visible: below the panel, or beside it when space is short. */
    updatePlacement () {
      const container = this.limitsElement || document.querySelector('.limits-container');
      const main = document.querySelector('#main');

      if (!container || !main) {
        return;
      }

      const cRect = container.getBoundingClientRect();
      const mRect = main.getBoundingClientRect();
      const el = this.$el instanceof Element ? this.$el : null;
      const width = el ? el.offsetWidth : 302;
      const height = el ? el.offsetHeight : 264;
      const gap = 10;
      const top = Math.round(cRect.top - mRect.top);
      const below = Math.round(cRect.bottom - mRect.top + gap);
      const side = Math.round(cRect.right - mRect.left + gap);
      const freePlay = document.querySelector('.free-play');
      const freePlayLeft = freePlay ? freePlay.getBoundingClientRect().left : window.innerWidth;
      const fitsBelow = mRect.top + below + height <= window.innerHeight;
      const fitsSide = mRect.left + side + width <= freePlayLeft - gap;

      this.placement = (!fitsBelow && fitsSide)
        ? { top: `${top}px`, left: `${side}px` }
        : { top: `${below}px`, left: '10px' };
    },

    pressed (index) {
      return Boolean(gamepadLive.buttons[index]);
    },

    targetLabel (id) {
      const target = GAMEPAD_TARGETS.find((item) => item.id === id);

      return target ? this.$t(target.labelKey) : id;
    },
  },
};
</script>

<style scoped>
.gamepad-view {
  position: absolute;
  left: 10px;
  top: 524px;
  width: 302px;
  box-sizing: border-box;
  padding: 8px 10px 10px;
  background-color: rgba(24, 24, 24, 0.92);
  border: 1px solid #333;
  border-radius: 4px;
  pointer-events: none;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, "Microsoft YaHei", "PingFang SC", sans-serif;
}

.gamepad-view-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.gamepad-view-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #4caf50;
}

.gamepad-view-title {
  color: var(--ayva-text-color-off-white);
  font-size: 11px;
  font-weight: 700;
}

.gamepad-view-name {
  overflow: hidden;
  color: var(--ayva-text-color-light-gray);
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gamepad-svg {
  display: block;
  width: 100%;
  height: auto;
  margin: 2px 0 4px;
  overflow: visible;
}

.pad-body {
  fill: #1b1d25;
  stroke: #3a4058;
  stroke-width: 1.5;
}

.shoulder {
  fill: #262a37;
  stroke: #444c68;
  transition: fill 0.08s, stroke 0.08s;
}

.shoulder.pressed {
  fill: #4f62d8;
  stroke: #aab4ff;
}

.dpad-arm {
  fill: #2c3040;
  stroke: #444c68;
  stroke-width: 0.8;
  transition: fill 0.08s, stroke 0.08s;
}

.dpad-arm.pressed {
  fill: #8d9bff;
  stroke: #d4daff;
}

.stick-well {
  fill: #11131a;
  stroke: #4a5170;
  stroke-width: 2;
}

.stick-glow {
  fill: none;
  stroke: #8d9bff;
  stroke-width: 2;
  opacity: 0;
  transition: opacity 0.1s;
}

.stick.active .stick-glow {
  opacity: 1;
}

.stick-move {
  transition: transform 0.05s linear;
}

.stick-knob {
  fill: #3a4055;
  stroke: #7b86b5;
  stroke-width: 1.5;
  transition: fill 0.08s, stroke 0.08s;
}

.stick.active .stick-knob {
  fill: #4f62d8;
  stroke: #c3ccff;
}

.stick-cap {
  fill: #222636;
  transition: fill 0.08s;
}

.stick.active .stick-cap {
  fill: #dfe4ff;
}

.small-btn {
  fill: #2c3040;
  stroke: #4a5170;
  transition: fill 0.08s, stroke 0.08s;
}

.small-btn.pressed {
  fill: #8d9bff;
  stroke: #d4daff;
}

.face-btn circle {
  fill: #262a37;
  stroke: #555e80;
  stroke-width: 1.2;
  transition: fill 0.08s, stroke 0.08s;
}

.face-btn text {
  fill: #c9cfe6;
  font-family: inherit;
  font-size: 9px;
  font-weight: 700;
  user-select: none;
}

.face-btn.pressed circle {
  fill: #4f62d8;
  stroke: #c3cbff;
}

.face-btn.pressed text {
  fill: #ffffff;
}

.face-btn.play-btn.pressed circle {
  fill: #3fae62;
  stroke: #a7f3c1;
}

.face-btn.home-btn.pressed circle {
  fill: #4f62d8;
  stroke: #c3cbff;
}

.gamepad-view-mappings {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.gamepad-mapping {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  color: var(--ayva-text-color-light-gray);
}

.mapping-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 14px;
  border-radius: 3px;
  background-color: #3a4055;
  color: #dfe4ff;
  font-size: 9px;
  font-weight: 700;
}

.mapping-arrow {
  opacity: 0.7;
}

.mapping-target {
  overflow: hidden;
  color: var(--ayva-text-color-off-white);
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gamepad-view-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-top: 6px;
  padding-top: 5px;
  border-top: 1px solid #333;
  color: var(--ayva-text-color-light-gray);
  font-size: 10px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.play {
  background-color: #3fae62;
}

.legend-dot.home {
  background-color: #4f62d8;
}
</style>
