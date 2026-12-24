<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { Search, Eye, X, Wallet, TrendingDown, Landmark } from "lucide-vue-next";
import { depreciationApi, summarizeDepreciations } from "@/api/depreciation";

// Data
const rows = ref([]);
const loading = ref(false);
const pageError = ref("");

// Filters
const searchQuery = ref("");
const methodFilter = ref("All");

// Detail modal (uses GET /depreciations/{depreciation})
const selected = ref(null);
const detailLoading = ref(false);
const detailError = ref("");

const methodOptions = [
  { value: "All", label: "All Methods" },
  { value: "straight_line", label: "Straight-Line" },
];

const methodLabel = (value) =>
  methodOptions.find((m) => m.value === value)?.label ?? value ?? "-";

// Summary cards
const summary = computed(() => summarizeDepreciations(rows.value));

// Filtered rows
const visibleRows = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return rows.value.filter((r) => {
    const matchesMethod = methodFilter.value === "All" || r.method === methodFilter.value;
    const matchesSearch =
      !q ||
      [r.assetName, r.assetTag, r.category].some((v) =>
        String(v ?? "").toLowerCase().includes(q)
      );
    return matchesMethod && matchesSearch;
  });
});

// Format helpers
const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const compactMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);

const percentDepreciated = (r) => {
  if (!r.purchaseCost) return 0;
  return Math.min(100, Math.round((r.accumulatedDepreciation / r.purchaseCost) * 100));
};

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

const years = (value) => (value === 1 ? "1 year" : `${value} years`);

// Actions
async function load() {
  loading.value = true;
  pageError.value = "";
  try {
    rows.value = await depreciationApi.list();
  } catch (e) {
    pageError.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function openDetail(row) {
  selected.value = row;
  detailError.value = "";
  detailLoading.value = true;
  try {
    selected.value = await depreciationApi.get(row.id);
  } catch (e) {
    detailError.value = e.message;
  } finally {
    detailLoading.value = false;
  }
}

function closeDetail() {
  selected.value = null;
  detailError.value = "";
}

function onKeydown(event) {
  if (event.key === "Escape" && selected.value) closeDetail();
}

onMounted(() => {
  load();
  window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <div class="w-full min-w-0 space-y-6">

    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Depreciation Management</h1>
        <p class="text-sm text-gray-500 mt-1">Track asset depreciation and book values.</p>
      </div>
    </div>

    <p v-if="pageError" class="text-sm text-red-600 whitespace-pre-line">{{ pageError }}</p>

    <!-- Summary cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          <Wallet class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ compactMoney(summary.totalCost) }}</p>
          <p class="text-xs text-gray-500">Total Asset Cost</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
          <TrendingDown class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ compactMoney(summary.accumulated) }}</p>
          <p class="text-xs text-gray-500">Accumulated Depreciation</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
          <Landmark class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ compactMoney(summary.bookValue) }}</p>
          <p class="text-xs text-gray-500">Current Book Value</p>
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
            placeholder="Search assets, categories..."
            class="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <select
          v-model="methodFilter"
          class="px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option v-for="m in methodOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th class="px-5 py-4 whitespace-nowrap">Asset</th>
              <th class="px-5 py-4 whitespace-nowrap">Purchase Cost</th>
              <th class="px-5 py-4 whitespace-nowrap">Purchase Date</th>
              <th class="px-5 py-4 whitespace-nowrap">Method</th>
              <th class="px-5 py-4 whitespace-nowrap">Useful Life</th>
              <th class="px-5 py-4 whitespace-nowrap">Annual Depreciation</th>
              <th class="px-5 py-4 whitespace-nowrap">Accumulated</th>
              <th class="px-5 py-4 whitespace-nowrap">Book Value</th>
              <th class="px-5 py-4 whitespace-nowrap">Depreciated</th>
              <th class="px-5 py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="r in visibleRows"
              :key="r.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-4">
                <p class="font-medium text-gray-800">{{ r.assetName }}</p>
                <p class="text-xs text-gray-400">{{ r.assetTag || "-" }}</p>
              </td>

              <td class="px-5 py-4 text-gray-700 whitespace-nowrap">{{ money(r.purchaseCost) }}</td>
              <td class="px-5 py-4 text-gray-500 whitespace-nowrap">{{ formatDate(r.purchaseDate) }}</td>

              <td class="px-5 py-4 whitespace-nowrap">
                <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700">
                  {{ methodLabel(r.method) }}
                </span>
              </td>

              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ years(r.usefulLife) }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ money(r.annualDepreciation) }}</td>
              <td class="px-5 py-4 text-red-600 whitespace-nowrap">{{ money(r.accumulatedDepreciation) }}</td>
              <td class="px-5 py-4 text-green-600 font-medium whitespace-nowrap">{{ money(r.bookValue) }}</td>

              <td class="px-5 py-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <div class="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      class="h-full bg-amber-500 rounded-full"
                      :style="{ width: percentDepreciated(r) + '%' }"
                    />
                  </div>
                  <span class="text-xs text-gray-500">{{ percentDepreciated(r) }}%</span>
                </div>
              </td>

              <td class="px-5 py-4">
                <div class="flex items-center justify-center">
                  <button
                    @click="openDetail(r)"
                    title="View details"
                    class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="loading">
              <td colspan="10" class="text-center py-12 text-gray-500">Loading depreciation records...</td>
            </tr>

            <tr v-else-if="!pageError && visibleRows.length === 0">
              <td colspan="10" class="text-center py-12 text-gray-500">No depreciation records found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="px-5 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
        <span>Showing {{ visibleRows.length }} of {{ rows.length }} assets</span>
        <button
          v-if="pageError"
          @click="load"
          class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium"
        >
          Retry
        </button>
      </div>
    </div>

    <!-- Detail modal -->
    <div
      v-if="selected"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="closeDetail"
    >
      <div class="w-full max-w-md bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

        <div class="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-800">Depreciation: {{ selected.assetName }}</h3>
            <p class="text-sm text-gray-500 mt-1">{{ selected.category }}</p>
          </div>
          <button @click="closeDetail" class="p-1 text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="px-6 pb-6 space-y-4">
          <p v-if="detailLoading" class="text-sm text-gray-500">Loading details...</p>
          <p v-if="detailError" class="text-sm text-red-600 whitespace-pre-line">{{ detailError }}</p>

          <!-- Cost and book value -->
          <div class="flex justify-between text-sm">
            <div>
              <p class="text-xs text-gray-500">Purchase cost</p>
              <p class="text-lg font-semibold text-gray-800">{{ money(selected.purchaseCost) }}</p>
            </div>
            <div class="text-right">
              <p class="text-xs text-gray-500">Book value</p>
              <p class="text-lg font-semibold text-green-600">{{ money(selected.bookValue) }}</p>
            </div>
          </div>

          <!-- Progress -->
          <div>
            <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                class="h-full bg-amber-500 rounded-full"
                :style="{ width: percentDepreciated(selected) + '%' }"
              />
            </div>
            <p class="mt-1 text-xs text-gray-500">{{ percentDepreciated(selected) }}% depreciated</p>
          </div>

          <!-- Details -->
          <dl class="divide-y divide-gray-100 text-sm">
            <div class="flex justify-between py-2.5">
              <dt class="text-gray-500">Method</dt>
              <dd class="text-gray-800">{{ methodLabel(selected.method) }}</dd>
            </div>
            <div class="flex justify-between py-2.5">
              <dt class="text-gray-500">Useful life</dt>
              <dd class="text-gray-800">{{ years(selected.usefulLife) }}</dd>
            </div>
            <div class="flex justify-between py-2.5">
              <dt class="text-gray-500">Salvage value</dt>
              <dd class="text-gray-800">{{ money(selected.salvageValue) }}</dd>
            </div>
            <div class="flex justify-between py-2.5">
              <dt class="text-gray-500">Annual depreciation</dt>
              <dd class="text-gray-800">{{ money(selected.annualDepreciation) }}</dd>
            </div>
            <div class="flex justify-between py-2.5">
              <dt class="text-gray-500">Years elapsed</dt>
              <dd class="text-gray-800">{{ selected.yearsElapsed }}</dd>
            </div>
            <div class="flex justify-between py-2.5">
              <dt class="text-gray-500">Accumulated depreciation</dt>
              <dd class="text-red-600">{{ money(selected.accumulatedDepreciation) }}</dd>
            </div>
            <div class="flex justify-between py-2.5">
              <dt class="text-gray-500">Purchase date</dt>
              <dd class="text-gray-800">{{ formatDate(selected.purchaseDate) }}</dd>
            </div>
          </dl>
        </div>

        <div class="px-6 pb-6 flex justify-end">
          <button
            @click="closeDetail"
            class="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>