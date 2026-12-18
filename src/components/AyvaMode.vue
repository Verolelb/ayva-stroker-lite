<template>
  <div class="mode-container lil-gui">
    <span>{{ $t('app.mode') }}</span>
    <span
      class="mode"
      :class="modeClass"
    >{{ modeLabel }}</span>
  </div>
</template>

<script>
export default {
  props: {
    mode: {
      type: String,
      default: '',
    },
  },

  computed: {
    modeLabel () {
      return this.mode ? this.$t(`mode.${this.mode}`) : '';
    },

    modeClass () {
      return `${this.mode.toLowerCase().replaceAll(/\s+/g, '-')}-mode`;
    },
  },
};
</script>
