<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Search, Eye, Pencil, Trash2, Package, AlertTriangle } from "lucide-vue-next";
import { assetsApi } from "@/api/asset_list";
import { assetCategoryApi } from "@/api/asset_category";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const canManage = computed(() => auth.hasPermission("manage assets"));

const STATUSES = ["Available", "Assigned", "Under Maintenance", "Disposed"];

// Normalize for comparison: lowercase, trimmed, separators unified
const normalizeStatus = (s) =>
  String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_\s-]+/g, " ");

// Data
const assets = ref([]);
const categories = ref([]);
const loading = ref(false);
const pageError = ref("");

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

// Search, filters, pagination
const searchQuery = ref("");
const selectedStatus = ref("All");
const selectedCategory = ref("All");
const currentPage = ref(1);
const perPage = 5;

const categoryOptions = computed(() => [
  "All",
  ...categories.value.map((c) => c.name).filter(Boolean),
]);

const filteredAssets = computed(() => {
  const keyword = searchQuery.value.trim().toLowerCase();
  const status = normalizeStatus(selectedStatus.value);

  return assets.value.filter((a) => {
    const matchesSearch =
      !keyword ||
      [a.code, a.name, a.location, a.assignedTo]
        .map((v) => String(v ?? "").toLowerCase())
        .some((v) => v.includes(keyword));

    const matchesStatus =
      selectedStatus.value === "All" || normalizeStatus(a.status) === status;

    const matchesCategory =
      selectedCategory.value === "All" || a.category === selectedCategory.value;

    return matchesSearch && matchesStatus && matchesCategory;
  });
});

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
const countByStatus = (label) =>
  computed(
    () => assets.value.filter((a) => normalizeStatus(a.status) === normalizeStatus(label)).length
  );
const assignedAssets = countByStatus("Assigned");
const availableAssets = countByStatus("Available");
const maintenanceAssets = countByStatus("Under Maintenance");

function getStatusClass(status) {
  const styles = {
    assigned: "bg-blue-50 text-blue-700",
    available: "bg-green-50 text-green-700",
    "under maintenance": "bg-amber-50 text-amber-700",
    disposed: "bg-gray-100 text-gray-600",
  };
  return styles[normalizeStatus(status)] || "bg-gray-100 text-gray-600";
}

const inputClass =
  "px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white";

// Delete confirmation popup
const deleteTarget = ref(null);
const deleting = ref(false);
const deleteError = ref("");

function askDelete(asset) {
  deleteError.value = "";
  deleteTarget.value = asset;
}

function cancelDelete() {
  if (deleting.value) return;
  deleteTarget.value = null;
  deleteError.value = "";
}

function addAsset() {
  router.push({ name: "add-assets" });
}
async function confirmDelete() {
  const asset = deleteTarget.value;
  if (!asset) return;

  deleting.value = true;
  deleteError.value = "";
  try {
    await assetsApi.remove(asset.id);
    deleteTarget.value = null;
    await loadAssets();
  } catch (e) {
    deleteError.value = e.message;
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="w-full min-w-0 space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Asset List</h1>
      <p class="text-sm text-gray-500 mt-1">Manage and monitor all company assets.</p>
    </div>

    <p v-if="pageError" class="text-sm text-red-600">{{ pageError }}</p>

    <!-- Summary cards -->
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

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <!-- Search and filters -->
      <div class="p-5 border-b border-gray-100">
        <div class="flex flex-col lg:flex-row gap-3 justify-between">
          <div class="relative w-full lg:max-w-sm">
            <Search class="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search asset name, code, location..."
              class="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div class="flex flex-wrap gap-3">
            <select v-model="selectedCategory" :class="inputClass">
              <option v-for="cat in categoryOptions" :key="cat" :value="cat">
                {{ cat === "All" ? "All Categories" : cat }}
              </option>
            </select>

            <select v-model="selectedStatus" :class="inputClass">
              <option value="All">All Status</option>
              <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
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
              <th class="px-5 py-4 whitespace-nowrap">Assigned To</th>
              <th class="px-5 py-4 whitespace-nowrap">Location</th>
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
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ asset.assignedTo }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ asset.location }}</td>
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
                  <RouterLink
                    :to="`/assets/${asset.id}`"
                    title="View"
                    class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Eye class="w-4 h-4" />
                  </RouterLink>

                  <template v-if="canManage">
                    <RouterLink
                      :to="`/assets/${asset.id}/edit`"
                      title="Edit"
                      class="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                    >
                      <Pencil class="w-4 h-4" />
                    </RouterLink>

                    <button
                      @click="askDelete(asset)"
                      title="Delete"
                      class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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

    <!-- Delete confirmation popup -->
    <div
      v-if="deleteTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="cancelDelete"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        class="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
      >
        <div class="flex items-start gap-4">
          <div class="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle class="w-5 h-5 text-red-600" />
          </div>
          <div class="flex-1">
            <h2 id="delete-dialog-title" class="text-lg font-semibold text-gray-800">
              Delete asset?
            </h2>
            <p class="text-sm text-gray-500 mt-1">
              You are about to delete
              <span class="font-medium text-gray-800">{{ deleteTarget.name || deleteTarget.code }}</span>.
              This action cannot be undone.
            </p>
          </div>
        </div>

        <p v-if="deleteError" class="text-sm text-red-600 mt-4">{{ deleteError }}</p>

        <div class="flex justify-end gap-3 mt-6">
          <button
            type="button"
            @click="cancelDelete"
            :disabled="deleting"
            class="px-4 py-2.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="confirmDelete"
            :disabled="deleting"
            class="px-4 py-2.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-40"
          >
            {{ deleting ? "Deleting..." : "Delete" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>