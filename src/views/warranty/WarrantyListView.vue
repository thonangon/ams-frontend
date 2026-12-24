<script setup>
import { ref, computed, onMounted } from "vue";
import { Search, ShieldCheck, AlertTriangle, ShieldX } from "lucide-vue-next";
import { warrantyApi, summarizeWarranties, WARRANTY_STATUS } from "@/api/warranty";

// Data
const warranties = ref([]);
const loading = ref(false);
const pageError = ref("");

// Filters
const searchQuery = ref("");
const statusFilter = ref("All");

const statusOptions = [
  { value: "All", label: "All Warranty Status" },
  { value: WARRANTY_STATUS.ACTIVE, label: "Active" },
  { value: WARRANTY_STATUS.EXPIRING, label: "Expiring Soon" },
  { value: WARRANTY_STATUS.EXPIRED, label: "Expired" },
];

const statusLabel = {
  [WARRANTY_STATUS.ACTIVE]: "Active",
  [WARRANTY_STATUS.EXPIRING]: "Expiring Soon",
  [WARRANTY_STATUS.EXPIRED]: "Expired",
};

// Summary cards
const summary = computed(() => summarizeWarranties(warranties.value));

// Filtered rows
const visibleWarranties = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return warranties.value.filter((w) => {
    const matchesStatus = statusFilter.value === "All" || w.status === statusFilter.value;
    const matchesSearch =
      !q ||
      [w.assetName, w.assetTag, w.category, w.provider].some((v) =>
        String(v ?? "").toLowerCase().includes(q)
      );
    return matchesStatus && matchesSearch;
  });
});

// Dates are "YYYY-MM-DD" strings, so parse them as local dates to avoid timezone shifts
const formatDate = (value) => {
  if (!value) return "-";
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatDays = (days) => {
  if (days === null || days === undefined) return "-";
  return days < 0 ? `${Math.abs(days)}d ago` : `${days}d`;
};

async function load() {
  loading.value = true;
  pageError.value = "";
  try {
    warranties.value = await warrantyApi.list();
  } catch (e) {
    pageError.value = e.message;
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="w-full min-w-0 space-y-6">

    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Warranty Tracking</h1>
        <p class="text-sm text-gray-500 mt-1">Monitor asset warranty status and expiration dates.</p>
      </div>
    </div>

    <p v-if="pageError" class="text-sm text-red-600 whitespace-pre-line">{{ pageError }}</p>

    <!-- Summary cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
          <ShieldCheck class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.active }}</p>
          <p class="text-xs text-gray-500">Active Warranties</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
          <AlertTriangle class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.expiring }}</p>
          <p class="text-xs text-gray-500">Expiring Soon</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
          <ShieldX class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ summary.expired }}</p>
          <p class="text-xs text-gray-500">Expired</p>
        </div>
      </div>
    </div>

    <!-- Table card -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">

      <!-- Filters -->
      <div class="p-5 border-b border-gray-100 flex flex-col lg:flex-row gap-3 justify-between">
        <div class="relative w-full lg:max-w-sm">
          <Search class="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search assets, providers, categories..."
            class="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <select
          v-model="statusFilter"
          class="px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th class="px-5 py-4 whitespace-nowrap">Asset</th>
              <th class="px-5 py-4 whitespace-nowrap">Category</th>
              <th class="px-5 py-4 whitespace-nowrap">Warranty Provider</th>
              <th class="px-5 py-4 whitespace-nowrap">Start Date</th>
              <th class="px-5 py-4 whitespace-nowrap">End Date</th>
              <th class="px-5 py-4 whitespace-nowrap">Days Remaining</th>
              <th class="px-5 py-4 whitespace-nowrap">Status</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="w in visibleWarranties"
              :key="w.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-4">
                <p class="font-medium text-gray-800">{{ w.assetName }}</p>
                <p class="text-xs text-gray-400">{{ w.assetTag || "-" }}</p>
              </td>

              <td class="px-5 py-4 whitespace-nowrap">
                <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                  {{ w.category }}
                </span>
              </td>

              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ w.provider }}</td>
              <td class="px-5 py-4 text-gray-500 whitespace-nowrap">{{ formatDate(w.startDate) }}</td>

              <td
                class="px-5 py-4 whitespace-nowrap"
                :class="w.status === WARRANTY_STATUS.EXPIRED ? 'text-red-600 font-semibold' : 'text-gray-600'"
              >
                {{ formatDate(w.endDate) }}
              </td>

              <td class="px-5 py-4 whitespace-nowrap font-medium"
                  :class="w.daysRemaining < 0 ? 'text-red-600' : 'text-green-600'">
                {{ formatDays(w.daysRemaining) }}
              </td>

              <td class="px-5 py-4 whitespace-nowrap">
                <span
                  :class="{
                    'bg-green-50 text-green-700': w.status === WARRANTY_STATUS.ACTIVE,
                    'bg-amber-50 text-amber-700': w.status === WARRANTY_STATUS.EXPIRING,
                    'bg-red-50 text-red-700': w.status === WARRANTY_STATUS.EXPIRED,
                  }"
                  class="px-2 py-0.5 text-xs font-medium rounded-full"
                >
                  {{ statusLabel[w.status] ?? "-" }}
                </span>
              </td>
            </tr>

            <tr v-if="loading">
              <td colspan="7" class="text-center py-12 text-gray-500">Loading warranties...</td>
            </tr>

            <tr v-else-if="!pageError && visibleWarranties.length === 0">
              <td colspan="7" class="text-center py-12 text-gray-500">No warranties found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="px-5 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
        <span>Showing {{ visibleWarranties.length }} of {{ warranties.length }} assets</span>
        <button
          v-if="pageError"
          @click="load"
          class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium"
        >
          Retry
        </button>
      </div>
    </div>
  </div>
</template>