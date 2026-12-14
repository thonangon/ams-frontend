<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { Plus, Search, Eye, Pencil, Trash2, Building2, Layers, X } from "lucide-vue-next";
import { departmentApi, organizationApi } from "@/api/department";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const canManage = computed(() => auth.hasPermission("manage departments"));

const DEFAULT_ORGANIZATION_NAME = "Head Office";
const HEAD_OFFICE_ID = 1; // replace with the id from data.item.id of the Head Office you created

// Data
const departments = ref([]);
const organizations = ref([]);
const loading = ref(false);
const pageError = ref("");

// Filters
const searchQuery = ref("");
const selectedOrganization = ref("All");
const sortBy = ref("name");

// Add / Edit modal
const showModal = ref(false);
const editingId = ref(null);
const saving = ref(false);
const formError = ref("");
const logoColors = ["#2563eb", "#7c3aed", "#16a34a", "#ea580c", "#0891b2", "#dc2626"];

// View detail modal
const viewTarget = ref(null);

// Delete popup
const deleteTarget = ref(null);
const deleting = ref(false);
const deleteError = ref("");

function emptyForm() {
  return {
    name: "",
    code: "",
    organization_id: "",
    description: "",
    color: logoColors[0],
  };
}

const form = ref(emptyForm());

// New departments always go to Head Office
function defaultOrganizationId() {
  return String(HEAD_OFFICE_ID);
}

// Shows the selected organization's name; new departments show Head Office
function currentOrganizationName() {
  const org = organizations.value.find(
    (o) => String(o.id) === String(form.value.organization_id)
  );
  return org?.name ?? DEFAULT_ORGANIZATION_NAME;
}

async function load() {
  loading.value = true;
  pageError.value = "";
  try {
    departments.value = await departmentApi.list();
  } catch (e) {
    pageError.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function loadOrganizations() {
  try {
    organizations.value = await organizationApi.list();
  } catch (e) {
    pageError.value = `Could not load organizations: ${e.message}`;
  }
}

onMounted(() => {
  load();
  loadOrganizations();
  window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => window.removeEventListener("keydown", onKeydown));

// Escape closes the topmost popup
function onKeydown(event) {
  if (event.key !== "Escape") return;
  if (deleteTarget.value) closeDelete();
  else if (viewTarget.value) closeView();
  else if (showModal.value) closeModal();
}

// Organization options for the filter dropdown
const organizationOptions = computed(() => [
  { id: "All", name: "All Organizations" },
  ...organizations.value.map((o) => ({ id: String(o.id), name: o.name })),
]);

// Filtered and sorted rows
const visibleDepartments = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  const rows = departments.value.filter((d) => {
    const matchesSearch =
      !q ||
      [d.name, d.code, d.organization].some((v) =>
        String(v ?? "").toLowerCase().includes(q)
      );
    const matchesOrg =
      selectedOrganization.value === "All" ||
      String(d.organizationId) === selectedOrganization.value;
    return matchesSearch && matchesOrg;
  });

  return [...rows].sort((a, b) => {
    if (sortBy.value === "members") return b.members - a.members;
    return a.name.localeCompare(b.name);
  });
});

// Summary cards
const stats = computed(() => ({
  total: departments.value.length,
  organizations: new Set(departments.value.map((d) => d.organizationId)).size,
  headcount: departments.value.reduce((sum, d) => sum + d.members, 0),
}));

const initials = (name) =>
  String(name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

const formatBudget = (value) =>
  value ? `$${Number(value).toLocaleString("en-US")}` : "-";

// Add / Edit actions
function openCreate() {
  editingId.value = null;
  form.value = { ...emptyForm(), organization_id: defaultOrganizationId() };
  formError.value = "";
  showModal.value = true;
}

function openEdit(d) {
  closeView();
  editingId.value = d.id;
  form.value = {
    name: d.name,
    code: d.code,
    organization_id: d.organizationId ? String(d.organizationId) : "",
    description: d.description ?? "",
    color: logoColors[0],
  };
  formError.value = "";
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

// View detail actions
function openView(d) {
  viewTarget.value = d;
}

function closeView() {
  viewTarget.value = null;
}

// Delete popup actions
function openDelete(d) {
  deleteError.value = "";
  deleteTarget.value = d;
}

function closeDelete() {
  if (deleting.value) return;
  deleteTarget.value = null;
}

async function confirmDelete() {
  if (!deleteTarget.value) return;

  deleting.value = true;
  deleteError.value = "";
  try {
    await departmentApi.remove(deleteTarget.value.id);
    deleteTarget.value = null;
    await load();
  } catch (e) {
    deleteError.value = e.message;
  } finally {
    deleting.value = false;
  }
}

async function save() {
  const name = form.value.name.trim();

  if (!name) {
    formError.value = "Department name is required.";
    return;
  }

  // New departments go to Head Office; edits keep their existing organization
  const organizationId = editingId.value
    ? form.value.organization_id
    : defaultOrganizationId();

  if (!organizationId) {
    formError.value = `"${DEFAULT_ORGANIZATION_NAME}" organization was not found.`;
    return;
  }

  // Blank code is sent as null so the server generates a unique one
  // (on edit, the server keeps the existing code)
  const payload = {
    Name: name,
    Code: form.value.code.trim().toUpperCase() || null,
    organization_id: Number(organizationId),
    description: form.value.description.trim() || null,
  };

  saving.value = true;
  formError.value = "";
  try {
    if (editingId.value) {
      await departmentApi.update(editingId.value, payload);
    } else {
      await departmentApi.create(payload);
    }
    showModal.value = false;
    await load();
  } catch (e) {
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
        <h1 class="text-2xl font-bold text-gray-800">Department Management</h1>
        <p class="text-sm text-gray-500 mt-1">
          Manage company departments and their organizations.
        </p>
      </div>

      <button
        v-if="canManage"
        @click="openCreate"
        class="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
      >
        <Plus class="w-4 h-4" />
        Add Department
      </button>
    </div>

    <p v-if="pageError" class="text-sm text-red-600 whitespace-pre-line">{{ pageError }}</p>

    <!-- Summary cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          <Building2 class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ stats.total }}</p>
          <p class="text-xs text-gray-500">Total Departments</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
          <Layers class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ stats.organizations }}</p>
          <p class="text-xs text-gray-500">Organizations</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
          <Building2 class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ stats.headcount }}</p>
          <p class="text-xs text-gray-500">Total Headcount</p>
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
            placeholder="Search departments..."
            class="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div class="flex flex-wrap gap-3">
          <select
            v-model="selectedOrganization"
            class="px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option v-for="o in organizationOptions" :key="o.id" :value="o.id">
              {{ o.name }}
            </option>
          </select>

          <select
            v-model="sortBy"
            class="px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="name">Sort by name</option>
            <option value="members">Sort by members</option>
          </select>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th class="px-5 py-4 whitespace-nowrap">Department Name</th>
              <th class="px-5 py-4 whitespace-nowrap">Organization</th>
              <th class="px-5 py-4 whitespace-nowrap">Total Members</th>
              <th class="px-5 py-4 whitespace-nowrap">Description</th>
              <th class="px-5 py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="d in visibleDepartments"
              :key="d.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold flex items-center justify-center">
                    {{ initials(d.name) }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-800">{{ d.name }}</p>
                    <p class="text-xs text-gray-400">{{ d.code }}</p>
                  </div>
                </div>
              </td>

              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ d.organization }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ d.members }} Members</td>
              <td class="px-5 py-4 text-gray-600 max-w-xs truncate">{{ d.description || "-" }}</td>

              <td class="px-5 py-4">
                <div class="flex items-center justify-center gap-2">
                  <button
                    @click="openView(d)"
                    title="View"
                    class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Eye class="w-4 h-4" />
                  </button>

                  <template v-if="canManage">
                    <button
                      @click="openEdit(d)"
                      title="Edit"
                      class="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                    >
                      <Pencil class="w-4 h-4" />
                    </button>

                    <button
                      @click="openDelete(d)"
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
              <td colspan="5" class="text-center py-12 text-gray-500">Loading departments...</td>
            </tr>

            <tr v-else-if="visibleDepartments.length === 0">
              <td colspan="5" class="text-center py-12 text-gray-500">No departments found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="px-5 py-4 border-t border-gray-100 text-sm text-gray-500">
        Showing {{ visibleDepartments.length }} of {{ departments.length }} departments
      </div>
    </div>

    <!-- View detail modal -->
    <div
      v-if="viewTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="closeView"
    >
      <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

        <!-- Header -->
        <div class="flex items-start justify-between px-6 pt-6 pb-4 border-b border-gray-100">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 text-sm font-semibold flex items-center justify-center">
              {{ initials(viewTarget.name) }}
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-800">{{ viewTarget.name }}</h3>
              <p class="text-xs text-gray-400">{{ viewTarget.code || "-" }}</p>
            </div>
          </div>
          <button @click="closeView" class="p-1 text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Details -->
        <div class="px-6 py-5 grid grid-cols-2 gap-x-6 gap-y-5">
          <div>
            <p class="text-xs text-gray-500 uppercase">Organization</p>
            <p class="text-sm font-medium text-gray-800 mt-1">{{ viewTarget.organization }}</p>
          </div>

          <div>
            <p class="text-xs text-gray-500 uppercase">Total Members</p>
            <p class="text-sm font-medium text-gray-800 mt-1">{{ viewTarget.members }}</p>
          </div>

          <div>
            <p class="text-xs text-gray-500 uppercase">Location</p>
            <p class="text-sm font-medium text-gray-800 mt-1">{{ viewTarget.location }}</p>
          </div>

          <div>
            <p class="text-xs text-gray-500 uppercase">Annual Budget</p>
            <p class="text-sm font-medium text-gray-800 mt-1">{{ formatBudget(viewTarget.budget) }}</p>
          </div>

          <div>
            <p class="text-xs text-gray-500 uppercase">Head</p>
            <p class="text-sm font-medium text-gray-800 mt-1">{{ viewTarget.head }}</p>
          </div>

          <div>
            <p class="text-xs text-gray-500 uppercase">Status</p>
            <span class="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-green-50 text-green-700">
              {{ viewTarget.status }}
            </span>
          </div>

          <div class="col-span-2">
            <p class="text-xs text-gray-500 uppercase">Description</p>
            <p class="text-sm text-gray-700 mt-1 whitespace-pre-line">
              {{ viewTarget.description || "No description." }}
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex justify-end gap-3 px-6 pb-6">
          <button
            type="button"
            @click="closeView"
            class="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
          <button
            v-if="canManage"
            type="button"
            @click="openEdit(viewTarget)"
            class="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
          >
            <Pencil class="w-4 h-4" />
            Edit
          </button>
        </div>
      </div>
    </div>

    <!-- Add / Edit modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="closeModal"
    >
      <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

        <!-- Modal header -->
        <div class="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-800">
              {{ editingId ? "Edit Department" : "Add Department" }}
            </h3>
            <p class="text-sm text-gray-500 mt-1">
              Create a new department and assign it to an organization.
            </p>
          </div>
          <button @click="closeModal" class="p-1 text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form class="px-6 pb-6 space-y-5" @submit.prevent="save">

          <!-- Logo preview and color -->
          <div class="flex items-center gap-4 p-3 border border-gray-200 rounded-xl">
            <div
              class="w-14 h-14 rounded-xl flex items-center justify-center text-white shrink-0"
              :style="{ backgroundColor: form.color }"
            >
              <Building2 class="w-6 h-6" />
            </div>

            <div class="flex-1">
              <p class="text-sm font-medium text-gray-700 mb-2">Department Logo</p>
              <div class="flex items-center gap-2">
                <button
                  v-for="c in logoColors"
                  :key="c"
                  type="button"
                  @click="form.color = c"
                  :style="{ backgroundColor: c }"
                  :class="form.color === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''"
                  class="w-5 h-5 rounded-full"
                  :aria-label="`Color ${c}`"
                />
              </div>
            </div>
          </div>

          <!-- Name and code -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Department Name</label>
              <input
                v-model="form.name"
                type="text"
                placeholder="e.g. Research & Development"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Department Code</label>
              <input
                v-model="form.code"
                type="text"
                maxlength="20"
                placeholder="e.g. RD-01 (auto if blank)"
                class="w-full px-3 py-2.5 text-sm uppercase border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <!-- Organization (fixed, no dropdown) -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Organization</label>
            <input
              :value="currentOrganizationName()"
              type="text"
              disabled
              class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
            />
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              v-model="form.description"
              rows="3"
              placeholder="Brief description of the department's responsibilities and mission..."
              class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <p v-if="formError" class="text-sm text-red-600 whitespace-pre-line">{{ formError }}</p>

          <!-- Footer -->
          <div class="flex justify-end gap-3 pt-2">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
            >
              <Plus class="w-4 h-4" />
              {{ editingId ? "Save Changes" : "Add Department" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete confirmation popup -->
    <div
      v-if="deleteTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="closeDelete"
    >
      <div class="w-full max-w-sm bg-white rounded-xl shadow-lg p-6">
        <div class="flex items-start gap-4">
          <span class="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <Trash2 class="w-5 h-5" />
          </span>

          <div>
            <h3 class="text-lg font-semibold text-gray-800">Delete department</h3>
            <p class="mt-1 text-sm text-gray-600">
              Delete the "{{ deleteTarget.name }}" department? This cannot be undone.
            </p>
            <p v-if="deleteError" class="mt-2 text-sm text-red-600 whitespace-pre-line">{{ deleteError }}</p>
          </div>
        </div>

        <div class="flex justify-end gap-2 mt-6">
          <button
            type="button"
            @click="closeDelete"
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
        </div>
      </div>
    </div>

  </div>
</template>