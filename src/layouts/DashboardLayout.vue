<script setup>
import { useI18n } from 'vue-i18n'
import AppSidebar from '@/components/AppSidebar.vue'
import AppMain from '@/components/AppMain.vue'

const { t } = useI18n()
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-800">
    <div class="flex min-h-screen flex-col lg:flex-row">
      <AppSidebar />
      <AppMain>
        <RouterView />
      </AppMain>
    </div>
  </div>
</template>