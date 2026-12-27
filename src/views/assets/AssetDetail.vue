<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  ArrowLeft, Pencil, Trash2, Box, Tag, Calendar, MapPin,
  Shield, TrendingDown,
} from "lucide-vue-next";
import { assetsApi } from "@/api/asset_list";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const canManage = computed(() => auth.hasPermission("manage assets"));

const asset = ref(null);
const loading = ref(false);
const error = ref("");
const deleting = ref(false);
const activeTab = ref("overview");

const tabs = [
  { key: "overview", label: "Overview" },
  { key: "assignments", label: "Assignment History" },
  { key: "transfers", label: "Transfer History" },
  { key: "returns", label: "Return History" },
  { key: "maintenance", label: "Maintenance History" },
  { key: "audit", label: "Audit History" },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const fmt = (v) => (v == null || v === "" ? "—" : currency.format(Number(v)));
const dash = (v) => (v == null || v === "" ? "—" : v);

// Depreciation: straight-line. Uses backend values when provided,
// otherwise calculates from purchase date and useful life.
const depreciation = computed(() => {
  const a = asset.value;
  if (!a) return null;

  const cost = Number(a.purchaseCost) || 0;
  const life = Number(a.usefulLife) || 0;
  const salvage = Number(a.salvageValue) || 0;

  let accumulated = a.accumulatedDepreciation;
  if (accumulated == null) {
    const purchased = a.purchaseDate ? new Date(a.purchaseDate) : null;
    const yearsElapsed = purchased && life
      ? Math.min((Date.now() - purchased) / (365.25 * 24 * 3600 * 1000), life)
      : 0;
    const annual = life ? (cost - salvage) / life : 0;
    accumulated = Math.min(annual * yearsElapsed, cost);
  }

  accumulated = Number(accumulated) || 0;
  const bookValue = a.bookValue ?? cost - accumulated;
  const progress = cost ? Math.round((accumulated / cost) * 100) : 0;

  return { cost, accumulated, bookValue, progress };
});

const warrantyActive = computed(() => {
  const expiry = asset.value?.warrantyExpiry;
  return expiry ? new Date(expiry) > new Date() : false;
});

const basicInfo = computed(() => [
  { label: "Asset Name", value: asset.value?.name },
  { label: "Asset Code", value: asset.value?.code, mono: true },
  { label: "Category", value: asset.value?.category },
  { label: "Serial Number", value: asset.value?.serialNumber, mono: true },
  { label: "Status", value: asset.value?.status, badge: true },
]);

const purchaseInfo = computed(() => [
  { label: "Purchase Date", value: asset.value?.purchaseDate, mono: true },
  { label: "Purchase Cost", value: fmt(asset.value?.purchaseCost) },
  { label: "Supplier", value: asset.value?.supplier },
  { label: "Current Value", value: fmt(asset.value?.currentValue) },
]);

const locationInfo = computed(() => [
  { label: "Current Location", value: asset.value?.location },
  { label: "Assigned To", value: asset.value?.assignedTo },
]);

const warrantyInfo = computed(() => [
  { label: "Warranty Provider", value: asset.value?.warrantyProvider },
  { label: "Expiry Date", value: asset.value?.warrantyExpiry, mono: true },
]);

function getStatusClass(status) {
  const styles = {
    Assigned: "bg-blue-50 text-blue-700",
    Available: "bg-green-50 text-green-700",
    "Under Maintenance": "bg-amber-50 text-amber-700",
    Disposed: "bg-gray-100 text-gray-600",
  };
  return styles[status] || "bg-gray-100 text-gray-600";
}

async function load() {
  loading.value = true;
  error.value = "";
  try {
    asset.value = await assetsApi.get(route.params.id);
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

function goEdit() {
  router.push(`/assets/${route.params.id}/edit`);
}

function goBack() {
  router.push("/assets");
}

async function remove() {
  if (!asset.value || !confirm(`Delete "${asset.value.name}"?`)) return;
  deleting.value = true;
  error.value = "";
  try {
    await assetsApi.remove(asset.value.id);
    router.push("/assets");
  } catch (e) {
    error.value = e.message;
    deleting.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div class="w-full min-w-0 space-y-6">
    <!-- Top bar -->
    <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
      <div>
        <p class="text-xs text-gray-400 mb-1">Dashboard / Asset Management / Asset List</p>
        <h1 class="text-2xl font-bold text-gray-800">{{ asset?.name || "Asset Details" }}</h1>
        <p class="text-sm text-gray-500 mt-1">Asset Code: {{ asset?.code }}</p>
      </div>

      <div class="flex gap-2" v-if="asset">
        <button
          @click="goBack"
          class="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 bg-white rounded-lg hover:bg-gray-50"
        >
          <ArrowLeft class="w-4 h-4" />
          Back
        </button>
        <template v-if="canManage">
          <button
            @click="goEdit"
            class="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            <Pencil class="w-4 h-4" />
            Edit Asset
          </button>
          <button
            @click="remove"
            :disabled="deleting"
            class="flex items-center gap-2 px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-40"
          >
            <Trash2 class="w-4 h-4" />
            Delete
          </button>
        </template>
      </div>
    </div>

    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
    <p v-if="loading" class="text-gray-500">Loading asset...</p>

    <template v-if="asset">
      <!-- Summary header -->
      <div class="bg-white rounded-xl border border-gray-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <Box class="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 class="text-lg font-semibold text-gray-800">{{ asset.name }}</h2>
            <div class="flex flex-wrap gap-2 mt-2">
              <span class="px-2 py-0.5 text-xs rounded bg-blue-50 text-blue-700 font-mono">{{ asset.code }}</span>
              <span
                :class="getStatusClass(asset.status)"
                class="px-2.5 py-0.5 text-xs rounded-full font-medium"
              >
                {{ asset.status }}
              </span>
              <span class="px-2.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                {{ dash(asset.category) }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex gap-8 text-right">
          <div>
            <p class="text-xs uppercase text-gray-500">Purchase Cost</p>
            <p class="text-lg font-bold text-gray-800 mt-1">{{ fmt(asset.purchaseCost) }}</p>
          </div>
          <div>
            <p class="text-xs uppercase text-gray-500">Current Value</p>
            <p class="text-lg font-bold text-gray-800 mt-1">{{ fmt(asset.currentValue) }}</p>
          </div>
          <div>
            <p class="text-xs uppercase text-gray-500">Useful Life</p>
            <p class="text-lg font-bold text-gray-800 mt-1">
              {{ asset.usefulLife ? `${asset.usefulLife} years` : "—" }}
            </p>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="border-b border-gray-200 overflow-x-auto">
        <nav class="flex gap-6 min-w-max">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            @click="activeTab = tab.key"
            :class="[
              'pb-3 text-sm font-medium border-b-2 transition-colors',
              activeTab === tab.key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-800',
            ]"
          >
            {{ tab.label }}
          </button>
        </nav>
      </div>

      <!-- Overview tab -->
      <div v-if="activeTab === 'overview'" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Basic information -->
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <h3 class="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
              <Tag class="w-4 h-4 text-blue-500" />
              Basic Information
            </h3>
            <dl>
              <div v-for="item in basicInfo" :key="item.label" class="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <dt class="text-sm text-gray-500">{{ item.label }}</dt>
                <dd v-if="item.badge" :class="getStatusClass(item.value)" class="px-2.5 py-0.5 text-xs rounded-full font-medium">
                  {{ item.value }}
                </dd>
                <dd v-else :class="item.mono ? 'font-mono text-xs' : 'font-medium'" class="text-sm text-gray-800 text-right">
                  {{ dash(item.value) }}
                </dd>
              </div>
            </dl>
          </div>

          <!-- Purchase information -->
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <h3 class="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
              <Calendar class="w-4 h-4 text-purple-500" />
              Purchase Information
            </h3>
            <dl>
              <div v-for="item in purchaseInfo" :key="item.label" class="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <dt class="text-sm text-gray-500">{{ item.label }}</dt>
                <dd :class="item.mono ? 'font-mono text-xs' : 'font-medium'" class="text-sm text-gray-800 text-right">
                  {{ dash(item.value) }}
                </dd>
              </div>
            </dl>
          </div>

          <!-- Location & assignment -->
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <h3 class="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
              <MapPin class="w-4 h-4 text-green-500" />
              Location &amp; Assignment
            </h3>
            <dl>
              <div v-for="item in locationInfo" :key="item.label" class="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <dt class="text-sm text-gray-500">{{ item.label }}</dt>
                <dd class="text-sm font-medium text-gray-800 text-right">{{ dash(item.value) }}</dd>
              </div>
            </dl>
          </div>

          <!-- Warranty -->
          <div class="bg-white rounded-xl border border-gray-200 p-5">
            <h3 class="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-3">
              <Shield class="w-4 h-4 text-amber-500" />
              Warranty
            </h3>
            <dl>
              <div v-for="item in warrantyInfo" :key="item.label" class="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                <dt class="text-sm text-gray-500">{{ item.label }}</dt>
                <dd :class="item.mono ? 'font-mono text-xs' : 'font-medium'" class="text-sm text-gray-800 text-right">
                  {{ dash(item.value) }}
                </dd>
              </div>
            </dl>
            <span
              v-if="asset.warrantyExpiry"
              :class="warrantyActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'"
              class="inline-block mt-3 px-2.5 py-1 text-xs rounded-full font-medium"
            >
              {{ warrantyActive ? "Warranty Active" : "Warranty Expired" }}
            </span>
          </div>
        </div>

        <!-- Depreciation summary -->
        <div v-if="depreciation" class="bg-white rounded-xl border border-gray-200 p-5">
          <h3 class="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-4">
            <TrendingDown class="w-4 h-4 text-red-500" />
            Depreciation Summary
          </h3>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-gray-50 rounded-lg p-4 text-center">
              <p class="text-xs text-gray-500">Purchase Cost</p>
              <p class="text-xl font-bold text-gray-800 mt-1">{{ fmt(depreciation.cost) }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-4 text-center">
              <p class="text-xs text-gray-500">Accumulated Depreciation</p>
              <p class="text-xl font-bold text-red-600 mt-1">{{ fmt(depreciation.accumulated) }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-4 text-center">
              <p class="text-xs text-gray-500">Book Value</p>
              <p class="text-xl font-bold text-green-600 mt-1">{{ fmt(depreciation.bookValue) }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg p-4 text-center">
              <p class="text-xs text-gray-500">Method</p>
              <p class="text-xl font-bold text-purple-600 mt-1">{{ asset.depreciationMethod || "Straight-Line" }}</p>
            </div>
          </div>

          <div class="mt-5">
            <div class="flex justify-between text-xs text-gray-500 mb-1">
              <span>Depreciation Progress</span>
              <span>{{ depreciation.progress }}%</span>
            </div>
            <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all"
                :style="{ width: depreciation.progress + '%' }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Other tabs: placeholder until their APIs are wired -->
      <div v-else class="bg-white rounded-xl border border-gray-200 p-12 text-center text-sm text-gray-500">
        {{ tabs.find((t) => t.key === activeTab)?.label }} will appear here.
      </div>
    </template>
  </div>
</template>