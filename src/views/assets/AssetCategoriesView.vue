<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { Plus, Pencil, Trash2, Tag, X } from "lucide-vue-next";
import { useRouter } from "vue-router";
import { assetCategoryApi } from "@/api/asset_category";
import { useAuthStore } from "@/stores/auth";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const auth = useAuthStore();
const router = useRouter();
const canManage = computed(() => auth.hasPermission("manage categories"));

// Full class strings so Tailwind can detect them
const palette = [
  { icon: "bg-blue-50 text-blue-600", value: "text-blue-600", bar: "bg-blue-600" },
  { icon: "bg-purple-50 text-purple-600", value: "text-purple-600", bar: "bg-purple-600" },
  { icon: "bg-green-50 text-green-600", value: "text-green-600", bar: "bg-green-600" },
  { icon: "bg-orange-50 text-orange-600", value: "text-orange-600", bar: "bg-orange-600" },
  { icon: "bg-cyan-50 text-cyan-600", value: "text-cyan-600", bar: "bg-cyan-600" },
  { icon: "bg-red-50 text-red-600", value: "text-red-600", bar: "bg-red-600" },
];

const categories = ref([]);
const loading = ref(false);
const pageError = ref("");
const saving = ref(false);

// Largest count, used to scale the progress bars
const maxCount = computed(() =>
  Math.max(1, ...categories.value.map((c) => c.count))
);

function barWidth(category) {
  return `${(category.count / maxCount.value) * 100}%`;
}

// Color is tied to the id, so it stays the same after other categories change
function colorOf(category) {
  return palette[(category.id - 1) % palette.length];
}

async function loadCategories() {
  loading.value = true;
  pageError.value = "";
  try {
    categories.value = await assetCategoryApi.list();
  } catch (e) {
    pageError.value = e.message;
  } finally {
    loading.value = false;
  }
}

// Add / Edit modal state
const showModal = ref(false);
const editingId = ref(null);
const form = ref({ name: "", code: "" });
const formError = ref("");

const isEditing = computed(() => editingId.value !== null);

function openCreate() {
  editingId.value = null;
  form.value = { name: "", code: "" };
  formError.value = "";
  showModal.value = true;
}

function openEdit(category) {
  editingId.value = category.id;
  form.value = { name: category.name, code: category.code ?? "" };
  formError.value = "";
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

// Delete popup state
const deleteTarget = ref(null);
const deleting = ref(false);
const deleteError = ref("");

function deleteCategory(category) {
  deleteError.value = "";
  deleteTarget.value = category;
}

function closeDeleteModal() {
  if (deleting.value) return;
  deleteTarget.value = null;
}

async function confirmDelete() {
  const category = deleteTarget.value;
  if (!category || category.count > 0) return;

  deleting.value = true;
  deleteError.value = "";
  try {
    await assetCategoryApi.remove(category.id);
    deleteTarget.value = null;
    await loadCategories();
  } catch (e) {
    deleteError.value = e.message;
  } finally {
    deleting.value = false;
  }
}

// Escape closes whichever popup is open
function onKeydown(event) {
  if (event.key !== "Escape") return;
  if (showModal.value) closeModal();
  if (deleteTarget.value) closeDeleteModal();
}

onMounted(() => {
  loadCategories();
  window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => window.removeEventListener("keydown", onKeydown));

async function saveCategory() {
  const name = form.value.name.trim();
  const code = form.value.code.trim().toUpperCase();

  if (!name) {
    formError.value = "Category name is required.";
    return;
  }

  saving.value = true;
  formError.value = "";
  try {
    const payload = { name, code: code || null };
    if (isEditing.value) {
      await assetCategoryApi.update(editingId.value, payload);
    } else {
      await assetCategoryApi.create(payload);
    }
    closeModal();
    await loadCategories();
  } catch (e) {
    // Server validation errors (such as a duplicate code) show here
    formError.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="w-full min-w-0 space-y-6">

    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Asset Categories</h1>
        <p class="text-sm text-gray-500 mt-1">
          Manage asset classification categories.
        </p>
      </div>

      <button
        v-if="canManage"
        @click="openCreate"
        class="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
      >
        <Plus class="w-4 h-4" />
        Add Category
      </button>
    </div>

    <p v-if="pageError" class="text-sm text-red-600">{{ pageError }}</p>

    <!-- Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">
      <div
        v-for="category in categories"
        :key="category.id"
        class="bg-white rounded-xl border border-gray-200 p-5 flex flex-col"
      >
        <div class="flex items-start justify-between">
          <span
            :class="colorOf(category).icon"
            class="w-10 h-10 rounded-lg flex items-center justify-center"
          >
            <Tag class="w-5 h-5" />
          </span>

          <div v-if="canManage" class="flex gap-1">
            <button
              @click="openEdit(category)"
              title="Edit"
              class="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
            >
              <Pencil class="w-4 h-4" />
            </button>
            <button
              @click="deleteCategory(category)"
              title="Delete"
              class="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>

        <h2 class="mt-4 text-sm font-semibold text-gray-800">{{ category.name }}</h2>
        <p class="text-xs font-mono text-gray-400">Code: {{ category.code ?? "-" }}</p>

        <div class="mt-4">
          <p :class="colorOf(category).value" class="text-2xl font-bold">
            {{ category.count }}
          </p>
          <p class="text-xs text-gray-400">assets</p>
        </div>

        <div class="mt-3 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <div
            :class="colorOf(category).bar"
            :style="{ width: barWidth(category) }"
            class="h-full rounded-full transition-all"
          />
        </div>
      </div>

      <p
        v-if="!loading && categories.length === 0"
        class="col-span-full text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200"
      >
        No categories yet. Add one to get started.
      </p>
    </div>

    <!-- Add / Edit modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="closeModal"
    >
      <div class="w-full max-w-md bg-white rounded-xl shadow-lg">
        <div class="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 class="text-lg font-semibold text-gray-800">
            {{ isEditing ? "Edit Category" : "Add Category" }}
          </h3>
          <button @click="closeModal" class="p-1 text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form class="p-5 space-y-4" @submit.prevent="saveCategory">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              v-model="form.name"
              type="text"
              placeholder="e.g. IT Equipment"
              class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Code</label>
            <input
              v-model="form.code"
              type="text"
              maxlength="4"
              placeholder="e.g. IT"
              class="w-full px-3 py-2.5 text-sm uppercase border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p class="mt-1 text-xs text-gray-400">Optional</p>
          </div>

          <p v-if="formError" class="text-sm text-red-600">{{ formError }}</p>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
            >
              {{ isEditing ? "Save Changes" : "Add Category" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete confirmation popup -->
    <div
      v-if="deleteTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="closeDeleteModal"
    >
      <div class="w-full max-w-sm bg-white rounded-xl shadow-lg p-6">
        <div class="flex items-start gap-4">
          <span
            :class="deleteTarget.count > 0 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'"
            class="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
          >
            <Trash2 class="w-5 h-5" />
          </span>

          <div>
            <h3 class="text-lg font-semibold text-gray-800">
              {{ deleteTarget.count > 0 ? "Cannot delete category" : "Delete category" }}
            </h3>
            <p v-if="deleteTarget.count > 0" class="mt-1 text-sm text-gray-600">
              "{{ deleteTarget.name }}" has {{ deleteTarget.count }} assets. Reassign or remove them before deleting.
            </p>
            <p v-else class="mt-1 text-sm text-gray-600">
              Delete the "{{ deleteTarget.name }}" category? This cannot be undone.
            </p>
            <p v-if="deleteError" class="mt-2 text-sm text-red-600">{{ deleteError }}</p>
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-6">
          <button
            v-if="deleteTarget.count > 0"
            type="button"
            @click="closeDeleteModal"
            class="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded-lg text-sm font-medium"
          >
            OK
          </button>

          <template v-else>
            <button
              type="button"
              @click="closeDeleteModal"
              :disabled="deleting"
              class="px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="confirmDelete"
              :disabled="deleting"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
            >
              {{ deleting ? "Deleting..." : "Delete" }}
            </button>
          </template>
        </div>
      </div>
    </div>

  </div>
</template>