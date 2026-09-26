<script setup>
import { useI18n } from 'vue-i18n'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
const { t } = useI18n()
</script>

<template>
  <div class="toasts" role="status" aria-live="polite">
    <div v-for="toast in ui.toasts" :key="toast.id" class="toast" :class="`toast--${toast.type}`">
      <span>{{ toast.message }}</span>
      <button type="button" class="toast__close" :aria-label="t('common.dismiss')" @click="ui.dismiss(toast.id)">
        &times;
      </button>
    </div>
  </div>
</template>
