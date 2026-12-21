import { parseCommands } from './voice-commands.js';
import { eventMixin } from './util.js';

/** Errors that just mean "nothing heard"; the session restarts on its own. */
const IGNORED_ERRORS = ['no-speech', 'aborted'];

/** Errors that end the session for good: retrying would fail the same way. */
const FATAL_ERRORS = ['language-not-supported'];

/**
 * Microphone permission errors: usually the device is busy or the system
 * privacy switch just changed. A few retries recover it; past that, the
 * permission is really refused and listening stops.
 */
const PERMISSION_ERRORS = ['not-allowed', 'service-not-allowed'];

/** How many times a refused microphone is tried again before giving up. */
const MAX_PERMISSION_RETRIES = 3;

/**
 * Transient errors: the speech service dropped the connection or the
 * microphone was briefly busy. The session is kept open and restarted after
 * a growing delay instead of stopping.
 */
const RETRYABLE_ERRORS = ['network', 'audio-capture'];

/** Chrome ends a continuous session after a silence; restart it after this short gap. */
const RESTART_DELAY = 60;

/** First wait before reconnecting after a network error, doubled on every miss. */
const NETWORK_RETRY_DELAY = 300;

/** Longest wait between two reconnection attempts: keep the gap short so speech is not lost. */
const MAX_RETRY_DELAY = 1200;

/** A started session must confirm itself (onstart) within this time. */
const START_TIMEOUT_MS = 3000;

/**
 * After an error the browser must end the session. Some builds report the
 * error but never fire onend: force a restart after this delay.
 */
const END_TIMEOUT_MS = 1200;

/**
 * Thin wrapper around the Web Speech API.
 *
 * Listening is meant to stay on: the browser closes a continuous session on
 * silence or on a network hiccup, so this class restarts it at once, keeps
 * the last interim words so a command is not lost when the session closes,
 * and watches both ends of a session (no start, no end) to recover alone.
 *
 * Emits:
 * - listening (boolean): a session started or ended.
 * - reconnecting ({ error, count }): the session ended while still needed, a
 *   new one is starting. error is '' for a quiet silence end.
 * - interim (string): text being transcribed, shown as live feedback.
 * - result ({ command, count, transcript, alternatives, confidence, flushed }):
 *   one final sentence, command is null when no phrase was recognized, count
 *   is how many times it was said. flushed is true when the sentence came
 *   from interim text saved before the session closed.
 * - error (code): unsupported, not-allowed, network, ...
 */
class VoiceControl {
  #recognition = null;

  #language;

  #listening = false;

  #shouldListen = false;

  #restartTimer = null;

  // Watchdog: session started but onstart never came.
  #startTimer = null;

  // Watchdog: error received but onend never came.
  #endTimer = null;

  #retryDelay = RESTART_DELAY;

  // Axis-prefixed commands ("stroke wider"): off unless the option is on.
  #extended = false;

  // Errors already reported, so a flapping connection only warns once.
  #reportedErrors = new Set();

  // Last error of the current session: '' for a normal silence end.
  #lastError = '';

  // How many times the session was restarted since the user pressed the button.
  #reconnects = 0;

  // Last words shown as interim and not finalized yet.
  #interimText = '';

  // Consecutive microphone permission refusals.
  #permissionRetries = 0;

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
    this.#interimText = '';
    this.#permissionRetries = 0;
    this.#startRecognition();
  }

  stop () {
    this.#shouldListen = false;
    this.#listening = false;
    this.#interimText = '';

    clearTimeout(this.#restartTimer);
    this.#restartTimer = null;
    this.#clearWatchdogs();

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

  #clearWatchdogs () {
    clearTimeout(this.#startTimer);
    this.#startTimer = null;
    clearTimeout(this.#endTimer);
    this.#endTimer = null;
  }

  /** Drop the current session without letting its late events interfere. */
  #dropRecognition () {
    const previous = this.#recognition;

    this.#recognition = null;

    if (!previous) {
      return;
    }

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

  /** Restart the session after a short wait and tell the UI why. */
  #scheduleRestart (error, delay) {
    if (!this.#shouldListen) {
      return;
    }

    clearTimeout(this.#restartTimer);
    this.#lastError = '';
    this.#reconnects += 1;
    this.$emit('reconnecting', { error: error || '', count: this.#reconnects });
    this.#restartTimer = setTimeout(() => {
      this.#restartTimer = null;

      if (this.#shouldListen) {
        this.#startRecognition();
      }
    }, delay);
  }

  /** The session is stuck (no start or no end): drop it and start over. */
  #recover (recognition, code) {
    if (this.#recognition !== recognition || !this.#shouldListen) {
      return;
    }

    this.#clearWatchdogs();
    this.#dropRecognition();
    this.#retryDelay = Math.min(Math.max(this.#retryDelay * 2, NETWORK_RETRY_DELAY), MAX_RETRY_DELAY);
    this.#scheduleRestart(code, this.#retryDelay);
  }

  /** Some builds fire an error but never end the session: force an end. */
  #guardEnd (recognition) {
    clearTimeout(this.#endTimer);
    this.#endTimer = setTimeout(() => {
      this.#endTimer = null;
      this.#recover(recognition, 'stalled');
    }, END_TIMEOUT_MS);
  }

  /** Send one recognized sentence to the app. */
  #emitFinalResult (alternatives, confidence, flushed) {
    // Try every alternative the recognizer offers before giving up. The
    // selected language comes first, the other four as a fallback.
    const { command, count } = alternatives.reduce(
      (found, transcript) => (found.command ? found : parseCommands(transcript, this.#language, { extended: this.#extended })),
      { command: null, count: 0 },
    );

    const payload = {
      command,
      count,
      confidence,
      transcript: (alternatives[0] || '').trim(),
      alternatives: alternatives.map((alternative) => String(alternative || '').trim()).filter(Boolean),
    };

    if (flushed) {
      payload.flushed = true;
    }

    this.$emit('result', payload);
  }

  /** Use the interim words of a session that closed before finalizing them. */
  #flushInterim () {
    const text = this.#interimText.trim();

    this.#interimText = '';

    if (text) {
      this.#emitFinalResult([text], null, true);
    }
  }

  #startRecognition () {
    // Words heard by the previous session and shown as interim are still used.
    this.#flushInterim();
    this.#clearWatchdogs();
    clearTimeout(this.#restartTimer);
    this.#restartTimer = null;
    this.#dropRecognition();

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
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

      clearTimeout(this.#startTimer);
      this.#startTimer = null;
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

      clearTimeout(this.#startTimer);
      this.#startTimer = null;

      const code = event.error;

      if (IGNORED_ERRORS.includes(code)) {
        // Normal end of a continuous session: nothing to report.
        this.#lastError = '';
        this.#guardEnd(recognition);
        return;
      }

      this.#lastError = code;

      if (!this.#reportedErrors.has(code)) {
        this.#reportedErrors.add(code);
        this.$emit('error', code);
      }

      if (RETRYABLE_ERRORS.includes(code)) {
        // Transient: keep the session open and reconnect later, a bit slower
        // on every failed attempt. The microphone is not cut for this.
        this.#retryDelay = Math.min(Math.max(this.#retryDelay * 2, NETWORK_RETRY_DELAY), MAX_RETRY_DELAY);
        this.#guardEnd(recognition);
        return;
      }

      if (PERMISSION_ERRORS.includes(code)) {
        this.#permissionRetries += 1;

        if (this.#permissionRetries <= MAX_PERMISSION_RETRIES) {
          // Maybe the device was busy: try again shortly before giving up.
          this.#retryDelay = Math.min(Math.max(this.#retryDelay * 2, NETWORK_RETRY_DELAY), MAX_RETRY_DELAY);
          this.#guardEnd(recognition);
          return;
        }
      }

      if (FATAL_ERRORS.includes(code) || PERMISSION_ERRORS.includes(code)) {
        this.#shouldListen = false;
        this.#listening = false;

        clearTimeout(this.#restartTimer);
        this.#restartTimer = null;
        this.#clearWatchdogs();

        this.$emit('listening', false);
      }
    };

    recognition.onend = () => {
      if (this.#recognition !== recognition) {
        return;
      }

      this.#clearWatchdogs();
      this.#listening = false;

      // Words heard only as interim are used before the session closes.
      this.#flushInterim();

      if (this.#shouldListen) {
        // Stay "listening" for the user: the session is only being reconnected.
        // A quiet end (silence timeout) restarts at once; an error waits longer.
        const error = this.#lastError;

        this.#lastError = '';
        this.#scheduleRestart(error, error ? this.#retryDelay : RESTART_DELAY);
      } else {
        this.$emit('listening', false);
      }
    };

    this.#recognition = recognition;

    try {
      recognition.start();
    } catch (error) {
      if (this.#recognition === recognition) {
        this.#recognition = null;
      }

      const code = error.name === 'InvalidStateError' ? 'busy' : 'start-failed';

      if (!this.#reportedErrors.has(code)) {
        this.#reportedErrors.add(code);
        this.$emit('error', code);
      }

      if (this.#shouldListen) {
        this.#retryDelay = Math.min(Math.max(this.#retryDelay * 2, NETWORK_RETRY_DELAY), MAX_RETRY_DELAY);
        this.#scheduleRestart(code, this.#retryDelay);
      }

      return;
    }

    if (this.#recognition === recognition && !this.#listening) {
      this.#startTimer = setTimeout(() => {
        this.#startTimer = null;
        this.#recover(recognition, 'no-start');
      }, START_TIMEOUT_MS);
    }
  }

  #handleResult (event) {
    // Recognition works again: next reconnection can be immediate.
    this.#retryDelay = RESTART_DELAY;
    this.#lastError = '';
    this.#permissionRetries = 0;
    clearTimeout(this.#endTimer);
    this.#endTimer = null;

    let interim = '';

    for (let index = event.resultIndex; index < event.results.length; index++) {
      const result = event.results[index];

      if (result.isFinal) {
        const alternatives = Array.from(result).map((alternative) => alternative.transcript);
        const confidence = typeof result[0]?.confidence === 'number' ? result[0].confidence : null;

        this.#interimText = '';
        this.#emitFinalResult(alternatives, confidence, false);
      } else {
        interim += result[0].transcript;
      }
    }

    this.#interimText = interim.trim();

    if (this.#interimText) {
      this.$emit('interim', this.#interimText);
    }
  }
}

Object.assign(VoiceControl.prototype, eventMixin);

export default VoiceControl;
