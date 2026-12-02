<template>
  <div class="min-h-screen bg-white flex items-center justify-center  font-medium">
    <div class="max-w-3xl w-full flex flex-col md:flex-row items-center justify-center gap-12 md:gap-20">
      
      <!-- Left: Broken Lightbulb Vector Illustration -->
      <div class="shrink-0">
        <svg
          class="w-56 h-64 sm:w-64 sm:h-72"
          viewBox="0 0 260 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <!-- Soft Circular Backdrop -->
          <circle cx="130" cy="128" r="98" fill="#F4F6FA" />

          <!-- Faint Internal Filaments -->
          <path
            d="M112 204L104 128L120 144L132 120L144 142L156 124L148 204"
            stroke="#CBD5E1"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M122 204V146M138 204V142"
            stroke="#E2E8F0"
            stroke-width="2"
            stroke-linecap="round"
          />

          <!-- Back Jagged Glass Edge -->
          <path
            d="M68 106L84 128L102 122L116 94L138 78L154 96L176 88L188 64"
            stroke="#1E293B"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />

          <!-- Main Broken Glass Bulb Body -->
          <path
            d="M62 94C58 126 70 156 88 176C94 183 96 193 96 204H164C164 193 166 183 172 176C194 152 208 112 184 54L188 86L164 104L148 118L124 114L108 136L92 124L74 126L62 94Z"
            fill="url(#bulbGlass)"
            stroke="#1E293B"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />

          <!-- Subtle Inner Glass Shading -->
          <path
            d="M174 72C189 114 178 149 158 171C154 176 151 186 151 198H159C159 187 161 178 166 172C187 148 199 110 179 60L174 72Z"
            fill="#DBEAFE"
            opacity="0.7"
          />

          <!-- Crack Lines -->
          <path
            d="M108 136L102 152L110 164"
            stroke="#1E293B"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M148 118L142 132"
            stroke="#1E293B"
            stroke-width="2"
            stroke-linecap="round"
          />

          <!-- Bulb Neck Collar -->
          <rect
            x="96"
            y="204"
            width="68"
            height="10"
            rx="5"
            fill="#FFFFFF"
            stroke="#1E293B"
            stroke-width="2.5"
          />

          <!-- Blue Screw Base Rings -->
          <rect
            x="92"
            y="214"
            width="76"
            height="12"
            rx="6"
            fill="#1D5CE5"
            stroke="#1E293B"
            stroke-width="2.5"
          />
          <rect
            x="95"
            y="226"
            width="70"
            height="12"
            rx="6"
            fill="#1D5CE5"
            stroke="#1E293B"
            stroke-width="2.5"
          />
          <rect
            x="99"
            y="238"
            width="62"
            height="11"
            rx="5.5"
            fill="#1D5CE5"
            stroke="#1E293B"
            stroke-width="2.5"
          />

          <!-- Bottom Contact Tip -->
          <path
            d="M114 249H146C144 259 138 264 130 264C122 264 116 259 114 249Z"
            fill="#1D5CE5"
            stroke="#1E293B"
            stroke-width="2.5"
            stroke-linejoin="round"
          />

          <!-- Screw Highlights -->
          <line x1="103" y1="220" x2="118" y2="220" stroke="#93C5FD" stroke-width="2" stroke-linecap="round" />
          <line x1="105" y1="232" x2="116" y2="232" stroke="#93C5FD" stroke-width="2" stroke-linecap="round" />

          <defs>
            <linearGradient id="bulbGlass" x1="65" y1="70" x2="195" y2="204" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
              <stop offset="65%" stop-color="#F8FAFC" stop-opacity="0.85" />
              <stop offset="100%" stop-color="#E0E7FF" stop-opacity="0.9" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <!-- Right: 404 Copy & Action -->
      <div class="text-center md:text-left">
        <h1 class="text-[88px] sm:text-[108px]  text-[#1d5ce5] leading-none tracking-tight select-none">
          404
        </h1>

        <h2 class="mt-4 text-[17px] sm:text-[19px]  tracking-wide text-[#22252a] uppercase">
          LOOKS LIKE YOU'RE LOST
        </h2>

        <p class="mt-1.5 text-[14px] text-[#9ca3af] ">
          The page you are looking for not available!
        </p>

        <div class="mt-12">
          <button
            type="button"
            @click="goHome"
            class="group inline-flex items-center gap-3 text-[14px]  tracking-wider text-[#22252a] uppercase hover:text-[#1d5ce5] transition-colors cursor-pointer"
          >
            <span>GO TO HOME</span>
            <svg
              class="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
const router = useRouter()
const emit = defineEmits(['go-home']);
const { t } = useI18n()
const goHome = () => {
  emit('go-home');
  router.push('/');
};
</script>