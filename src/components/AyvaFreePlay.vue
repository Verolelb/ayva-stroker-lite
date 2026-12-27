<template>
  <div class="free-play">
    <div class="free-play-container lil-gui root">
      <div class="title">
        <span>{{ $t('fp.parameters') }}</span>
        <span class="guide" @click.stop>
          <a href="https://ayvajs.github.io/ayvajs-docs/tutorial-ayva-stroker-lite.html" target="_blank">{{ $t('fp.help') }}</a>
        </span>
      </div>
      <div class="limits lil-gui children">
        <div class="limit">
          <div class="axis">
            {{ $t('fp.changeBpm') }}
          </div>
          <ayva-bpm-select
            v-model="bpmMode"
            storage-key="free-play-bpm-mode"
            @change="onUpdate('bpm-mode', $event)"
          />
        </div>

        <div class="limit">
          <div class="axis">
            {{ $t('fp.bpmRange') }}
          </div>
          <ayva-slider
            ref="bpmSlider"
            :options="bpmOptions"
            storage-key="free-play-bpm"
            @update="onUpdate('bpm', $event)"
          />
        </div>

        <div class="limit twist">
          <div class="axis">
            {{ $t('fp.bpmSmooth') }}
          </div>
          <div>
            <ayva-checkbox
              v-model="bpmSmooth"
              storage-key="free-play-bpm-smooth"
              @change="onBpmSmoothChange"
            />
          </div>
        </div>
        
        <!-- PAUSE INTERVAL (0 - 120s) -->
        <div class="limit">
          <div class="axis">
            {{ $t('fp.pauseInterval') }}
          </div>
          <ayva-slider
            ref="pauseIntervalSlider"
            :options="pauseIntervalOptions"
            storage-key="free-play-pause-interval"
            @update="onUpdate('pause-interval', $event)"
          />
        </div>

        <!-- PAUSE DURATION (0 - 20s) -->
        <div class="limit">
          <div class="axis">
            {{ $t('fp.pauseDuration') }}
          </div>
          <ayva-slider
            ref="pauseDurationSlider"
            :options="pauseDurationOptions"
            storage-key="free-play-pause-duration"
            @update="onUpdate('pause-duration', $event)"
          />
        </div>

        <div class="limit">
          <div class="axis" :disabled="disableAcceleration">
            {{ $t('fp.acceleration') }}
          </div>
          <ayva-slider
            ref="accelerationSlider"
            :options="accelerationOptions"
            :disabled="disableAcceleration"
            storage-key="free-play-acceleration"
            @update="onUpdate('acceleration', $event)"
          />
        </div>

        <div class="limit">
          <div class="axis">
            {{ $t('fp.patternDuration') }}
          </div>
          <ayva-slider
            ref="patternDurationSlider"
            :options="patternDurationOptions"
            storage-key="free-play-pattern-duration"
            @update="onUpdate('pattern-duration', $event)"
          />
        </div>

        <div class="limit">
          <div class="axis">
            {{ $t('fp.transitionDuration') }}
          </div>
          <ayva-slider
            ref="transitionDurationSlider"
            :options="transitionDurationOptions"
            storage-key="free-play-transition-duration"
            @update="onUpdate('transition-duration', $event)"
          />
        </div>

        <div class="limit twist">
          <div class="axis">
            {{ $t('fp.defaultTwist') }}
          </div>
          <div>
            <ayva-checkbox v-model="twist" storage-key="free-play-enable-twist" />
          </div>
        </div>

        <div class="limit">
          <div
            class="axis"
            :disabled="disableTwist"
          >
            {{ $t('fp.twistRange') }}
          </div>

          <ayva-slider
            ref="twistRangeSlider"
            :options="twistRangeOptions"
            :disabled="disableTwist"
            storage-key="free-play-twist-range"
            @update="onUpdate('twist-range', $event)"
          />
        </div>

        <div class="limit">
          <div
            class="axis"
            :disabled="disableTwist"
          >
            {{ $t('fp.twistPhase') }}
          </div>
          <ayva-slider
            :options="twistPhaseOptions"
            :disabled="disableTwist"
            storage-key="free-play-twist-phase"
            @update="onUpdate('twist-phase', $event)"
          />
        </div>

        <div class="limit">
          <div
            class="axis"
            :disabled="disableTwist"
          >
            {{ $t('fp.twistEccentricity') }}
          </div>
          <ayva-slider
            :options="twistEccOptions"
            :disabled="disableTwist"
            storage-key="free-play-twist-ecc"
            @update="onUpdate('twist-ecc', $event)"
          />
        </div>
      </div>
    </div>
    <div ref="strokesContainer" class="free-play-container lil-gui root">
      <div class="title">
        <span>{{ $t('fp.strokes') }}</span>
        <span v-show="currentStrokeName !== 'None'" class="current-stroke-container">
          <span class="label">{{ $t('fp.playing') }}</span>
          <span class="current-stroke">{{ strokeDisplay }}</span>
        </span>
        <span v-show="currentStrokeName === 'None'" class="settings-container" @click.stop>
          <n-dropdown
            placement="bottom-start"
            trigger="click"
            size="small"
            :options="settingsOptions"
            :disabled="mode !== 'Stopped'"
            @select="onSettings"
          >
            <settings-icon :disabled="mode !== 'Stopped' ? '' : null" class="settings icon" @click.stop />
          </n-dropdown></span>
      </div>
      <div class="limits lil-gui children" style="padding-top: 0;">
        <div class="twist-mode">
          <div class="limit twist">
            <div class="axis">{{ $t('fp.twistModeActive') }}</div>
            <div>
              <ayva-checkbox
                :model-value="twistMode === 'active'"
                @update:model-value="setTwistMode('active')"
              />
            </div>
          </div>
          <div class="limit twist">
            <div class="axis">{{ $t('fp.twistModeInactive') }}</div>
            <div>
              <ayva-checkbox
                :model-value="twistMode === 'inactive'"
                @update:model-value="setTwistMode('inactive')"
              />
            </div>
          </div>
          <div class="limit twist">
            <div class="axis">{{ $t('fp.twistModeRandom') }}</div>
            <div>
              <ayva-checkbox
                :model-value="twistMode === 'random'"
                @update:model-value="setTwistMode('random')"
              />
            </div>
          </div>
        </div>
        <div ref="tempestStrokeContainer" class="tempest-stroke-container">
          <div class="tempest-stroke">
            <div class="checkbox">
              <ayva-checkbox v-model="selectAllStrokes" />
            </div>
            <div>
              <div class="info">
                {{ $t('fp.selectHint') }}
              </div>
            </div>
            <div class="stroke-actions" />
          </div>
          <template v-for="row of strokeRows" :key="row.key">
            <div
              v-if="row.type === 'group'"
              class="tempest-stroke category"
              :class="{ 'extra-header': row.id === 'extra', nested: row.level > 0 }"
            >
              <div class="checkbox">
                <input
                  v-if="row.selectable"
                  type="checkbox"
                  :checked="row.selected"
                  :indeterminate.prop="row.partial"
                  :title="$t('common.selectAllGroup', { name: row.label.toLowerCase() })"
                  @change="toggleCategory(row.id, $event.target.checked)"
                >
              </div>
              <div>
                <div class="info category-label" @click="toggleGroup(row.id)">
                  <span>{{ row.label }}</span>
                  <span class="category-count">{{ row.countLabel }}</span>
                </div>
              </div>
              <div class="stroke-actions">
                <button
                  v-if="row.hasChildren"
                  type="button"
                  class="group-toggle"
                  :title="row.open ? $t('common.collapse') : $t('common.expand')"
                  :aria-expanded="row.open"
                  @click="toggleGroup(row.id)"
                >
                  {{ row.open ? '▾' : '▸' }}
                </button>
              </div>
            </div>
            <div v-else class="tempest-stroke stroke-row" :class="{ nested: row.level > 0 }">
              <div class="checkbox">
                <input
                  type="checkbox"
                  :checked="row.stroke.enabled"
                  @change="setStrokeEnabled(row.stroke, $event.target.checked)"
                >
              </div>
              <div>
                <button :title="row.stroke.name" @click="fireSelectStroke(row.stroke.name)">
                  {{ row.stroke.name }}
                </button>
              </div>
              <div class="stroke-actions">
                <n-popover
                  trigger="hover"
                  raw
                  :show-arrow="false"
                  :delay="250"
                  @update:show="previewStroke(row.stroke.name, $event)"
                >
                  <template #trigger>
                    <eye-icon class="preview icon" :disabled="row.stroke.type !== 'tempest-stroke' ? '' : undefined" />
                  </template>
                  <div :data-preview-stroke="row.stroke.name" />
                </n-popover>
                <n-dropdown
                  placement="bottom-start"
                  trigger="click"
                  size="small"
                  :options="customStrokeActions"
                  :disabled="mode !== 'Stopped'"
                  @select="onCustomStrokeAction(row.stroke, $event)"
                >
                  <settings-icon v-show="row.stroke.custom" class="settings icon" :disabled="mode !== 'Stopped' ? '' : null" />
                </n-dropdown>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <ayva-modal :show="showStrokeEditor" lil-gui>
      <tempest-stroke-editor ref="strokeEditor" :edit-stroke="editStroke" @close="showStrokeEditor = false" @save="refreshStrokes" />
    </ayva-modal>

    <ayva-modal :show="showScriptEditor" lil-gui>
      <ayva-script-editor ref="strokeEditor" :edit-script="editScript" @close="showScriptEditor = false" @save="refreshStrokes" />
    </ayva-modal>
  </div>
</template>

<script>
import { TempestStroke } from 'ayvajs';
import OSREmulator from 'osr-emu';
import { useNotification } from 'naive-ui';
import { h, nextTick } from 'vue';
import { createAyva } from '../lib/ayva-config.js';
import AyvaSlider from './widgets/AyvaSlider.vue';
import AyvaCheckbox from './widgets/AyvaCheckbox.vue';
import AyvaBpmSelect from './widgets/AyvaBpmSelect.vue';
import AyvaScriptEditor from './AyvaScriptEditor.vue';
import TempestStrokeEditor from './TempestStrokeEditor.vue';
import AyvaModal from './AyvaModal.vue';
import {
  makeCollapsible, formatter, clamp
} from '../lib/util.js';
import CustomBehaviorStorage from '../lib/custom-behavior-storage.js';
import Storage from '../lib/ayva-storage.js';
import { STROKE_CATEGORIES, strokeCategory } from '../lib/stroke-categories.js';
import { EXTRA_STROKE_FAMILIES, extraStrokeFamily, isExtraStroke } from '../lib/extra-moves.js';
import { registerGamepadTarget, unregisterGamepadTarget } from '../lib/gamepad-control.js';
import { isBpmSmooth, setBpmSmooth } from '../lib/bpm-smooth.js';

let previewAyva = null;
let previewEmulator = null;

const customBehaviorStorage = new CustomBehaviorStorage();

// Same storage as the checkbox widget, so existing selections are kept.
const strokeStorage = new Storage('checkbox-value');
const strokeStorageKey = (name) => `free-play-pattern-${name}`;
const TWIST_MODE_KEY = 'free-play-twist-mode';
const TWIST_MODES = ['random', 'active', 'inactive'];

function loadTwistMode () {
  const stored = strokeStorage.load(TWIST_MODE_KEY);

  return TWIST_MODES.includes(stored) ? stored : 'random';
}

// Ref name of each Parameters slider the gamepad can drive.
const GAMEPAD_SLIDER_REFS = {
  bpm: 'bpmSlider',
  'pause-interval': 'pauseIntervalSlider',
  'pause-duration': 'pauseDurationSlider',
  acceleration: 'accelerationSlider',
  'pattern-duration': 'patternDurationSlider',
  'transition-duration': 'transitionDurationSlider',
  'twist-range': 'twistRangeSlider',
};

function saveStrokeEnabled (stroke) {
  strokeStorage.save(strokeStorageKey(stroke.name), Boolean(stroke.enabled));
}

function categoryRow (id, label, members) {
  const enabled = members.filter((stroke) => stroke.enabled).length;
  const partial = enabled > 0 && enabled < members.length;

  return {
    id,
    label,
    total: members.length,
    enabled,
    selected: members.length > 0 && enabled === members.length,
    partial,
    // Never show a bare zero: the total covers the empty and full cases,
    // the "enabled/total" pair only appears while the choice is partial.
    countLabel: partial ? `${enabled}/${members.length}` : `${members.length}`,
  };
}

export default {

  components: {
    AyvaSlider,
    AyvaCheckbox,
    AyvaBpmSelect,
    AyvaScriptEditor,
    TempestStrokeEditor,
    AyvaModal,
  },

  inject: ['globalAyva', 'deviceType', 'createRubjoyEmulator'],

  props: {
    currentStrokeName: {
      type: String,
      default: null,
    },

    mode: {
      type: String,
      default: null,
    },
  },

  emits: ['update-parameters', 'update-strokes', 'select-stroke'],

  setup () {
    const notification = useNotification();
    return {
      notify: notification,
    };
  },

  data () {
    return {
      twist: false,

      bpmOptions: {
        range: { min: 0, max: 200 },
        start: [20, 60],
        step: 1,
        format: formatter(),
      },
      pauseIntervalOptions: {
        range: { min: 0, max: 160 },
        start: [0, 0], // Par défaut: 0 = pas de pause
        step: 1,
        format: formatter(0, 's'),
      },
      pauseDurationOptions: {
        range: { min: 0, max: 20 },
        start: [0, 0], // Par défaut: 0 = pas de pause
        step: 1,
        format: formatter(0, 's'),
      },
      accelerationOptions: {
        range: { min: 0, max: 200 },
        start: [0, 20],
        step: 1,
        format: formatter(),
      },
      patternDurationOptions: {
        range: { min: 0, max: 30 },
        start: [5, 10],
        padding: [0.5],
        step: 0.1,
        format: formatter(1, 's'),
      },
      transitionDurationOptions: {
        range: { min: 0, max: 30 },
        start: [2, 5],
        padding: [0.5],
        step: 0.1,
        format: formatter(1, 's'),
      },
      twistRangeOptions: {
        range: { min: 0, max: 1 },
        start: [0, 1],
        margin: 0.1,
      },
      twistPhaseOptions: {
        range: { min: -4, max: 4 },
        start: [0],
      },
      twistEccOptions: {
        range: { min: -1, max: 1 },
        start: [0],
      },

      strokes: [],

      customBehaviorLibrary: {},

      previewElement: null,
      previewParent: null,

      showScriptEditor: false,

      editScript: null,

      showStrokeEditor: false,

      editStroke: null,

      // Open/closed state of each fold-out group in the Strokes panel.
      expandedGroups: {},

      bpmMode: 'transition',
      bpmSmooth: isBpmSmooth(),
      twistMode: loadTwistMode(),

    };
  },

  computed: {
    settingsOptions () {
      return [{
        key: 'create-stroke',
        label: this.$t('fp.createStroke'),
      }, {
        key: 'create-script',
        label: this.$t('fp.createScript'),
      }, {
        key: 'import',
        label: this.$t('fp.import'),
      }, {
        key: 'export',
        label: this.$t('fp.export'),
      }];
    },

    customStrokeActions () {
      return [{
        key: 'edit',
        label: this.$t('fp.edit'),
      }, {
        key: 'export',
        label: this.$t('fp.export'),
      }, {
        key: 'delete',
        label: this.$t('fp.delete'),
      }];
    },

    strokeDisplay () {
      if (this.currentStrokeName === 'None') {
        return this.$t('app.none');
      }

      if (this.currentStrokeName === 'Transitioning...') {
        return this.$t('app.transitioning');
      }

      if (this.currentStrokeName === 'Custom') {
        return this.$t('app.custom');
      }

      return this.currentStrokeName;
    },

    disableTwist () {
      return !this.twist ? '' : null;
    },

    disableAcceleration () {
      return this.bpmMode !== 'continuous' ? '' : null;
    },

    extraStrokeCount () {
      return this.strokes.filter((stroke) => isExtraStroke(stroke.name)).length;
    },

    otherStrokes () {
      return this.strokes.filter((stroke) => !isExtraStroke(stroke.name) && !strokeCategory(stroke.name));
    },

    /** Flat list of the rows shown in the Strokes panel, following the fold-outs. */
    strokeRows () {
      const rows = [];
      const group = (id, label, members, level, { selectable = true, countLabel = null } = {}) => {
        const stats = categoryRow(id, label, members);
        const open = Boolean(this.expandedGroups[id]);

        rows.push({
          key: `group:${id}`,
          type: 'group',
          id,
          level,
          label,
          selectable,
          countLabel: countLabel ?? stats.countLabel,
          selected: stats.selected,
          partial: stats.partial,
          open,
          hasChildren: members.length > 0,
        });

        if (open) {
          members.forEach((stroke) => rows.push({
            key: `stroke:${stroke.name}`,
            type: 'stroke',
            level: level + 1,
            stroke,
          }));
        }
      };

      STROKE_CATEGORIES.forEach(({ id }) => {
        const label = this.$t(`category.${id}`);

        group(id, label, this.strokes.filter((stroke) => strokeCategory(stroke.name) === id), 0);
      });

      if (this.otherStrokes.length) {
        group('other', this.$t('fp.customStrokes'), this.otherStrokes, 0, {
          selectable: false,
          countLabel: `${this.otherStrokes.length}`,
        });
      }

      const extraOpen = Boolean(this.expandedGroups.extra);
      const extraMembers = this.strokes.filter((stroke) => isExtraStroke(stroke.name));
      const extraLabel = this.$t('fp.extra');
      const extraStats = categoryRow('extra', extraLabel, extraMembers);

      rows.push({
        key: 'group:extra',
        type: 'group',
        id: 'extra',
        level: 0,
        label: extraLabel,
        selectable: true,
        countLabel: extraStats.countLabel,
        selected: extraStats.selected,
        partial: extraStats.partial,
        open: extraOpen,
        hasChildren: extraMembers.length > 0,
      });

      if (extraOpen) {
        EXTRA_STROKE_FAMILIES.forEach(({ id }) => {
          const label = this.$t(`family.${id}`);

          group(id, label, this.strokes.filter((stroke) => extraStrokeFamily(stroke.name) === id), 1);
        });
      }

      return rows;
    },

    selectAllStrokes: {
      get () {
        return this.strokes.reduce((enabled, stroke) => enabled && stroke.enabled, true);
      },

      set (value) {
        this.strokes.forEach((stroke) => {
          stroke.enabled = !!value;
          saveStrokeEnabled(stroke);
        });
      },
    },
  },

  watch: {
    twist: {
      immediate: true,
      handler (value) {
        this.fireUpdateParameter('twist', value);
      },
    },

    twistMode: {
      immediate: true,
      handler (value) {
        this.fireUpdateParameter('twist-mode', value);
      },
    },

    strokes: {
      immediate: true,
      handler () {
        this.fireUpdateStrokes();
      },
    },

    selectAllStrokes () {
      this.fireUpdateStrokes();
    },

    deviceType () {
      this.resetEmulator();
    },
  },

  mounted () {
    this.$el.querySelectorAll('.free-play-container').forEach((element) => {
      makeCollapsible(element);
    });

    this.previewElement = document.createElement('div');
    this.previewElement.classList.add('preview-popup');

    this.resetEmulator();

    window.addEventListener('resize', this.onResize);

    this.refreshStrokes();

    this.onResize();

    // FORCE L'ENVOI DES VALEURS PAR DEFAUT AU CONTROLEUR
    setTimeout(() => {
        this.fireUpdateParameter('pause-interval', [0, 0]); 
        this.fireUpdateParameter('pause-duration', [0, 0]); 
        
        if (this.$refs.pauseIntervalSlider) this.fireUpdateParameter('pause-interval', this.$refs.pauseIntervalSlider.get());
        if (this.$refs.pauseDurationSlider) this.fireUpdateParameter('pause-duration', this.$refs.pauseDurationSlider.get());
    }, 1000);

    this.fireUpdateParameter('bpm-mode', this.bpmMode);

    Object.entries(GAMEPAD_SLIDER_REFS).forEach(([target, ref]) => {
      if (this.$refs[ref]) {
        registerGamepadTarget(target, this.$refs[ref]);
      }
    });
  },

  unmounted () {
    window.removeEventListener('resize', this.onResize);

    Object.keys(GAMEPAD_SLIDER_REFS).forEach((target) => unregisterGamepadTarget(target));
  },

  methods: {
    refreshStrokes () {
      const enabledMap = this.strokes.reduce((map, next) => {
        map[next.name] = next.enabled;
        return map;
      }, {});

      try {
        this.customBehaviorLibrary = customBehaviorStorage.load();
      } catch (error) {
        // A broken custom stroke must not hide the built-in strokes: without
        // them the Free Play button would stay disabled.
        this.customBehaviorLibrary = {};
      }

      const makeLibraryList = (library, custom = false) => Object.keys(library).sort().map((name) => ({
        name,
        custom,
        type: library[name].type || 'tempest-stroke',
        enabled: enabledMap[name] ?? strokeStorage.load(strokeStorageKey(name)) ?? true,
      }));

      const tempestLibrary = TempestStroke.library;

      const filteredTempestLibrary = Object.keys(tempestLibrary).filter(
        (key) => !this.customBehaviorLibrary[key]
      ).reduce((filteredLibrary, key) => {
        filteredLibrary[key] = tempestLibrary[key];
        return filteredLibrary;
      }, {});

      this.strokes = [
        ...makeLibraryList(this.customBehaviorLibrary, true),
        ...makeLibraryList(filteredTempestLibrary)];

      this.onResize();
    },

    onResize () {
      nextTick(() => {
        if (!this.$refs.strokesContainer.classList.contains('closed')) {
          const title = this.$refs.strokesContainer.querySelector('.title');
          const children = this.$refs.strokesContainer.querySelector('.children');
          const contentHeight = children.scrollHeight + (title ? title.offsetHeight : 0);
          // Show the whole list: the right column scrolls when the viewport
          // is short, instead of cutting the panel with its own scrollbar.
          this.$refs.strokesContainer.style.height = `${contentHeight}px`;
        }
      });
    },

    onUpdate (name, value) {
      this.fireUpdateParameter(name, value);
    },

    /** Smooth BPM changes option: shared by the main BPM, the auto blocks and the twist. */
    onBpmSmoothChange (enabled) {
      setBpmSmooth(enabled ?? this.bpmSmooth);
    },

    /** Exclusive twist choice of the Mouvements panel: active, inactive or random. */
    setTwistMode (mode) {
      if (!TWIST_MODES.includes(mode)) {
        return;
      }

      this.twistMode = mode;
      strokeStorage.save(TWIST_MODE_KEY, mode);
    },

    /** Enables or disables every stroke of one category, leaving the others as is. */
    toggleCategory (id, enabled) {
      this.strokes.forEach((stroke) => {
        const inGroup = strokeCategory(stroke.name) === id
          || extraStrokeFamily(stroke.name) === id
          || (id === 'extra' && isExtraStroke(stroke.name));

        if (inGroup) {
          stroke.enabled = !!enabled;
          saveStrokeEnabled(stroke);
        }
      });

      this.fireUpdateStrokes();
    },

    setStrokeEnabled (stroke, enabled) {
      stroke.enabled = !!enabled;
      saveStrokeEnabled(stroke);
      this.fireUpdateStrokes();
    },

    toggleGroup (id) {
      this.expandedGroups = {
        ...this.expandedGroups,
        [id]: !this.expandedGroups[id],
      };

      this.onResize();
    },

    /**
     * Shift the whole BPM range up or down without changing its width. Used by
     * the voice commands "faster" and "slower".
     */
    adjustBpmWindow (delta) {
      const slider = this.$refs.bpmSlider;

      if (!slider) {
        return null;
      }

      const { min, max } = this.bpmOptions.range;
      const padding = (this.bpmOptions.padding || [0])[0];
      const [currentMin, currentMax] = slider.get().map((value) => Number(value));

      const shift = clamp(delta, min + padding - currentMin, max - padding - currentMax);
      const next = [currentMin + shift, currentMax + shift];

      // AyvaSlider exposes set(): the update event it fires saves the range and
      // pushes it to the parameters, exactly like dragging the handles.
      slider.set(next[0], next[1]);

      return next;
    },

    onSettings (key) {
      if (key === 'create-stroke') {
        this.openStrokeEditor();
      } else if (key === 'create-script') {
        this.openScriptEditor();
      } else if (key === 'import') {
        const onConflicts = (conflicts) => {
          this.notify.warning({
            content: this.$t('fp.renamed'),
            meta: () => h('div', conflicts.map((c) => h('div', c))),
          });
        };

        customBehaviorStorage.import(onConflicts).then(() => {
          this.refreshStrokes();
        }).catch((error) => {
          console.error(error?.stack); // eslint-disable-line no-console
          this.notify.error({
            content: this.$t('fp.importError'),
            meta: error.message,
          });
        });
      } else if (key === 'export') {
        customBehaviorStorage.export();
      }
    },

    onCustomStrokeAction (stroke, action) {
      if (action === 'delete') {
        customBehaviorStorage.delete(stroke.name);
        this.refreshStrokes();
      } else if (action === 'edit' && stroke.type === 'tempest-stroke') {
        this.openStrokeEditor(stroke.name);
      } else if (action === 'edit' && stroke.type === 'ayvascript') {
        this.openScriptEditor(stroke.name);
      } else if (action === 'export') {
        customBehaviorStorage.exportOne(stroke.name);
      }
    },

    openScriptEditor (editScript = null) {
      this.editScript = editScript;
      this.showScriptEditor = true;
      this.animateEditorResize(1000);
    },

    openStrokeEditor (editStroke = null) {
      this.editStroke = editStroke;
      this.showStrokeEditor = true;
      this.animateEditorResize(1000);
    },

    animateEditorResize (delay, lastTime) {
      window.dispatchEvent(new Event('resize'));

      if (!lastTime) {
        requestAnimationFrame(this.animateEditorResize.bind(this, delay, performance.now()));
      } else {
        const elapsed = performance.now() - lastTime;
        const remaining = delay - elapsed;

        if (remaining > 0) {
          requestAnimationFrame(this.animateEditorResize.bind(this, remaining, performance.now()));
        }
      }
    },

    fireUpdateStrokes () {
      const selectedStrokes = this.strokes.filter((s) => s.enabled).map((s) => s.name);
      this.$emit('update-strokes', selectedStrokes);
    },

    fireUpdateParameter (name, value) {
      this.$emit('update-parameters', {
        name,
        value,
      });
    },

    fireSelectStroke (stroke) {
      this.$emit('select-stroke', stroke);
    },

    previewStroke (stroke, show) {
      this.destroyPreview();

      if (show) {
        setTimeout(() => {
          const tempestStroke = TempestStroke.library[stroke];

          const behavior = tempestStroke ? {
            name: stroke,
            type: 'tempest-stroke',
            data: tempestStroke,
          } : this.customBehaviorLibrary[stroke];

          if (behavior.type !== 'tempest-stroke') {
            return;
          }

          this.previewParent = document.querySelector(`[data-preview-stroke="${stroke}"]`);
          this.previewParent.appendChild(this.previewElement);
          const container = this.previewParent.closest('.v-binder-follower-content');
          container.classList.add('preview-popup-container');

          previewAyva = this.createPreviewAyva();
          previewAyva.addOutput(previewEmulator);

          const uniqueAxes = Object.keys(previewAyva.axes).reduce((map, axisName) => {
            const axis = previewAyva.axes[axisName];
            map[axis.name] = axis;
            return map;
          }, {});

          Object.entries(uniqueAxes).forEach(([name]) => {
            // Reset all preview axes.
            previewAyva.$[name].value = 0.5;
          });

          previewAyva.do(new TempestStroke(behavior.data));
        }, 100);
      }
    },

    createPreviewAyva () {
      const ayva = createAyva();

      // Copy all axis limits from global Ayva instance.
      Object.keys(ayva.axes).forEach((name) => {
        ayva.updateLimits(name, this.globalAyva.$[name].min, this.globalAyva.$[name].max);
      });

      return ayva;
    },

    destroyPreview () {
      if (previewAyva) {
        previewAyva.stop();
        previewAyva = null;
      }

      if (this.previewParent) {
        this.previewParent.removeChild(this.previewElement);
        this.previewParent = null;
      }
    },

    resetEmulator () {
      if (previewEmulator) {
        previewEmulator.destroy();
      }

      if (this.deviceType === 'RUBJOY') {
        previewEmulator = this.createRubjoyEmulator(this.previewElement);
      } else {
        previewEmulator = new OSREmulator(this.previewElement, { model: this.deviceType });
      }
    },
  },
};
</script>

<style scoped>
/* (Le CSS reste identique) */
.axis { display: flex; align-items: center; }
.preview.icon { color: var(--ayva-text-color-off-white); margin-top: 0; height: 20px; cursor: default; }
.preview.icon[disabled] { cursor: not-allowed; }
.stroke-actions { padding-left: 10px; }
.settings.icon { width: 18px; outline: none; position: relative; top: 2px; margin-right: 3px; }
.settings.icon[disabled] { opacity: 0.25; }
.stroke-actions .settings.icon { top: -1px; margin-left: 5px; }
.info { content: "Empty"; padding: 0 var(--padding); margin: 2px 0; display: block; font-style: italic; line-height: var(--widget-height); opacity: 0.75; align-items: center; justify-content: center; display: flex; gap: 10px; }
.free-play-container .title { display: flex; align-items: flex-start; }
.free-play-container .title > *:not(.settings-container) { position: relative; top: 2px; }
.current-stroke-container, .settings-container { padding-left: 25px; margin-left: auto; }
.current-stroke-container { display: flex; }
.tempest-stroke button:focus { border: none; }
.tempest-stroke button { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; padding: 0 10px; }
.guide { margin-left: auto; padding-left: 25px; }
.guide a { color: var(--ayva-blue); }
.twist-mode { padding-bottom: 6px; }
.twist-mode .limit { padding: 5px 21px 5px 4px; align-items: center; }
</style>