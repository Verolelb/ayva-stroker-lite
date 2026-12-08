<template>
  <div class="modal-body-voice">
    <div class="toolbar">
      <span class="toolbar-left">
        <span>Voice Commands</span>
      </span>
      <span class="toolbar-right">
        <span>
          <close-icon class="close icon" @click="$emit('close')" />
        </span>
      </span>
    </div>

    <div class="voice-help-content">
      <p class="intro">
        Press the microphone button in the Output panel, then pick the language you speak.
        The slider commands move the two handles of the matching limit slider right away,
        while stopped as well as during playback. <b>Free play</b>, <b>Stop</b> and
        <b>Home device</b> do exactly what the buttons under the panels do.
      </p>

      <table>
        <thead>
          <tr>
            <th class="action">
              Action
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
                {{ group.title }}
              </th>
            </tr>
            <tr v-for="command of group.commands" :key="command.id">
              <td class="action">
                {{ command.label }}
              </td>
              <td v-for="language of languages" :key="language.code" :lang="language.code">
                {{ phrases(command, language.code) }}
              </td>
            </tr>
          </template>
        </tbody>
      </table>

      <ul class="notes">
        <li>Each command moves one step; repeat it to keep going.</li>
        <li>
          Accents, capitals and punctuation are ignored. You can improvise: filler words are
          allowed, and the key words of a phrase can be said in any order.
        </li>
        <li>
          Short words work on their own (<i>maison</i>, <i>haut</i>, <i>large</i>, <i>stop</i>…)
          and near misses are accepted: “moins larq” is understood as “moins large”. An
          English word such as <i>play</i>, <i>start</i> or <i>home</i> also works whichever
          language is selected.
        </li>
        <li>
          Recognition is provided by the browser (Chrome or Edge) and needs an internet
          connection. If no microphone is available, the voice button stays disabled, and
          any problem is reported here instead of in a pop-up.
        </li>
      </ul>

      <p v-if="error" class="voice-error">
        Last problem: {{ error }}
      </p>

      <div class="steps">
        <div class="steps-header">
          <span class="steps-title">Step size</span>
          <a class="steps-reset" :class="{ disabled: stepsAreDefault }" @click="resetSteps">Reset to defaults</a>
        </div>

        <div class="steps-fields">
          <label v-for="field of stepFields" :key="field.key" class="step-field">
            <span class="step-name">{{ field.label }}</span>
            <input
              class="step-input"
              type="number"
              :min="field.min"
              :max="field.max"
              :step="field.input"
              :value="steps[field.key]"
              @change="onStepChange(field, $event)"
            >
            <span class="step-hint">{{ field.hint }}</span>
          </label>
        </div>

        <p class="steps-note">
          Applies to the next command and is remembered in this browser. Stroke and twist
          values are a share of the 0–1 slider travel.
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import {
  COMMANDS,
  GROUPS,
  LANGUAGES,
  helpPhrases,
} from '../lib/voice-commands.js';
import {
  STEP_FIELDS,
  clampStep,
  defaultSteps,
  loadSteps,
  saveSteps,
} from '../lib/voice-settings.js';

export default {
  props: {
    error: {
      type: String,
      default: '',
    },
  },

  emits: ['close', 'change'],

  data () {
    return {
      languages: LANGUAGES,
      groups: GROUPS.map((group) => ({
        ...group,
        commands: COMMANDS.filter((command) => command.group === group.id),
      })),
      stepFields: STEP_FIELDS,
      steps: loadSteps(),
    };
  },

  computed: {
    stepsAreDefault () {
      return STEP_FIELDS.every((field) => this.steps[field.key] === field.fallback);
    },
  },

  methods: {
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
</style>
