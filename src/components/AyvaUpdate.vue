<template>
  <div class="update-modal">
    <div class="update-header">
      <span class="update-title">{{ $t('update.title') }}</span>
      <button type="button" class="update-close" :aria-label="$t('update.later')" @click="$emit('close')">✕</button>
    </div>
    <div class="update-body">
      <p class="update-line">
        {{ $t('update.versionLine', { latest: info.latest, current: info.current }) }}
      </p>
      <p class="update-note">
        {{ info.launcher ? $t('update.nativeNote') : $t('update.browserNote') }}
      </p>
    </div>
    <div class="update-actions">
      <button type="button" class="update-button primary" :disabled="busy" @click="$emit('install')">
        {{ info.launcher ? $t('update.install') : $t('update.download') }}
      </button>
      <button type="button" class="update-button" :disabled="busy" @click="$emit('close')">
        {{ $t('update.later') }}
      </button>
    </div>
  </div>
</template>

<script>
export default {
  emits: ['close', 'install'],

  props: {
    info: {
      type: Object,
      required: true,
    },

    busy: {
      type: Boolean,
      default: false,
    },
  },
};
</script>

<style scoped>
.update-modal {
  width: 420px;
  max-width: 90vw;
  padding: 16px 18px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 13px;
  color: var(--ayva-text-color-off-white);
  background-color: #1e1e1e;
  border: 1px solid var(--ayva-blue);
  border-radius: 6px;
  box-shadow: 0 0 14px rgba(103, 132, 187, 0.45);
}

.update-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.update-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--ayva-blue);
  white-space: nowrap;
}

.update-close {
  padding: 0 4px;
  font-size: 13px;
  line-height: 1;
  color: var(--ayva-text-color-light-gray);
  background: transparent;
  border: none;
  cursor: pointer;
}

.update-close:hover {
  opacity: var(--ayva-hover-opacity);
}

.update-line {
  margin: 0 0 8px;
}

.update-note {
  margin: 0;
  line-height: 1.45;
  color: var(--ayva-text-color-light-gray);
}

.update-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.update-button {
  height: 30px;
  padding: 0 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ayva-text-color-off-white);
  background-color: var(--widget-color);
  border: 1px solid var(--widget-color);
  border-radius: 5px;
  cursor: pointer;
}

.update-button:hover {
  opacity: var(--ayva-hover-opacity);
}

.update-button.primary {
  background-color: var(--ayva-button-primary-color);
  border-color: var(--ayva-blue);
}

.update-button.primary:hover {
  background-color: var(--ayva-button-primary-color-hover);
  opacity: 1;
}

.update-button:disabled {
  opacity: 0.5;
  cursor: wait;
}
</style>
