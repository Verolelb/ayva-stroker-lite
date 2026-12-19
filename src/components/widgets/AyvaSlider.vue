<template>
  <div ref="slider" class="slider" :class="sliderClass" />
</template>

<script>
import Slider from 'nouislider';
import _ from 'lodash';
import Storage from '../../lib/ayva-storage.js';
import { mergeTooltips } from '../../lib/util.js';

const storage = new Storage('slider-value');

export default {
  expose: ['set', 'get', 'getWindowBounds', 'setWindow', 'setVisual', 'isDisabled'],

  props: {
    options: {
      type: Object,
      default: () => {},
    },

    /**
     * Only show tooltips when slider is active or hovered over.
     */
    activeTooltips: {
      type: Boolean,
      default: false,
    },

    storageKey: {
      type: String,
      default: null,
    },

    modelValue: {
      type: [Number, Array],
      default: null,
    },

    mergeTooltips: {
      type: Boolean,
      default: true,
    },
  },

  emits: ['update', 'update:modelValue', 'change', 'start', 'end'],

  data () {
    return {
      value: null,
      defaultOptions: {
        tooltips: true,
        connect: true,
        orientation: 'horizontal',
        // noUiSlider defaults to animate: true, which adds a 0.3s CSS
        // transition on every programmatic set. Gamepad updates every frame
        // would then lag and catch up with a visible speed surge.
        animate: false,
        // Drag the bar between two handles to move both handles together,
        // while keeping click-on-track and handle dragging as before.
        behaviour: 'drag-all tap',
      },
      slider: null,
      // Set while an animation moves the slider: no save and no update event.
      suppressEvents: false,
    };
  },

  computed: {
    mergedOptions () {
      return {
        ...this.defaultOptions,
        ...this.options,
      };
    },

    sliderClass () {
      return [this.mergedOptions.orientation, {
        'active-tooltips': this.activeTooltips,
      }];
    },
  },

  watch: {
    mergedOptions () {
      this.initSlider();
    },

    modelValue (newValue) {
      if (!_.isEqual(newValue, this.value)) {
        // noUiSlider's signature is set(value, fireSetEvent, exactInput): a
        // single value for one handle, an array for several. Spreading the
        // array would pass the second handle as `fireSetEvent`.
        this.slider.set(newValue);
      }
    },
  },

  beforeMount () {
    if (this.storageKey) {
      this.value = storage.load(this.storageKey);
    }
  },

  mounted () {
    this.initSlider();
  },

  methods: {
    cleanValue (value) {
      return Number(value.replaceAll(/[a-zA-Z]/g, ''));
    },

    onUpdate (values) {
      if (this.suppressEvents) {
        return;
      }

      if (values.length === 1) {
        this.value = this.cleanValue(values[0]);
      } else {
        this.value = values.map((v) => this.cleanValue(v));
      }

      if (this.storageKey) {
        this.save();
      }

      this.$emit('update', this.value);
      this.$emit('update:modelValue', this.value);
    },

    initSlider () {
      const initialValue = this.value;
      const element = this.$refs.slider;

      if (this.slider) {
        this.slider.destroy();
      }

      this.slider = Slider.create(element, this.mergedOptions);

      if (this.mergeTooltips) {
        mergeTooltips(element, 10, ' - ');
      }

      this.slider.on('update', this.onUpdate);
      this.slider.on('change', (...args) => {
        this.onUpdate(...args);
        this.$emit('change', ...args);
      });
      this.slider.on('start', (...args) => {
        this.$emit('start', ...args);
      });
      this.slider.on('end', (...args) => {
        this.$emit('end', ...args);
      });

      element.querySelectorAll('.noUi-handle').forEach((handle) => {
        handle.addEventListener('dblclick', () => {
          this.slider.reset();
        });
      });

      if (initialValue) {
        this.slider.set(initialValue);
      }
    },

    save () {
      storage.save(this.storageKey, this.value);
    },

    set (...values) {
      this.slider.set(values);
    },

    get () {
      const value = this.slider.get();

      if (value.length === 1) {
        return value[0];
      }

      return value;
    },

    /** True when the parent disabled this slider (attribute on the root). */
    isDisabled () {
      return this.$el instanceof Element && this.$el.hasAttribute('disabled');
    },

    /**
     * Limits of a two-handle range slider, for the gamepad controls.
     * Returns null for single-handle sliders.
     */
    getWindowBounds () {
      if (!this.slider) {
        return null;
      }

      // Unformatted values: get() rounds to the tooltip format (for example
      // 2 decimals), which would make the handles jump when the gamepad
      // takes over an existing position.
      const current = this.slider.get(true);

      if (!Array.isArray(current) || current.length !== 2) {
        return null;
      }

      const options = this.mergedOptions || {};
      const range = options.range || {};
      const toNumber = (value) => Number(Array.isArray(value) ? value[0] : value);
      const rangeMin = toNumber(range.min);
      const rangeMax = toNumber(range.max);
      let padding = 0;

      if (options.padding !== undefined) {
        const pad = Array.isArray(options.padding) ? Number(options.padding[0]) : Number(options.padding);

        if (Number.isFinite(pad) && pad > 0) {
          padding = pad;
        }
      }

      const margin = Number(options.margin) || 0;
      const step = Number(options.step) || 0;

      return {
        values: current.map(Number),
        min: rangeMin + padding,
        max: rangeMax - padding,
        minSpan: Math.max(margin, step, (rangeMax - rangeMin) / 100),
      };
    },

    setWindow (values) {
      if (!this.slider || !Array.isArray(values) || values.length !== 2) {
        return;
      }

      this.slider.set([Number(values[0]), Number(values[1])]);
    },

    /**
     * Move the handles for an animation that drives this slider. The value is
     * not saved and no update event is fired: the caller sends the value to
     * the device itself.
     */
    setVisual (...values) {
      if (!this.slider) {
        return;
      }

      const list = values.length === 1 && Array.isArray(values[0]) ? values[0] : values;

      this.value = list.length === 1 ? list[0] : list;
      this.suppressEvents = true;
      this.slider.set(list);
      this.suppressEvents = false;
    },
  },
};
</script>

<style src="../../assets/nouislider.css"></style>
<style src="../../assets/ayva-sliders.css"></style>
