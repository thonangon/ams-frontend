<script setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

// Mount with v-if; the native <dialog> handles focus trapping and Esc.
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmLabel: { type: String, required: true },
  busy: Boolean,
})
const emit = defineEmits(['confirm', 'cancel'])
const { t } = useI18n()
const el = ref(null)

onMounted(() => el.value?.showModal())
</script>

<template>
  <dialog ref="el" class="dialog" aria-labelledby="dialog-title" @cancel.prevent="emit('cancel')" @click.self="emit('cancel')">
    <div class="dialog__body">
      <h2 id="dialog-title">{{ title }}</h2>
      <p v-if="message">{{ message }}</p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" @click="emit('cancel')">{{ t('common.cancel') }}</button>
        <button type="button" class="btn btn--danger" :disabled="busy" @click="emit('confirm')">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </dialog>
</template>
