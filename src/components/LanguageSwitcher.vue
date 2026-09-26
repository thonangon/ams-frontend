<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, setLocale } from '@/i18n'
import { Check, ChevronDown } from 'lucide-vue-next'

const { locale, t } = useI18n()
const isOpen = ref(false)
const dropdownRef = ref(null)

const currentLocale = computed({
  get: () => locale.value,
  set: (code) => setLocale(code),
})

const currentItem = computed(() => {
  return (
    SUPPORTED_LOCALES.find((l) => l.code === currentLocale.value) || {
      code: currentLocale.value,
      label: currentLocale.value,
    }
  )
})

// Safely match Khmer (km, kh, km-KH) vs English (en, en-US, etc.)
function isKhmer(code) {
  const c = String(code || '').toLowerCase()
  return c.startsWith('km') || c.startsWith('kh')
}

function selectLocale(code) {
  currentLocale.value = code
  isOpen.value = false
}

function handleClickOutside(event) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<template>
  <div ref="dropdownRef" class="relative">
    <!-- Selected Language Button -->
    <button
      type="button"
      @click="isOpen = !isOpen"
      class="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
      :aria-label="t('common.language')"
      :aria-expanded="isOpen"
    >
      <!-- Khmer Flag (Rendered if code is km or kh) -->
      <svg
        v-if="isKhmer(currentLocale)"
        class="h-4 w-5 shrink-0 rounded-xs shadow-xs"
        viewBox="0 0 640 480"
      >
        <path fill="#032ea6" d="M0 0h640v480H0z"/>
        <path fill="#e00025" d="M0 120h640v240H0z"/>
        <!-- Angkor Wat Silhouette -->
        <path
          fill="#ffffff"
          d="M260 270h120v20H260zm10-35h100v15H270zm15-30h70v15h-70zm-35 80h190v25H250zm40-100h60v10h-60zm20-25h20v20h-20z"
        />
        <rect x="235" y="270" width="170" height="40" fill="#ffffff" rx="2" />
        <path
          fill="#ffffff"
          d="M280 205l10-30 10 30zm30-20l10-40 10 40zm30 20l10-30 10 30z"
        />
      </svg>

      <!-- English Flag (Rendered if not Khmer) -->
      <svg
        v-else
        class="h-4 w-5 shrink-0 rounded-xs shadow-xs"
        viewBox="0 0 640 480"
      >
        <path fill="#012169" d="M0 0h640v480H0z"/>
        <path fill="#FFF" d="m75 0 244 181L562 0h78v62L400 241l240 178v61h-80L320 301 81 480H0v-60l239-179L0 64V0h75z"/>
        <path fill="#C8102E" d="m424 288 216 159v33h-44L380 300zm-207-96L1 33V0h44l216 159zm-1-33L0 0v16l196 146zm208 96 216 161v-16L444 239z"/>
        <path fill="#FFF" d="M241 0v480h160V0zM0 160v160h640V160z"/>
        <path fill="#C8102E" d="M267 0v480h106V0zM0 187v106h640V187z"/>
      </svg>

      <span>{{ currentItem.label }}</span>
      <ChevronDown
        :size="14"
        class="text-slate-400 transition-transform duration-200"
        :class="{ 'rotate-180': isOpen }"
      />
    </button>

    <!-- Dropdown Menu -->
    <div
      v-if="isOpen"
      class="absolute right-0 top-full z-50 mt-2 min-w-[145px] rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
    >
      <button
        v-for="l in SUPPORTED_LOCALES"
        :key="l.code"
        type="button"
        @click="selectLocale(l.code)"
        class="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition hover:bg-slate-50"
        :class="currentLocale === l.code ? 'font-semibold text-btn' : 'text-slate-700'"
      >
        <div class="flex items-center gap-2.5">
          <!-- Khmer Flag in list -->
          <svg
            v-if="isKhmer(l.code)"
            class="h-3.5 w-4.5 shrink-0 rounded-xs shadow-xs"
            viewBox="0 0 640 480"
          >
            <path fill="#032ea6" d="M0 0h640v480H0z"/>
            <path fill="#e00025" d="M0 120h640v240H0z"/>
            <rect x="240" y="220" width="160" height="60" fill="#ffffff" rx="2" />
            <path
              fill="#ffffff"
              d="M275 200l10-25 10 25zm35-20l10-35 10 35zm35 20l10-25 10 25z"
            />
          </svg>

          <!-- English Flag in list -->
          <svg
            v-else
            class="h-3.5 w-4.5 shrink-0 rounded-xs shadow-xs"
            viewBox="0 0 640 480"
          >
            <path fill="#012169" d="M0 0h640v480H0z"/>
            <path fill="#FFF" d="m75 0 244 181L562 0h78v62L400 241l240 178v61h-80L320 301 81 480H0v-60l239-179L0 64V0h75z"/>
            <path fill="#C8102E" d="m424 288 216 159v33h-44L380 300zm-207-96L1 33V0h44l216 159zm-1-33L0 0v16l196 146zm208 96 216 161v-16L444 239z"/>
            <path fill="#FFF" d="M241 0v480h160V0zM0 160v160h640V160z"/>
            <path fill="#C8102E" d="M267 0v480h106V0zM0 187v106h640V187z"/>
          </svg>

          <span>{{ l.label }}</span>
        </div>

        <Check v-if="currentLocale === l.code" :size="14" class="text-btn" />
      </button>
    </div>
  </div>
</template>