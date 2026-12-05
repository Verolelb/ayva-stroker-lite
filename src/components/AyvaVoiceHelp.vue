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
        The command moves the two handles of the matching limit slider right away, while
        stopped as well as during playback.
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
        <li>Recognition is provided by the browser (Chrome or Edge). If no microphone is available, the voice button stays disabled.</li>
      </ul>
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

export default {
  emits: ['close'],

  data () {
    return {
      languages: LANGUAGES,
      groups: GROUPS.map((group) => ({
        ...group,
        commands: COMMANDS.filter((command) => command.group === group.id),
      })),
    };
  },

  methods: {
    phrases (command, language) {
      return helpPhrases(command, language, 2);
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
</style>
