<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { Plus, Search, Eye, Pencil, Trash2, Package } from "lucide-vue-next";
import { assetsApi } from "@/api/asset_list";
import { assetCategoryApi } from "@/api/asset_category";
import { useAuthStore } from "@/stores/auth";


const router = useRouter();
const auth = useAuthStore();
const canManage = computed(() => auth.hasPermission("manage assets"));

// Data
const assets = ref([]);
const categories = ref([]);
const loading = ref(false);
const pageError = ref("");
const deletingId = ref(null);

async function loadAssets() {
  loading.value = true;
  pageError.value = "";
  try {
    assets.value = await assetsApi.list();
  } catch (e) {
    pageError.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function loadCategories() {
  try {
    categories.value = await assetCategoryApi.list();
  } catch (e) {
    pageError.value = `Could not load categories: ${e.message}`;
  }
}

onMounted(() => {
  loadAssets();
  loadCategories();
});

// Search and filters
const searchQuery = ref("");
const selectedStatus = ref("All");
const selectedCategory = ref("All");
const currentPage = ref(1);
const perPage = 5;

// Dropdown options come from the categories API
const categoryOptions = computed(() => [
  "All",
  ...categories.value.map((c) => c.name).filter(Boolean),
]);

const filteredAssets = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase();

  return assets.value.filter((asset) => {
    const matchesSearch =
      !keyword ||
      [asset.code, asset.name, asset.brand, asset.assignedTo]
        .map((v) => String(v ?? "").toLowerCase())
        .some((v) => v.includes(keyword));

    const matchesStatus =
      selectedStatus.value === "All" || asset.status === selectedStatus.value;

    const matchesCategory =
      selectedCategory.value === "All" || asset.category === selectedCategory.value;

    return matchesSearch && matchesStatus && matchesCategory;
  });
});

// Pagination
const totalPages = computed(() => Math.ceil(filteredAssets.value.length / perPage));

const paginatedAssets = computed(() => {
  const start = (currentPage.value - 1) * perPage;
  return filteredAssets.value.slice(start, start + perPage);
});

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = Math.max(1, pages);
});

watch([searchQuery, selectedStatus, selectedCategory], () => {
  currentPage.value = 1;
});

// Summary counts
const totalAssets = computed(() => assets.value.length);
const assignedAssets = computed(() => assets.value.filter((a) => a.status === "Assigned").length);
const availableAssets = computed(() => assets.value.filter((a) => a.status === "Available").length);
const maintenanceAssets = computed(() =>
  assets.value.filter((a) => a.status === "Under Maintenance").length
);

// Status styles
function getStatusClass(status) {
  const styles = {
    Assigned: "bg-blue-50 text-blue-700",
    Available: "bg-green-50 text-green-700",
    "Under Maintenance": "bg-amber-50 text-amber-700",
    Disposed: "bg-gray-100 text-gray-600",
  };
  return styles[status] || "bg-gray-100 text-gray-600";
}

// Navigation
function viewAsset(id) {
  router.push({ name: "AssetDetail", params: { id } });
}

function editAsset(id) {
  router.push({ name: "AssetEdit", params: { id } });
}

function addAsset() {
  router.push({ name: "AssetCreate" });
}

// Delete
async function deleteAsset(asset) {
  if (!confirm(`Delete "${asset.name}"?`)) return;

  deletingId.value = asset.id;
  pageError.value = "";
  try {
    await assetsApi.remove(asset.id);
    await loadAssets();
  } catch (e) {
    pageError.value = e.message;
  } finally {
    deletingId.value = null;
  }
}
</script>

<template>
  <div class="w-full min-w-0 space-y-6">

    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Asset List</h1>
        <p class="text-sm text-gray-500 mt-1">Manage and monitor all company assets.</p>
      </div>

      <button
        v-if="canManage"
        @click="addAsset"
        class="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
      >
        <Plus class="w-4 h-4" />
        Add New Asset
      </button>
    </div>

    <p v-if="pageError" class="text-sm text-red-600">{{ pageError }}</p>

    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <div class="flex justify-between items-center">
          <p class="text-sm text-gray-500">Total Assets</p>
          <Package class="w-5 h-5 text-blue-500" />
        </div>
        <h2 class="text-2xl font-bold text-gray-800 mt-3">{{ totalAssets }}</h2>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <p class="text-sm text-gray-500">Assigned</p>
        <h2 class="text-2xl font-bold text-blue-600 mt-3">{{ assignedAssets }}</h2>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <p class="text-sm text-gray-500">Available</p>
        <h2 class="text-2xl font-bold text-green-600 mt-3">{{ availableAssets }}</h2>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200">
        <p class="text-sm text-gray-500">Under Maintenance</p>
        <h2 class="text-2xl font-bold text-amber-600 mt-3">{{ maintenanceAssets }}</h2>
      </div>
    </div>

    <!-- Asset Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">

      <!-- Search and Filter -->
      <div class="p-5 border-b border-gray-100">
        <div class="flex flex-col lg:flex-row gap-3 justify-between">
          <div class="relative w-full lg:max-w-sm">
            <Search class="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search asset name, code, brand..."
              class="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div class="flex flex-wrap gap-3">
            <select
              v-model="selectedCategory"
              class="px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option v-for="cat in categoryOptions" :key="cat" :value="cat">
                {{ cat === "All" ? "All Categories" : cat }}
              </option>
            </select>

            <select
              v-model="selectedStatus"
              class="px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Status</option>
              <option value="Available">Available</option>
              <option value="Assigned">Assigned</option>
              <option value="Under Maintenance">Under Maintenance</option>
              <option value="Disposed">Disposed</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th class="px-5 py-4 whitespace-nowrap">Asset Code</th>
              <th class="px-5 py-4 whitespace-nowrap">Asset Name</th>
              <th class="px-5 py-4 whitespace-nowrap">Category</th>
              <th class="px-5 py-4 whitespace-nowrap">Brand</th>
              <th class="px-5 py-4 whitespace-nowrap">Assigned To</th>
              <th class="px-5 py-4 whitespace-nowrap">Purchase Date</th>
              <th class="px-5 py-4 whitespace-nowrap">Status</th>
              <th class="px-5 py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="asset in paginatedAssets"
              :key="asset.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-4 font-medium text-blue-600 whitespace-nowrap">{{ asset.code }}</td>
              <td class="px-5 py-4 font-medium text-gray-800 whitespace-nowrap">{{ asset.name }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ asset.category }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ asset.brand }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ asset.assignedTo }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ asset.purchaseDate }}</td>

              <td class="px-5 py-4">
                <span
                  :class="getStatusClass(asset.status)"
                  class="px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap"
                >
                  {{ asset.status }}
                </span>
              </td>

              <td class="px-5 py-4">
                <div class="flex items-center justify-center gap-2">
                  <button
                    @click="viewAsset(asset.id)"
                    title="View"
                    class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Eye class="w-4 h-4" />
                  </button>

                  <template v-if="canManage">
                    <button
                      @click="editAsset(asset.id)"
                      title="Edit"
                      class="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                    >
                      <Pencil class="w-4 h-4" />
                    </button>

                    <button
                      @click="deleteAsset(asset)"
                      :disabled="deletingId === asset.id"
                      title="Delete"
                      class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </template>
                </div>
              </td>
            </tr>

            <tr v-if="loading">
              <td colspan="8" class="text-center py-12 text-gray-500">Loading assets...</td>
            </tr>

            <tr v-else-if="paginatedAssets.length === 0">
              <td colspan="8" class="text-center py-12 text-gray-500">No assets found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex flex-col sm:flex-row justify-between items-center gap-3 px-5 py-4 border-t border-gray-100">
        <p class="text-sm text-gray-500">
          Showing
          {{ filteredAssets.length ? (currentPage - 1) * perPage + 1 : 0 }}
          to
          {{ Math.min(currentPage * perPage, filteredAssets.length) }}
          of {{ filteredAssets.length }} assets
        </p>

        <div class="flex gap-2">
          <button
            @click="currentPage--"
            :disabled="currentPage === 1"
            class="px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <button
            @click="currentPage++"
            :disabled="currentPage >= totalPages || totalPages === 0"
            class="px-3 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>