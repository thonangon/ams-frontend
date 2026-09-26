<script setup>
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { translateError } from '@/i18n'

const { t } = useI18n()
const auth = useAuthStore()
const error = ref('')

// Shows the cached profile immediately, then refreshes it from GET /auth/me.
onMounted(async () => {
  try {
    await auth.fetchMe()
  } catch (e) {
    error.value = `${t('profile.loadError')} ${translateError(e)}`
  }
})
</script>

<template>
  <div>
    <header class="page-head">
      <h1>{{ t('profile.title') }}</h1>
    </header>

    <p v-if="error" class="form-error" role="alert">{{ error }}</p>

    <section v-if="auth.user" class="profile">
      <img v-if="auth.user.image" class="profile__avatar" :src="auth.user.image" alt="" width="96" height="96" />
      <div>
        <h2>{{ auth.fullName }}</h2>
        <dl class="facts">
          <div>
            <dt>{{ t('profile.username') }}</dt>
            <dd>{{ auth.user.username }}</dd>
          </div>
          <div>
            <dt>{{ t('profile.email') }}</dt>
            <dd>{{ auth.user.email }}</dd>
          </div>
          <div v-if="auth.user.phone">
            <dt>{{ t('profile.phone') }}</dt>
            <dd>{{ auth.user.phone }}</dd>
          </div>
          <div v-if="auth.user.role">
            <dt>{{ t('profile.role') }}</dt>
            <dd class="cap">{{ auth.user.role }}</dd>
          </div>
        </dl>
      </div>
    </section>
  </div>
</template>
