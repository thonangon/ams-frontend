<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>

<template>
  <main class="notfound">
    <h1>{{ t('notFound.title') }}</h1>
    <p>{{ t('notFound.text') }}</p>
    <RouterLink class="btn btn--primary" :to="{ name: 'dashboard' }">{{ t('common.back') }}</RouterLink>
  </main>
</template>
