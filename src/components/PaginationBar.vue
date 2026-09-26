<script setup>
import { useI18n } from 'vue-i18n'

defineProps({ page: { type: Number, required: true }, pageCount: { type: Number, required: true } })
const emit = defineEmits(['update:page'])
const { t } = useI18n()
</script>

<template>
  <nav class="pager" :aria-label="t('pagination.label')">
    <button type="button" class="btn btn--ghost" :disabled="page <= 1" @click="emit('update:page', page - 1)">
      {{ t('pagination.prev') }}
    </button>
    <span class="pager__status">{{ t('pagination.page', { page, count: pageCount }) }}</span>
    <button type="button" class="btn btn--ghost" :disabled="page >= pageCount" @click="emit('update:page', page + 1)">
      {{ t('pagination.next') }}
    </button>
  </nav>
</template>
