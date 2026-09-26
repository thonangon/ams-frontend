<script setup>
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import ToastHost from '@/components/ToastHost.vue'

const route = useRoute()
const { t } = useI18n()

const showLayout = computed(() => route.matched.some((r) => r.meta.requiresAuth))

// Re-runs when the route or the language changes.
watchEffect(() => {
  const key = route.meta.titleKey
  document.title = key ? `${t(key)} | ${t('app.name')}` : t('app.name')
})
</script>

<template>
  <DashboardLayout v-if="showLayout" />
  <RouterView v-else />
  <ToastHost />
</template>