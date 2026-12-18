<template>
  <div class="special-message">
    <h2>
      {{ $t('fundraiser.title') }}
      <span style="color: var(--ayva-blue);">Ayva </span><span style="color: indigo">Software</span>
    </h2>

    <div>
      {{ $t('fundraiser.hello') }}
    </div>

    <div>
      {{ $t('fundraiser.p1') }}
    </div>

    <div v-html="$t('fundraiser.p2')" />

    <div>{{ $t('fundraiser.p3') }}</div>

    <div v-html="$t('fundraiser.p4')" />

    <div v-html="$t('fundraiser.p5')" />

    <div>
      <a href="https://www.buymeacoffee.com/soritesparadox" target="_blank">{{ $t('fundraiser.donate') }}</a> 🍆
    </div>

    <div v-html="$t('fundraiser.p6')" />

    <div>
      {{ $t('fundraiser.p7') }}
    </div>

    <div>
      {{ $t('fundraiser.thanks') }}
    </div>

    <div>
      <i>Sorites Paradox</i>
    </div>

    <div style="font-size: 11px; font-style: italic">
      {{ $t('fundraiser.ps') }}
    </div>

    <div>
      <button class="ayva-button primary" :disabled="fundraiserTime > 0" @click="endFundraiser">
        {{ $t('fundraiser.enter') }} {{ fundraiserTime ? `(${fundraiserTime})` : '' }}
      </button>
    </div>
  </div>
</template>

<script>
export default {
  emits: ['end-fundraiser'],

  data () {
    return {
      fundraiserTime: 30,
    };
  },

  mounted () {
    setTimeout(this.tickFundraiser, 1000);
  },

  methods: {
    tickFundraiser () {
      this.fundraiserTime--;

      if (this.fundraiserTime > 0) {
        setTimeout(this.tickFundraiser, 1000);
      }
    },

    endFundraiser () {
      if (this.fundraiserTime <= 0) {
        this.$emit('end-fundraiser');
      }
    },
  },
};
</script>

<style scoped>
  .special-message {
    width: 50dvw;
    display: flex;
    flex-direction: column;
    color: rgb(235, 235, 235);
    background-color: #1f1f1f;
    padding: 20px;
    font-family: Menlo, Monaco, Consolas, "Droid Sans Mono", monospace;
    font-size: 14px;
    margin: 2rem auto;
  }

  .special-message > * {
    padding: 10px 0;
    text-align: center;
  }

  h2 {
    margin: 0;
  }

  a {
    color: var(--ayva-blue);
  }

  button {
    padding: 5px 20px;
    height: fit-content;
  }

  button:not([disabled]) {
    cursor: pointer;
  }
</style>
