<script setup>
import { computed } from "vue";
import { useAuthStore } from "@/stores/auth";
import LanguageSwitcher from "@/components/LanguageSwitcher.vue";
import { Bell,Search, ChevronDown} from 'lucide-vue-next'
const auth = useAuthStore();

const userInitials = computed(() => {
  const name = auth.fullName || "Admin User";
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "A"
  );
});
</script>

<template>
  <main id="main" class="min-w-0 flex-1" tabindex="-1">
    <header
      class="flex items-center justify-between gap-4 border-b border-slate-200 bg-white/60 px-4 py-2 backdrop-blur-sm lg:px-7"
    >
      <label
        class="flex w-full max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white/80 px-3 py-2.5 shadow-sm"
      >
        <span class="text-lg text-slate-500"><Search :size="25" /></span>
        <input
          type="search"
          placeholder="Search assets, users..."
          class="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
        />
      </label>

      <div class="flex items-center gap-3">
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg shadow-sm"
          aria-label="Notifications"
        >
          <Bell :size="25" />
        </button>
        <div class=" flex justify-end">
          <LanguageSwitcher />
        </div>

        <div
          class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm"
        >
          <div
            class="flex h-8 w-8 items-center justify-center rounded-full bg-btn text-xs font-bold text-accent"
          >
            {{ userInitials }}
          </div>
          <div class="leading-tight">
            <div class="text-xs font-semibold text-slate-800">
              {{ auth.fullName || "Admin User" }}
            </div>
            <div class="text-[10px] text-slate-500">Admin</div>
          </div>
          <span class="text-slate-400"><ChevronDown :size="20" /></span>
        </div>
      </div>
    </header>

    <div class="px-4 py-5 lg:px-7 lg:py-6">
      <slot />
    </div>
  </main>
</template>
