import { parseCommands } from './voice-commands.js';
import { eventMixin } from './util.js';

/** Errors that just mean "nothing heard"; the session restarts on its own. */
const IGNORED_ERRORS = ['no-speech', 'aborted'];

/**
 * Errors that end the session for good: retrying would fail the same way, so
 * the user starts listening again by hand.
 */
const FATAL_ERRORS = [
  'not-allowed',
  'service-not-allowed',
  'language-not-supported',
];

/**
 * Transient errors: the speech service dropped the connection or the
 * microphone was briefly busy. The session is kept open and restarted after
 * a growing delay instead of stopping.
 */
const RETRYABLE_ERRORS = ['network', 'audio-capture'];

/** Chrome ends a continuous session after a silence; restart it after this short gap. */
const RESTART_DELAY = 120;

/** First wait before reconnecting after a network error, doubled on every miss. */
const NETWORK_RETRY_DELAY = 400;

/** Longest wait between two reconnection attempts: keep the gap short so speech is not lost. */
const MAX_RETRY_DELAY = 2000;

/**
 * Thin wrapper around the Web Speech API.
 *
 * Emits:
 * - listening (boolean): a session started or ended.
 * - reconnecting (): the session ended while still needed, a new one is starting.
 * - interim (string): text being transcribed, shown as live feedback.
 * - result ({ command, count, transcript }): one final sentence, command is
 *   null when no phrase was recognized, count is how many times it was said.
 * - error (code): unsupported, not-allowed, network, ...
 */
class VoiceControl {
  #recognition = null;

  #language;

  #listening = false;

  #shouldListen = false;

  #restartTimer = null;

  #retryDelay = RESTART_DELAY;

  // Axis-prefixed commands ("stroke wider"): off unless the option is on.
  #extended = false;

  // Errors already reported, so a flapping connection only warns once.
  #reportedErrors = new Set();

  // Last error of the current session: '' for a normal silence end.
  #lastError = '';

  // How many times the session was restarted since the user pressed the button.
  #reconnects = 0;

  constructor ({ language = 'en-US' } = {}) {
    this.#language = language;
  }

  static get supported () {
    return Boolean(typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));
  }

  get listening () {
    return this.#listening;
  }

  get language () {
    return this.#language;
  }

  /** True while the user wants to listen, including during a reconnect. */
  get active () {
    return this.#shouldListen;
  }

  /** Session health since the last manual start, saved with the voice log. */
  get stats () {
    return { reconnects: this.#reconnects, lastError: this.#lastError };
  }

  setExtended (extended) {
    this.#extended = Boolean(extended);
  }

  setLanguage (language) {
    if (!language || language === this.#language) {
      return;
    }

    this.#language = language;

    if (this.#shouldListen) {
      this.#startRecognition();
    }
  }

  toggle () {
    if (this.#shouldListen) {
      this.stop();
    } else {
      this.start();
    }
  }

  start () {
    if (!VoiceControl.supported) {
      this.$emit('error', 'unsupported');
      return;
    }

    this.#shouldListen = true;
    this.#retryDelay = RESTART_DELAY;
    this.#reportedErrors.clear();
    this.#lastError = '';
    this.#reconnects = 0;
    this.#startRecognition();
  }

  stop () {
    this.#shouldListen = false;
    this.#listening = false;

    clearTimeout(this.#restartTimer);
    this.#restartTimer = null;

    const recognition = this.#recognition;
    this.#recognition = null;

    if (recognition) {
      recognition.onstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;

      try {
        recognition.abort();
      } catch (error) {
        // Already stopped: nothing to clean up.
      }
    }

    this.$emit('listening', false);
  }

  #startRecognition () {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const previous = this.#recognition;

    if (previous) {
      // Detach first: aborting may fire onend synchronously, and that old
      // session must not schedule a second restart next to the new one.
      this.#recognition = null;
      previous.onstart = null;
      previous.onresult = null;
      previous.onerror = null;
      previous.onend = null;

      try {
        previous.abort();
      } catch (error) {
        // Already stopped.
      }
    }

    const recognition = new Recognition();

    recognition.lang = this.#language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;

    // Every handler ignores events from a session that has been replaced.
    recognition.onstart = () => {
      if (this.#recognition !== recognition) {
        return;
      }

      this.#listening = true;
      this.$emit('listening', true);
    };

    recognition.onresult = (event) => {
      if (this.#recognition !== recognition) {
        return;
      }

      this.#handleResult(event);
    };

    recognition.onerror = (event) => {
      if (this.#recognition !== recognition) {
        return;
      }

      if (IGNORED_ERRORS.includes(event.error)) {
        // Normal end of a continuous session: nothing to report.
        this.#lastError = '';
        return;
      }

      this.#lastError = event.error;

      if (!this.#reportedErrors.has(event.error)) {
        this.#reportedErrors.add(event.error);
        this.$emit('error', event.error);
      }

      if (RETRYABLE_ERRORS.includes(event.error)) {
        // Transient: keep the session open and reconnect later, a bit slower
        // on every failed attempt. The microphone is not cut for this.
        this.#retryDelay = Math.min(Math.max(this.#retryDelay * 2, NETWORK_RETRY_DELAY), MAX_RETRY_DELAY);
        return;
      }

      if (FATAL_ERRORS.includes(event.error)) {
        this.#shouldListen = false;
        this.#listening = false;

        clearTimeout(this.#restartTimer);
        this.#restartTimer = null;

        this.$emit('listening', false);
      }
    };

    recognition.onend = () => {
      if (this.#recognition !== recognition) {
        return;
      }

      this.#listening = false;

      if (this.#shouldListen) {
        // Stay "listening" for the user: the session is only being reconnected.
        // A quiet end (silence timeout) restarts at once; an error waits longer.
        const error = this.#lastError;

        this.#lastError = '';
        this.#reconnects += 1;
        this.$emit('reconnecting', { error, count: this.#reconnects });
        this.#restartTimer = setTimeout(() => this.#startRecognition(), error ? this.#retryDelay : RESTART_DELAY);
      } else {
        this.$emit('listening', false);
      }
    };

    this.#recognition = recognition;

    try {
      recognition.start();
    } catch (error) {
      this.#recognition = null;
      this.$emit('error', error.name === 'InvalidStateError' ? 'busy' : 'start-failed');

      if (this.#shouldListen) {
        this.#restartTimer = setTimeout(() => this.#startRecognition(), this.#retryDelay);
      }
    }
  }

  #handleResult (event) {
    // Recognition works again: next reconnection can be immediate.
    this.#retryDelay = RESTART_DELAY;
    this.#lastError = '';

    let interim = '';

    for (let index = event.resultIndex; index < event.results.length; index++) {
      const result = event.results[index];

      if (result.isFinal) {
        // Try every alternative the recognizer offers before giving up. The
        // selected language comes first, the other four as a fallback.
        const alternatives = Array.from(result).map((alternative) => alternative.transcript);
        const { command, count } = alternatives.reduce(
          (found, transcript) => (found.command ? found : parseCommands(transcript, this.#language, { extended: this.#extended })),
          { command: null, count: 0 },
        );

        this.$emit('result', {
          command,
          count,
          confidence: typeof result[0]?.confidence === 'number' ? result[0].confidence : null,
          transcript: (alternatives[0] || '').trim(),
          alternatives: alternatives.map((alternative) => String(alternative || '').trim()).filter(Boolean),
        });
      } else {
        interim += result[0].transcript;
      }
    }

    if (interim.trim()) {
      this.$emit('interim', interim.trim());
    }
  }
}

Object.assign(VoiceControl.prototype, eventMixin);

export default VoiceControl;
