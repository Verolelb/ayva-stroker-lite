import {
  Ayva, GeneratorBehavior, TempestStroke, VariableDuration
} from 'ayvajs';
import _ from 'lodash';
import CustomBehaviorStorage from './custom-behavior-storage';
import ScriptRunner from './script-runner';

import { clamp, createConstantProperty, eventMixin } from './util.js';
import { createBpmSmoother, isBpmSmooth, resetBpmSmoother, stepBpmSmoother } from './bpm-smooth.js';

const STATE = {
  TRANSITION_MANUAL: 0,
  TRANSITION_FREE_PLAY: 1,
  STROKING: 2,
};

const scriptGlobals = {};

/**
 * Maps every "max-<axis>" parameter to the TempestStroke key(s) it limits. The
 * stroke axis keeps the historical "max-amplitude" name so existing saved
 * values (and scripts) keep working.
 */
const AMPLITUDE_AXES = [
  { keys: ['L0', 'stroke'], parameter: 'max-amplitude', fallbackToConfig: true },
  { keys: ['L1', 'surge'], parameter: 'max-surge' },
  { keys: ['L2', 'sway'], parameter: 'max-sway' },
  { keys: ['R0', 'twist'], parameter: 'max-twist' },
  { keys: ['R1', 'roll'], parameter: 'max-roll' },
  { keys: ['R2', 'pitch'], parameter: 'max-pitch' },
];

class Controller extends GeneratorBehavior {
  #customBehaviorStorage = new CustomBehaviorStorage();

  #currentBehavior = null;

  #manualBehavior = null;

  #freePlay = false;

  #duration = null;

  #bpm;

  #bpmSmoother = createBpmSmoother();
  #bpmShown = null;
  #bpmShownAt = 0;

  #lastStrokeConfig = null;
  
  // VARIABLES DE PAUSE "TIME MANIPULATION"
  #nextPauseTime = null;
  #pauseState = 'NONE'; // 'NONE', 'DECELERATING', 'PAUSED', 'ACCELERATING'
  #pauseStartTime = 0;
  #pauseDurationMs = 0;
  #prePauseBpm = 60;
  #currentStrokeNameStr = '';

  constructor () {
    super();

    createConstantProperty(this, 'bpmSliderState', {
      active: false,
      updated: false,
      value: null,
    });

    Object.keys(scriptGlobals).forEach((key) => {
      delete scriptGlobals[key];
    });
  }

  * generate (ayva) {
    switch (this.#computeState(ayva)) {
      case STATE.TRANSITION_MANUAL:
        yield* this.#createTransition(ayva, this.#manualBehavior);
        this.#resetManualMode();
        break;

      case STATE.TRANSITION_FREE_PLAY:
        yield* this.#createTransition(ayva, this.#pickFreePlayStroke());
        break;

      case STATE.STROKING:
        if (this.#currentBehavior instanceof TempestStroke) {
          yield* this.#currentBehavior;
        } else {
          yield this.#currentBehavior.next();
        }
        break;

      default:
        yield 0.1;
    }
  }

  startManualMode (stroke) {
    this.#manualBehavior = stroke;
  }

  startFreePlayMode () {
    this.#freePlay = true;
    this.#lastStrokeConfig = null;
    this.#bpmSmoother = createBpmSmoother();
    this.#bpmShown = null;
    
    // Initialisation du cycle de pauses
    this.#pauseState = 'NONE';
    this.$emit('pause-state', false);
    this.#scheduleNextPause(); 

    if (this.#isScript()) {
      this.#currentBehavior.complete = true;
    }
  }

  resetTimer () {
    if (this.#freePlay) {
      const pattern = this.parameters['pattern-duration'];
      const [min, max] = Array.isArray(pattern) && pattern.length >= 2 ? pattern : [5, 10];

      if (min === max) {
        this.#duration = new VariableDuration(min);
      } else {
        this.#duration = new VariableDuration(min, max);
      }
    }
  }

  /**
   * Current twist (R0) motion of the playing stroke. App.vue uses it to drive
   * the twist axis at its own BPM when the stroke actually twists.
   */
  getTwistState () {
    const behavior = this.#currentBehavior;

    if (!behavior || !behavior.axes || this.#pauseState !== 'NONE') {
      return null;
    }

    const axis = behavior.axes.R0 || behavior.axes.twist;

    if (!axis) {
      return null;
    }

    const current = axis.$current || {};
    const baseFrom = Number(axis.from);
    const baseTo = Number(axis.to);
    const from = Number(current.from ?? baseFrom);
    const to = Number(current.to ?? baseTo);

    if (!Number.isFinite(from) || !Number.isFinite(to)) {
      return null;
    }

    return {
      from,
      to,
      phase: Number(axis.phase) || 0,
      ecc: Number(axis.ecc) || 0,
      shift: Number(axis.shift) || 0,
      moving: Math.abs(baseTo - baseFrom) > 1e-4,
    };
  }

  #computeState (ayva) {
    if (this.#manualBehavior) {
      return STATE.TRANSITION_MANUAL;
    }

    if (this.#freePlay && this.#readyForNextStroke()) {
      return STATE.TRANSITION_FREE_PLAY;
    } else if (!this.#freePlay && this.#isScriptAndComplete()) {
      ayva.stop();
      return null;
    }

    if (this.#currentBehavior) {
      return STATE.STROKING;
    }

    return null;
  }

  #resetManualMode () {
    this.#manualBehavior = null;
    this.#duration = null;
    this.#freePlay = false;
    
    // Reset pause
    this.#nextPauseTime = null;
    this.#pauseState = 'NONE';
    this.$emit('pause-state', false);
  }

  // --------------------------------------------------------------------------
  // HORLOGE DES PAUSES 
  // --------------------------------------------------------------------------
  #scheduleNextPause() {
    const intervalParam = this.parameters['pause-interval'];
    if (!intervalParam) {
        this.#nextPauseTime = null;
        return;
    }
    
    const minI = parseFloat(Array.isArray(intervalParam) ? intervalParam[0] : intervalParam);
    const maxI = parseFloat(Array.isArray(intervalParam) && intervalParam[1] !== undefined ? intervalParam[1] : minI);
    
    if (isNaN(minI) || isNaN(maxI) || maxI === 0) {
        this.#nextPauseTime = null;
        return;
    }
    
    const intervalMs = Ayva.map(Math.random(), 0, 1, minI, maxI) * 1000;
    this.#nextPauseTime = performance.now() + intervalMs;
  }
  // --------------------------------------------------------------------------

  * #createTransition (ayva, name) {
    const customBehaviorLibrary = this.#customBehaviorStorage.load();

    if (customBehaviorLibrary[name]?.type === 'ayvascript') {
      this.#currentBehavior = this.#createScriptRunner(customBehaviorLibrary[name].data.script).bind(ayva);
      this.#currentBehavior.on('error', (error) => this.$emit('script-error', name, error));
      this.$emit('update-current-behavior', name);
      this.$emit('toggle-bpm-enabled', false);
      this.resetTimer();
    } else {
      yield* this.#transitionTempestStroke(ayva, name);
    }
  }

  * #transitionTempestStroke (ayva, strokeConfigName) {
    this.#bpm = this.#generateNextBpm();
    if (!isBpmSmooth()) {
      this.$emit('update-bpm', this.#bpm);
    }
    
    this.#currentStrokeNameStr = strokeConfigName; // Sauvegarde du nom pour l'UI

    const bpmProvider = this.#createBpmProvider();

    let nextStrokeConfig = this.#createStrokeConfig(strokeConfigName);

    if (this.#freePlay) {
      nextStrokeConfig = this.#applyAmplitudeLimit(nextStrokeConfig);
    }
    
    this.#lastStrokeConfig = _.cloneDeep(nextStrokeConfig);

    if (this.#currentBehavior instanceof TempestStroke || scriptGlobals.output instanceof TempestStroke) {
      const currentStroke = this.#currentBehavior instanceof TempestStroke ? this.#currentBehavior : scriptGlobals.output;
      
      const duration = this.#generateTransitionDuration();
      this.#currentBehavior = currentStroke
        .transition(nextStrokeConfig, bpmProvider, duration, this.#startTransition.bind(this), ($, bpm) => {
          this.#endTransition(strokeConfigName, bpm);
        });

      scriptGlobals.output = null;

      yield* this.#currentBehavior;
    } else {
      this.#currentBehavior = new TempestStroke(nextStrokeConfig, bpmProvider).bind(ayva);

      this.#startTransition(1, this.#currentBehavior.bpm);
      yield* this.#currentBehavior.start({ duration: 1, value: Ayva.RAMP_PARABOLIC });
      this.#endTransition(strokeConfigName, this.#currentBehavior.bpm);
    }
  }

  // --------------------------------------------------------------------------
  // LOGIQUE WANDERING / AMPLITUDE
  // --------------------------------------------------------------------------
  #applyAmplitudeLimit (strokeConfig) {
    const newConfig = _.cloneDeep(strokeConfig);

    AMPLITUDE_AXES.forEach((axis) => {
      this.#applyAxisAmplitudeLimit(newConfig, axis);
    });

    return newConfig;
  }

  /**
   * Limit a single axis' travel to maxAmp (a fraction of its full range) and
   * let its center wander randomly from the previous stroke. This is the
   * historical Max Amplitude behaviour, now shared by every axis.
   */
  #applyAxisAmplitudeLimit (config, { keys, parameter, fallbackToConfig }) {
    let param = this.parameters[parameter];
    if (param === undefined || param === null) param = 100;

    let rawValue = Array.isArray(param) ? param[0] : param;
    rawValue = Number(rawValue);

    if (isNaN(rawValue)) return;

    const maxAmp = rawValue / 100;
    if (maxAmp >= 1) return;

    const targetObject = this.#findAxisObject(config, keys, fallbackToConfig);

    if (!targetObject || targetObject.from === undefined || targetObject.to === undefined) {
      return;
    }

    const targetFrom = targetObject.from;
    const targetTo = targetObject.to;

    let lastCenter = 0.5;
    const lastObject = this.#findAxisObject(this.#lastStrokeConfig, keys, fallbackToConfig);

    if (lastObject && lastObject.from !== undefined) {
      lastCenter = (lastObject.from + lastObject.to) / 2;
    }

    const targetHeight = Math.abs(targetTo - targetFrom);

    const randomDirection = (Math.random() * 2) - 1;
    const drift = randomDirection * maxAmp;

    let newCenter = lastCenter + drift;

    const allowedHeight = Math.min(targetHeight, maxAmp);
    const radius = allowedHeight / 2;

    newCenter = clamp(newCenter, radius, 1 - radius);

    targetObject.from = newCenter - radius;
    targetObject.to = newCenter + radius;
  }

  /**
   * Find the config object for one axis (e.g. L0 / "stroke") inside a stroke
   * config, falling back to the config itself for bare single axis configs.
   */
  #findAxisObject (config, keys, fallbackToConfig = false) {
    if (!config) return null;

    const key = keys.find((name) => config[name]?.from !== undefined);

    if (key !== undefined) return config[key];

    return fallbackToConfig ? config : null;
  }

  #isScriptAndComplete () {
    return this.#isScript() && this.#currentBehavior.complete;
  }

  #isScript () {
    return this.#currentBehavior instanceof ScriptRunner;
  }

  #startTransition (duration, bpm) {
    this.$emit('transition-start', duration, bpm);
  }

  #endTransition (strokeConfig, bpm) {
    this.$emit('transition-end', strokeConfig, bpm);
    this.resetTimer();
  }

  /** True when a TempestStroke config has a real twist motion on R0. */
  #strokeHasTwist (config) {
    const twist = config && (config.twist || config.R0);

    if (!twist) {
      return false;
    }

    const from = Number(twist.from ?? 0.5);
    const to = Number(twist.to ?? 0.5);

    return Number.isFinite(from) && Number.isFinite(to) && Math.abs(to - from) > 1e-4;
  }

  /**
   * Twist state of a named stroke: true (twist motion), false (no twist), or
   * null when it cannot be classified (scripts).
   */
  #strokeTwistState (name) {
    const customBehaviorLibrary = this.#customBehaviorStorage.load();
    const custom = customBehaviorLibrary[name];

    if (custom && custom.type === 'ayvascript') {
      return null;
    }

    const config = custom?.data || TempestStroke.library[name];

    if (!config) {
      return null;
    }

    return this.#strokeHasTwist(config);
  }

  /** Pick the next Free Play stroke according to the twist mode of the Mouvements panel. */
  #pickFreePlayStroke () {
    const strokes = this.strokes || [];

    if (!strokes.length) {
      return undefined;
    }

    const mode = this.parameters['twist-mode'] || 'random';

    if (mode !== 'active' && mode !== 'inactive') {
      return _.sample(strokes);
    }

    const wantTwist = mode === 'active';
    const matching = strokes.filter((name) => this.#strokeTwistState(name) === wantTwist);

    // Never stop playback when no stroke of the wanted kind is enabled.
    return _.sample(matching.length ? matching : strokes);
  }

  #createStrokeConfig (stroke) {
    if (typeof stroke === 'string') {
      const customBehaviorLibrary = this.#customBehaviorStorage.load();
      const config = customBehaviorLibrary[stroke]?.data || TempestStroke.library[stroke];
      const clonedConfig = _.cloneDeep(config);

      if (!clonedConfig) {
        return stroke;
      }

      const twistMode = this.parameters['twist-mode'] || 'random';
      const existingTwist = clonedConfig.twist || clonedConfig.R0;
      const noTwist = !existingTwist || (existingTwist.from === 0.5 && existingTwist.to === 0.5);

      // "Twist always off": force the twist axis to rest, even when the
      // default twist option is checked or a twist preset was used as fallback.
      if (twistMode === 'inactive') {
        if (clonedConfig.R0) {
          clonedConfig.R0 = { from: 0.5, to: 0.5, phase: 0, ecc: 0 };
        }
        if (clonedConfig.twist) {
          clonedConfig.twist = { from: 0.5, to: 0.5, phase: 0, ecc: 0 };
        }

        return clonedConfig;
      }

      const addDefaultTwist = twistMode === 'active' || Boolean(this.parameters.twist);

      if (addDefaultTwist && noTwist) {
        const range = this.parameters['twist-range'];
        const [from, to] = Array.isArray(range) && range.length >= 2 ? range : [0, 1];
        const phase = Number(this.parameters['twist-phase']) || 0;
        const ecc = Number(this.parameters['twist-ecc']) || 0;
        const twistConfig = {
          from, to, phase, ecc,
        };

        if (existingTwist && clonedConfig.twist) {
          clonedConfig.twist = twistConfig;
        } else {
          clonedConfig.R0 = twistConfig;
        }
      }

      return clonedConfig;
    }

    return stroke;
  }

  #readyForNextStroke () {
    // On ne change pas de mouvement tant qu'on est pris dans le cycle de pause
    if (this.#pauseState !== 'NONE') return false;
    
    const ready = (!this.#duration || this.#duration.complete) && this.strokes.length && !this.bpmSliderState.active;
    return (ready && !this.#isScript()) || this.#isScriptAndComplete();
  }

  #generateTransitionDuration () {
    const duration = this.parameters['transition-duration'];
    const [from, to] = Array.isArray(duration) && duration.length >= 2 ? duration : [2, 5];
    return Ayva.map(Math.random(), 0, 1, from, to);
  }

  #generateNextBpm () {
    const bpm = this.parameters.bpm;
    const [from, to] = Array.isArray(bpm) && bpm.length >= 2 ? bpm : [20, 60];
    return Math.floor(Ayva.map(Math.random(), 0, 1, from, to));
  }

  #generateNextContinuousBpm (startBpm) {
    const bpm = this.parameters.bpm;
    const acceleration = this.parameters.acceleration;
    const [minBpm, maxBpm] = Array.isArray(bpm) && bpm.length >= 2 ? bpm : [20, 60];
    const [minAcc, maxAcc] = Array.isArray(acceleration) && acceleration.length >= 2 ? acceleration : [0, 20];
    const delta = Ayva.map(Math.random(), 0, 1, minAcc, maxAcc);
    return clamp(startBpm + (Math.random() < 0.5 ? delta : -delta), minBpm, maxBpm);
  }

  #createBpmProvider () {
    let firstCall = true;
    const bpmProvider = () => {
      
      // 1. CALCUL DU BPM NORMAL
      if (!this.#freePlay || this.bpmSliderState.active || this.bpmSliderState.updated) {
        this.#bpm = this.bpmSliderState.value;
        this.bpmSliderState.updated = false;
      }

      if (this.parameters['bpm-mode'] === 'continuous') {
        if (!this.bpmSliderState.active && bpmProvider.initialized) {
          const {
            startBpm, endBpm, startTime, endTime,
          } = bpmProvider;

          const time = performance.now();

          if (time >= endTime) {
            this.#bpm = endBpm;
            bpmProvider.startTime = performance.now();
            bpmProvider.endTime = bpmProvider.startTime + 1000;
            bpmProvider.startBpm = endBpm;
            bpmProvider.endBpm = this.#generateNextContinuousBpm(endBpm);
          } else {
            this.#bpm = Ayva.map(time, startTime, endTime, startBpm, endBpm);
          }

          this.$emit('update-bpm', this.#bpm);
        } else {
          bpmProvider.startTime = 0;
          bpmProvider.endTime = 0;
          bpmProvider.startBpm = this.#bpm;
          bpmProvider.endBpm = this.#bpm;
          bpmProvider.initialized = true;
        }
      }

      let targetBpm = this.#bpm;
      const smoothOn = isBpmSmooth();
      const nowMs = performance.now();
      const continuous = this.parameters['bpm-mode'] === 'continuous';

      // Smooth BPM changes (option on): ease from the current speed to the new
      // target with an S curve. On a stroke change the first call (transition
      // build) keeps the previous speed, so the ramp runs when the stroke plays.
      if (smoothOn && this.#pauseState === 'NONE') {
        if (!continuous && firstCall && this.#bpmSmoother.current !== null) {
          targetBpm = this.#bpmSmoother.current;
        } else {
          targetBpm = stepBpmSmoother(this.#bpmSmoother, targetBpm, nowMs);
        }

        if (!this.bpmSliderState.active && Number.isFinite(targetBpm)
          && (this.#bpmShown === null || Math.abs(targetBpm - this.#bpmShown) >= 0.1)
          && nowMs - this.#bpmShownAt >= 50) {
          this.#bpmShown = targetBpm;
          this.#bpmShownAt = nowMs;
          this.$emit('update-bpm', targetBpm);
        }
      } else if (smoothOn) {
        resetBpmSmoother(this.#bpmSmoother);
      } else {
        resetBpmSmoother(this.#bpmSmoother, this.#bpm);
        this.#bpmShown = this.#bpm;
      }

      firstCall = false;

      // ----------------------------------------------------------------------
      // 2. HIJACKING DU BPM POUR LA PAUSE (CONTRÔLE TOTAL DU TEMPS)
      // ----------------------------------------------------------------------
      if (this.#freePlay) {
          const now = performance.now();

          // A) DÉCLENCHEMENT DE LA DÉCÉLÉRATION
          if (this.#pauseState === 'NONE' && this.#nextPauseTime && now >= this.#nextPauseTime) {
              this.#pauseState = 'DECELERATING';
              this.#pauseStartTime = now;
              this.#prePauseBpm = targetBpm; // On sauvegarde la vraie vitesse du moment
              resetBpmSmoother(this.#bpmSmoother);
              this.$emit('pause-state', true);
              this.$emit('update-current-behavior', 'Pausing...');
          }

          // B) LA DÉCÉLÉRATION
          if (this.#pauseState === 'DECELERATING') {
              const elapsed = now - this.#pauseStartTime;
              if (elapsed < 1000) { 
                  // Pendant 1 seconde exactement, on freine
                  const progress = elapsed / 1000;
                  // Courbe exponentielle douce (Cosinus : tombe de 1 à 0)
                  const curve = Math.cos(progress * (Math.PI / 2)); 
                  
                  // On renvoie un BPM qui chute jusqu'à presque zéro
                  return Math.max(0.001, this.#prePauseBpm * curve); 
              } else {
                  // Fin du freinage, on passe en pause figée
                  this.#pauseState = 'PAUSED';
                  this.#pauseStartTime = now;
                  
                  // Tirage au sort de la durée de la pause
                  const dParam = this.parameters['pause-duration'];
                  const minD = parseFloat(Array.isArray(dParam) ? dParam[0] : dParam) || 0;
                  const maxD = parseFloat(Array.isArray(dParam) && dParam[1] !== undefined ? dParam[1] : minD) || 0;
                  
                  this.#pauseDurationMs = Ayva.map(Math.random(), 0, 1, minD, maxD) * 1000;
                  this.$emit('update-current-behavior', `Paused (${(this.#pauseDurationMs/1000).toFixed(1)}s)`);
                  
                  return 0.001; 
              }
          }

          // C) LA PAUSE FIGÉE
          if (this.#pauseState === 'PAUSED') {
              const elapsed = now - this.#pauseStartTime;
              if (elapsed < this.#pauseDurationMs) {
                  return 0.001; // Reste gelé
              } else {
                  // Fin de la pause, on prépare l'accélération
                  this.#pauseState = 'ACCELERATING';
                  this.#pauseStartTime = now;
                  
                  this.$emit('update-current-behavior', 'Resuming...');
                  
                  // On tire et on force la nouvelle vitesse cible du robot
                  const newBpm = this.#generateNextBpm();
                  this.bpmSliderState.value = newBpm;
                  this.bpmSliderState.updated = true;
                  this.$emit('update-bpm', newBpm);
                  this.#bpm = newBpm; // Met à jour targetBpm indirectement
                  
                  return 0.001; 
              }
          }

          // D) L'ACCÉLÉRATION
          if (this.#pauseState === 'ACCELERATING') {
              const elapsed = now - this.#pauseStartTime;
              if (elapsed < 1000) {
                  // Pendant 1 seconde, on accélère
                  const progress = elapsed / 1000;
                  // Courbe exponentielle douce (Sinus : monte de 0 à 1)
                  const curve = Math.sin(progress * (Math.PI / 2));
                  
                  // On renvoie un BPM qui monte vers la nouvelle cible
                  return Math.max(0.001, targetBpm * curve);
              } else {
                  // On a atteint la vitesse max, on remet tout à zéro
                  this.#pauseState = 'NONE';
                  this.$emit('pause-state', false);
                  this.#scheduleNextPause();
                  
                  // Restaure le nom du mouvement en cours
                  this.$emit('update-current-behavior', this.#currentStrokeNameStr);
                  return targetBpm;
              }
          }
      }

      return targetBpm;
    };

    return bpmProvider;
  }

  #createScriptRunner (script) {
    const parameters = Object.keys(this.parameters).reduce((result, key) => {
      Object.defineProperty(result, _.camelCase(key), {
        enumerable: true,
        get: () => this.parameters[key],
      });

      return result;
    }, {});

    if (this.#currentBehavior instanceof TempestStroke) {
      scriptGlobals.input = this.#currentBehavior;
    } else if (this.#currentBehavior instanceof ScriptRunner) {
      scriptGlobals.input = scriptGlobals.output;
    } else {
      scriptGlobals.input = null;
    }

    scriptGlobals.output = null;
    scriptGlobals.parameters = parameters;

    Object.defineProperty(scriptGlobals, 'mode', {
      configurable: true,
      enumerable: true,
      get: () => (this.#freePlay ? 'freePlay' : 'manual'),
    });

    return new ScriptRunner(script, {
      GLOBALS: scriptGlobals,
    });
  }
}

Object.assign(Controller.prototype, eventMixin);

export default Controller;