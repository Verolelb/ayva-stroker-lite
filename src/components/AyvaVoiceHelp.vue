<template>
  <div class="modal-body-voice">
    <div class="toolbar">
      <span class="toolbar-left">
        <span>{{ $t('vh.title') }}</span>
      </span>
      <span class="toolbar-right">
        <span>
          <close-icon class="close icon" @click="$emit('close')" />
        </span>
      </span>
    </div>

    <div class="voice-help-content">
      <p class="intro" v-html="$t('vh.intro')" />

      <table>
        <thead>
          <tr>
            <th class="action">
              {{ $t('vh.action') }}
            </th>
            <th v-for="language of languages" :key="language.code">
              {{ language.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-for="group of groups" :key="group.id">
            <tr class="group-row">
              <th :colspan="languages.length + 1">
                {{ groupTitle(group) }}
              </th>
            </tr>
            <tr v-for="command of group.commands" :key="command.id">
              <td class="action">
                {{ commandName(command) }}
              </td>
              <td v-for="language of languages" :key="language.code" :lang="language.code">
                {{ phrases(command, language.code) }}
              </td>
            </tr>
          </template>
        </tbody>
      </table>

      <ul class="notes">
        <li v-html="$t('vh.note1')" />
        <li v-html="$t('vh.note2')" />
        <li v-html="$t('vh.note3')" />
        <li v-html="$t('vh.note4')" />
      </ul>

      <div class="extended">
        <label class="extended-toggle">
          <input
            class="extended-input"
            type="checkbox"
            :checked="extended"
            @change="onExtendedChange"
          >
          <span class="steps-title">{{ $t('voice.extended') }}</span>
        </label>
        <p class="extended-hint" v-html="$t('vh.ext.hint')" />
        <table v-if="extended" class="extended-table">
          <thead>
            <tr>
              <th class="action">
                {{ $t('vh.action') }}
              </th>
              <th v-for="language of languages" :key="language.code">
                {{ language.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row of extendedRows" :key="row.key">
              <td class="action">
                {{ row.label }}
              </td>
              <td v-for="language of languages" :key="language.code" :lang="language.code">
                {{ row.examples[language.code] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="error" class="voice-error">
        {{ $t('vh.lastProblem', { error }) }}
      </p>

      <div class="steps">
        <div class="steps-header">
          <span class="steps-title">{{ $t('vh.stepSize') }}</span>
          <a class="steps-reset" :class="{ disabled: stepsAreDefault }" @click="resetSteps">{{ $t('vh.resetDefaults') }}</a>
        </div>

        <div class="steps-fields">
          <label v-for="field of stepFields" :key="field.key" class="step-field">
            <span class="step-name">{{ stepLabel(field) }}</span>
            <input
              class="step-input"
              type="number"
              :min="field.min"
              :max="field.max"
              :step="field.input"
              :value="steps[field.key]"
              @change="onStepChange(field, $event)"
            >
            <span class="step-hint">{{ stepHint(field) }}</span>
          </label>
        </div>

        <p class="steps-note">
          {{ $t('vh.stepsNote') }}
        </p>
      </div>

      <div class="voice-log">
        <div class="steps-header">
          <span class="steps-title">{{ $t('vh.logTitle') }}</span>
          <span class="log-count">{{ $t('vh.logCount', { count: log.length }) }}</span>
        </div>
        <p class="steps-note">
          {{ $t('vh.logHint') }}
        </p>
        <div class="log-actions">
          <button
            type="button"
            class="log-button"
            :disabled="!log.length"
            @click="copyLog"
          >
            {{ $t('vh.logCopy') }}
          </button>
          <button
            type="button"
            class="log-button"
            :disabled="!log.length"
            @click="downloadLog"
          >
            {{ $t('vh.logDownload') }}
          </button>
          <button
            type="button"
            class="log-button danger"
            :disabled="!log.length"
            @click="clearLog"
          >
            {{ $t('vh.logClear') }}
          </button>
          <span class="log-feedback">{{ logFeedback }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  COMMANDS,
  GROUPS,
  LANGUAGES,
  extendedExamples,
  helpPhrases,
} from '../lib/voice-commands.js';
import { commandLabel } from '../lib/i18n.js';
import {
  STEP_FIELDS,
  clampStep,
  defaultSteps,
  loadSteps,
  saveExtended,
  saveSteps,
} from '../lib/voice-settings.js';

/** Rows of the extended commands table: label key, then one example per language. */
const EXTENDED_ROWS = [
  'axes', 'up', 'down', 'wider', 'narrower',
  'autoOn', 'autoOff', 'autoFaster', 'autoSlower', 'autoLarger', 'autoSmaller',
];

export default {
  props: {
    error: {
      type: String,
      default: '',
    },

    extended: {
      type: Boolean,
      default: false,
    },

    log: {
      type: Array,
      default: () => [],
    },
  },

  emits: ['close', 'change', 'extended', 'clear-log'],

  data () {
    return {
      languages: LANGUAGES,
      groups: GROUPS.map((group) => ({
        ...group,
        commands: COMMANDS.filter((command) => command.group === group.id),
      })),
      stepFields: STEP_FIELDS,
      steps: loadSteps(),
      logFeedback: '',
    };
  },

  computed: {
    stepsAreDefault () {
      return STEP_FIELDS.every((field) => this.steps[field.key] === field.fallback);
    },

    extendedRows () {
      const examples = LANGUAGES.map((language) => ({
        code: language.code,
        values: extendedExamples(language.code),
      }));

      return EXTENDED_ROWS.map((key) => ({
        key,
        label: this.$t(`vh.ext.${key}`),
        examples: examples.reduce((map, language) => {
          map[language.code] = language.values[key];

          return map;
        }, {}),
      }));
    },
  },

  methods: {
    commandName (command) {
      return commandLabel(command);
    },

    groupTitle (group) {
      const key = `vh.group.${group.id}`;

      return this.$t(key) === key ? group.title : this.$t(key);
    },

    stepLabel (field) {
      const key = `step.${field.key}`;

      return this.$t(key) === key ? field.label : this.$t(key);
    },

    stepHint (field) {
      const key = `step.${field.key}.hint`;

      return this.$t(key) === key ? field.hint : this.$t(key);
    },

    phrases (command, language) {
      return helpPhrases(command, language, 2);
    },

    /** Keep what was typed (within bounds), then save it for the next command. */
    onStepChange (field, event) {
      const value = clampStep(field.key, event.target.value);

      this.steps = { ...this.steps, [field.key]: value };
      event.target.value = value;

      this.persistSteps();
    },

    resetSteps () {
      this.steps = defaultSteps();
      this.persistSteps();
    },

    persistSteps () {
      saveSteps(this.steps);
      this.$emit('change', { ...this.steps });
    },

    onExtendedChange (event) {
      this.$emit('extended', saveExtended(event.target.checked));
    },

    logReport () {
      return JSON.stringify(this.log, null, 2);
    },

    async copyLog () {
      const text = this.logReport();
      const done = this.$t('vh.logCopied', { count: this.log.length });
      const failed = this.$t('vh.logCopyFailed');

      try {
        await navigator.clipboard.writeText(text);
        this.logFeedback = done;
      } catch (error) {
        // Clipboard API may be refused in the app window: use a text area.
        const area = document.createElement('textarea');

        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();

        let copied = false;

        try {
          copied = document.execCommand('copy');
        } catch (copyError) {
          copied = false;
        }

        area.remove();
        this.logFeedback = copied ? done : failed;
      }
    },

    downloadLog () {
      const blob = new Blob([this.logReport()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `voice-log-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },

    clearLog () {
      this.logFeedback = '';
      this.$emit('clear-log');
    },
  },
};
</script>

<style src="../assets/ayva-modal.css" scoped></style>

<style scoped>
.modal-body-voice {
  width: 960px;
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  background: var(--ayva-background-medium);
  border-radius: 6px;
  overflow: hidden;
}

.voice-help-content {
  padding: 4px 20px 18px;
  overflow: auto;
  font-size: 13px;
  color: var(--ayva-text-color-off-white);
}

.intro {
  margin: 12px 0 4px;
  line-height: 1.45;
  color: var(--ayva-text-color-light-gray);
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0 12px;
}

th,
td {
  text-align: left;
  vertical-align: top;
  padding: 6px 8px;
  border-bottom: 1px solid rgb(44, 44, 44);
  font-weight: normal;
  line-height: 1.35;
}

thead th {
  color: var(--ayva-blue);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--widget-color);
}

tbody .group-row th {
  padding-top: 14px;
  color: var(--ayva-text-color-light-gray);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: none;
}

th.action {
  width: 132px;
}

td.action {
  color: var(--ayva-blue);
  white-space: nowrap;
}

.notes {
  margin: 0;
  padding-left: 18px;
  color: var(--ayva-text-color-light-gray);
  line-height: 1.5;
}

.notes li {
  margin-bottom: 4px;
}

.voice-error {
  margin: 10px 0 0;
  color: #e06a5a;
  font-size: 12px;
}

.extended {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgb(44, 44, 44);
}

.extended-toggle {
  display: flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}

.extended-input {
  margin: 0;
  accent-color: var(--ayva-blue);
  cursor: pointer;
}

.extended-hint {
  margin: 8px 0 0;
  line-height: 1.5;
  color: var(--ayva-text-color-light-gray);
}

.extended-table {
  margin-top: 10px;
}

.steps {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgb(44, 44, 44);
}

.steps-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8px;
}

.steps-title {
  color: var(--ayva-text-color-light-gray);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.steps-reset {
  color: var(--ayva-blue);
  font-size: 12px;
  cursor: pointer;
}

.steps-reset.disabled {
  color: var(--ayva-text-color-light-gray);
  cursor: default;
}

.steps-fields {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px 14px;
}

.step-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.step-name {
  color: var(--ayva-text-color-off-white);
  font-size: 12px;
}

.step-input {
  width: 100%;
  padding: 4px 6px;
  background: var(--ayva-background-dark);
  border: 1px solid transparent;
  border-radius: 3px;
  color: var(--ayva-text-color-off-white);
  font-size: 13px;
}

.step-input:focus {
  border-color: var(--ayva-blue);
  outline: none;
}

.step-hint {
  color: var(--ayva-text-color-light-gray);
  font-size: 11px;
}

.steps-note {
  margin: 8px 0 0;
  color: var(--ayva-text-color-light-gray);
  font-size: 11px;
  line-height: 1.45;
}

.voice-log {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgb(44, 44, 44);
}

.log-count {
  color: var(--ayva-text-color-light-gray);
  font-size: 11px;
}

.log-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.log-button {
  height: 24px;
  padding: 0 10px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 11px;
  color: var(--ayva-text-color-off-white);
  background-color: var(--widget-color);
  border: 1px solid var(--widget-color);
  border-radius: 4px;
  cursor: pointer;
}

.log-button:hover {
  opacity: var(--ayva-hover-opacity);
}

.log-button.danger {
  background-color: transparent;
  border-color: rgb(90, 90, 90);
  color: #e06a5a;
}

.log-feedback {
  color: var(--ayva-text-color-light-gray);
  font-size: 11px;
}
</style>
