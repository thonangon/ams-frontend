<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useAuthStore } from "@/stores/auth";
import {
  Boxes,
  CheckCircle2,
  ArrowLeftRight,
  Wrench,
  ArrowRight,
  ShieldAlert,
  TrendingDown,
} from "lucide-vue-next";

const { t } = useI18n();
const auth = useAuthStore();

// Top row stat cards
const topStats = computed(() => [
  {
    key: "totalAssets",
    value: 135,
    icon: Boxes,
    iconBg: "bg-blue-50 text-blue-600",
  },
  {
    key: "available",
    value: 42,
    icon: CheckCircle2,
    iconBg: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "assigned",
    value: 68,
    icon: ArrowLeftRight,
    iconBg: "bg-purple-50 text-purple-600",
  },
  {
    key: "underMaintenance",
    value: 8,
    icon: Wrench,
    iconBg: "bg-amber-50 text-amber-600",
  },
  {
    key: "returned",
    value: 15,
    icon: ArrowRight,
    iconBg: "bg-slate-100 text-slate-600",
  },
  {
    key: "warrantyExpiring",
    value: 6,
    icon: ShieldAlert,
    iconBg: "bg-rose-50 text-rose-500",
  },
]);

// Total asset value card
const assetValueStat = computed(() => ({
  value: "$285K",
  subtext: "$285,000",
  icon: TrendingDown,
  iconBg: "bg-cyan-50 text-cyan-600",
}));

// Donut Chart Status Distribution
const statusList = computed(() => [
  { key: "available", count: 42, color: "bg-emerald-500", hex: "#10b981" },
  { key: "assigned", count: 68, color: "bg-blue-600", hex: "#2563eb" },
  { key: "maintenance", count: 8, color: "bg-amber-600", hex: "#d97706" },
  { key: "returned", count: 15, color: "bg-slate-500", hex: "#64748b" },
  { key: "disposed", count: 2, color: "bg-rose-500", hex: "#ef4444" },
]);

const totalStatusCount = computed(() =>
  statusList.value.reduce((sum, item) => sum + item.count, 0)
);

// Dynamic conic gradient
const donutGradient = computed(() => {
  let accumulated = 0;
  const total = totalStatusCount.value;
  const segments = statusList.value.map((item) => {
    const start = (accumulated / total) * 100;
    accumulated += item.count;
    const end = (accumulated / total) * 100;
    return `${item.hex} ${start}% ${end}%`;
  });
  return `conic-gradient(${segments.join(", ")})`;
});

// Category Distribution
const categories = computed(() => [
  { key: "itEquipment", count: 45, max: 50, barColor: "bg-blue-600" },
  { key: "officeFurniture", count: 30, max: 50, barColor: "bg-purple-600" },
  { key: "vehicles", count: 8, max: 50, barColor: "bg-emerald-500" },
  { key: "officeEquipment", count: 22, max: 50, barColor: "bg-amber-600" },
  { key: "networking", count: 18, max: 50, barColor: "bg-teal-600" },
]);
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-slate-900">
        {{ t("dashboard.welcome", { name: auth.fullName?.split(" ")[0] || "Admin" }) }}
      </h1>
      <p class="mt-0.5 text-sm text-slate-500">
        {{ t("dashboard.subtitle") }}
      </p>
    </div>

    <!-- Top 6 Stat Cards -->
    <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
      <div
        v-for="s in topStats"
        :key="s.key"
        class="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-xs"
      >
        <div class="flex items-start justify-between gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {{ t(`dashboard.stats.${s.key}`) }}
          </span>
          <span
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            :class="s.iconBg"
          >
            <component :is="s.icon" class="h-4.5 w-4.5" />
          </span>
        </div>
        <div class="mt-3 text-2xl font-bold text-slate-900">
          {{ s.value }}
        </div>
      </div>
    </div>

    <!-- Total Asset Value Card -->
    <div class="w-full sm:w-72">
      <div class="rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-xs">
        <div class="flex items-start justify-between gap-2">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {{ t("dashboard.stats.totalAssetValue") }}
          </span>
          <span
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            :class="assetValueStat.iconBg"
          >
            <component :is="assetValueStat.icon" class="h-4.5 w-4.5" />
          </span>
        </div>
        <div class="mt-2 text-2xl font-bold text-slate-900">
          {{ assetValueStat.value }}
        </div>
        <div class="mt-0.5 text-xs text-slate-400">
          {{ t("dashboard.stats.totalSubtitle", { amount: assetValueStat.subtext }) }}
        </div>
      </div>
    </div>

    <!-- Two-Column Chart Sections -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- Left: Asset Status Overview -->
      <section class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div>
          <h2 class="text-base font-bold text-slate-900">
            {{ t("dashboard.charts.statusOverviewTitle") }}
          </h2>
          <p class="text-xs text-slate-500">
            {{ t("dashboard.charts.statusOverviewSubtitle") }}
          </p>
        </div>

        <div class="mt-8 flex flex-col items-center justify-around gap-6 sm:flex-row">
          <!-- Donut Chart Circle -->
          <div class="relative flex h-44 w-44 items-center justify-center">
            <div
              class="h-full w-full rounded-full"
              :style="{ background: donutGradient }"
            ></div>
            <div
              class="absolute flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-xs"
            >
              <span class="text-2xl font-bold text-slate-900">
                {{ totalStatusCount }}
              </span>
              <span class="text-xs text-slate-400">
                {{ t("dashboard.charts.total") }}
              </span>
            </div>
          </div>

          <!-- Status Legend -->
          <div class="w-full space-y-2.5 sm:w-48">
            <div
              v-for="status in statusList"
              :key="status.key"
              class="flex items-center justify-between text-xs"
            >
              <div class="flex items-center gap-2.5 text-slate-700">
                <span
                  class="h-2 w-2 shrink-0 rounded-xs"
                  :class="status.color"
                ></span>
                <span>{{ t(`dashboard.status.${status.key}`) }}</span>
              </div>
              <span class="font-semibold text-slate-900">{{ status.count }}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Right: Assets by Category -->
      <section class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div>
          <h2 class="text-base font-bold text-slate-900">
            {{ t("dashboard.charts.categoryTitle") }}
          </h2>
          <p class="text-xs text-slate-500">
            {{ t("dashboard.charts.categorySubtitle") }}
          </p>
        </div>

        <div class="mt-6 space-y-4">
          <div
            v-for="cat in categories"
            :key="cat.key"
            class="space-y-1.5"
          >
            <div class="flex items-center justify-between text-xs">
              <span class="text-slate-600 font-medium">
                {{ t(`dashboard.categories.${cat.key}`) }}
              </span>
              <span class="font-semibold text-slate-900">{{ cat.count }}</span>
            </div>
            <div class="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="cat.barColor"
                :style="{ width: `${(cat.count / cat.max) * 100}%` }"
              ></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>