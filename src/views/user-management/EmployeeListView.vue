<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { Plus, Search, Pencil, Trash2, Users, Briefcase, Building2, X } from "lucide-vue-next";
import { employeeApi, occupationApi } from "@/api/employee";
import { departmentApi } from "@/api/department";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const canManage = computed(() => auth.hasPermission("manage employees"));

// Base URL for uploaded files (matches Laravel's /storage link)
const STORAGE_BASE = "http://127.0.0.1:8000/storage/";

// Photo limits (must match the backend: max:5120 KB)
const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const genderOptions = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];

// Must match the values of the backend Roles enum
const roleOptions = [
  { value: "super_admin", label: "Super Admin" },
  { value: "it_manager", label: "IT Manager" },
  { value: "finance_manager", label: "Finance Manager" },
  { value: "hr_manager", label: "HR Manager" },
  { value: "risk_manager", label: "Risk Manager" },
  { value: "audit_manager", label: "Audit Manager" },
  { value: "employee", label: "Employee" },
];

// Must match the backend Status values
const statusOptions = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "terminated", label: "Terminated" },
];

// Data
const employees = ref([]);
const departments = ref([]);
const occupations = ref([]);
const loading = ref(false);
const pageError = ref("");   // errors from the employee list
const lookupError = ref(""); // errors from departments and occupations

// Filters
const searchQuery = ref("");
const departmentFilter = ref("All");

// Add / Edit modal
const showModal = ref(false);
const editingId = ref(null);
const saving = ref(false);
const formError = ref("");

const emptyForm = () => ({
  firstname: "",
  lastname: "",
  email: "",
  phone: "",
  departmentId: "",
  occupationId: "",
  gender: "",
  birthdate: "",
  joinDate: "",
  role: "",
  status: "active",
  username: "",
  password: "",
});
const form = ref(emptyForm());

// Photo upload state
const photoFile = ref(null);
const photoPreview = ref("");
const existingPhotoUrl = ref("");
const photoError = ref("");

// Delete popup
const deleteTarget = ref(null);
const deleting = ref(false);
const deleteError = ref("");

async function load() {
  loading.value = true;
  pageError.value = "";
  try {
    employees.value = await employeeApi.list();
  } catch (e) {
    pageError.value = e.message;
  } finally {
    loading.value = false;
  }
}

// Each lookup loads separately, so one failure doesn't block the other
async function loadLookups() {
  const errors = [];

  try {
    const list = await departmentApi.list();
    departments.value = list.map((d) => ({ id: d.id, name: d.name }));
  } catch (e) {
    errors.push(`Departments: ${e.message}`);
  }

  try {
    occupations.value = await occupationApi.list();
  } catch (e) {
    errors.push(`Occupations: ${e.message}`);
  }

  lookupError.value = errors.join("\n");
}

onMounted(() => {
  load();
  loadLookups();
  window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  resetPhoto();
});

function onKeydown(event) {
  if (event.key !== "Escape") return;
  if (deleteTarget.value) closeDelete();
  else if (showModal.value) closeModal();
}

// Summary cards
const stats = computed(() => ({
  total: employees.value.length,
  departments: departments.value.length,
  occupations: occupations.value.length,
}));

// Filtered rows
const visibleEmployees = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();

  return employees.value.filter((e) => {
    const matchesSearch =
      !q ||
      [e.name, e.email, e.username, e.department, e.occupation].some((v) =>
        String(v ?? "").toLowerCase().includes(q)
      );
    const matchesDept =
      departmentFilter.value === "All" || String(e.departmentId) === departmentFilter.value;
    return matchesSearch && matchesDept;
  });
});

const initials = (name) =>
  String(name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    : "-";

// Photo actions
function resetPhoto() {
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value);
  photoFile.value = null;
  photoPreview.value = "";
  existingPhotoUrl.value = "";
  photoError.value = "";
}

function onPhotoChange(event) {
  const file = event.target.files?.[0];
  photoError.value = "";

  if (!file) {
    if (photoPreview.value) URL.revokeObjectURL(photoPreview.value);
    photoFile.value = null;
    photoPreview.value = "";
    return;
  }
  if (!PHOTO_TYPES.includes(file.type)) {
    photoError.value = "Photo must be a JPG, PNG, WEBP, or GIF image.";
    event.target.value = "";
    return;
  }
  if (file.size > PHOTO_MAX_BYTES) {
    photoError.value = "Photo must be 5 MB or smaller.";
    event.target.value = "";
    return;
  }

  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value);
  photoFile.value = file;
  photoPreview.value = URL.createObjectURL(file);
}

// Add / Edit actions
function openCreate() {
  editingId.value = null;
  form.value = emptyForm();
  formError.value = "";
  resetPhoto();
  // Retry lookups if they failed earlier
  if (!occupations.value.length || !departments.value.length) loadLookups();
  showModal.value = true;
}

function openEdit(e) {
  editingId.value = e.id;
  form.value = {
    firstname: e.firstName,
    lastname: e.lastName,
    email: e.email,
    phone: e.phone,
    departmentId: e.departmentId ? String(e.departmentId) : "",
    occupationId: e.occupationId ? String(e.occupationId) : "",
    gender: e.gender,
    birthdate: e.birthdate,
    joinDate: e.joinDate,
    role: e.role,
    status: e.status || "active",
    username: e.username,
    password: "",
  };
  formError.value = "";
  resetPhoto();
  existingPhotoUrl.value = e.photoPath ? STORAGE_BASE + e.photoPath : "";
  if (!occupations.value.length || !departments.value.length) loadLookups();
  showModal.value = true;
}

function closeModal() {
  resetPhoto();
  showModal.value = false;
}

async function save() {
  const firstname = form.value.firstname.trim();
  const lastname = form.value.lastname.trim();
  const email = form.value.email.trim();

  if (!firstname || !lastname || !email) {
    formError.value = "First name, last name, and email are required.";
    return;
  }
  if (!form.value.departmentId) {
    formError.value = "Please select a department.";
    return;
  }
  if (!form.value.gender) {
    formError.value = "Please select a gender.";
    return;
  }
  if (!form.value.joinDate) {
    formError.value = "Please select a join date.";
    return;
  }
  if (!form.value.role) {
    formError.value = "Please select a role.";
    return;
  }
  if (!form.value.status) {
    formError.value = "Please select a status.";
    return;
  }
  if (!editingId.value && form.value.password.length < 8) {
    formError.value = "Password must be at least 8 characters.";
    return;
  }

  // Multipart body so the photo file can be sent with the fields.
  // Empty optional values are sent as "" so clearing a field on edit reaches the server;
  // Laravel converts empty strings to null.
  const formData = new FormData();
  formData.append("firstname", firstname);
  formData.append("lastname", lastname);
  formData.append("email", email);
  formData.append("departmentId", form.value.departmentId);
  formData.append("gender", form.value.gender);
  formData.append("joined_date", form.value.joinDate);
  formData.append("role", form.value.role);
  formData.append("Status", form.value.status);
  formData.append("phone", form.value.phone.trim());
  formData.append("occupation_id", form.value.occupationId);
  formData.append("birthdate", form.value.birthdate);
  formData.append("username", form.value.username.trim());

  // Password is only sent when creating a user
  if (!editingId.value) {
    formData.append("password", form.value.password);
  }
  if (photoFile.value) {
    formData.append("photo", photoFile.value);
  }

  saving.value = true;
  formError.value = "";
  try {
    if (editingId.value) {
      await employeeApi.update(editingId.value, formData);
    } else {
      await employeeApi.create(formData);
    }
    showModal.value = false;
    resetPhoto();
    await load();
  } catch (e) {
    formError.value = e.message;
  } finally {
    saving.value = false;
  }
}

// Delete popup actions
function openDelete(e) {
  deleteError.value = "";
  deleteTarget.value = e;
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
    await employeeApi.remove(deleteTarget.value.id);
    deleteTarget.value = null;
    await load();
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
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Employee Management</h1>
        <p class="text-sm text-gray-500 mt-1">Manage employee accounts and details.</p>
      </div>

      <button
        v-if="canManage"
        @click="openCreate"
        class="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
      >
        <Plus class="w-4 h-4" />
        Create Employee
      </button>
    </div>

    <p v-if="pageError" class="text-sm text-red-600 whitespace-pre-line">{{ pageError }}</p>
    <p v-if="lookupError" class="text-sm text-amber-700 whitespace-pre-line">{{ lookupError }}</p>

    <!-- Summary cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          <Users class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ stats.total }}</p>
          <p class="text-xs text-gray-500">Total Employees</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
          <Building2 class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ stats.departments }}</p>
          <p class="text-xs text-gray-500">Departments</p>
        </div>
      </div>

      <div class="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-4">
        <div class="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
          <Briefcase class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">{{ stats.occupations }}</p>
          <p class="text-xs text-gray-500">Occupations</p>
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
            placeholder="Search employees..."
            class="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <select
          v-model="departmentFilter"
          class="px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="All">All Departments</option>
          <option v-for="d in departments" :key="d.id" :value="String(d.id)">{{ d.name }}</option>
        </select>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th class="px-5 py-4 whitespace-nowrap">Name</th>
              <th class="px-5 py-4 whitespace-nowrap">Department</th>
              <th class="px-5 py-4 whitespace-nowrap">Occupation</th>
              <th class="px-5 py-4 whitespace-nowrap">Gender</th>
              <th class="px-5 py-4 whitespace-nowrap">Username</th>
              <th class="px-5 py-4 whitespace-nowrap">Status</th>
              <th class="px-5 py-4 whitespace-nowrap">Joined</th>
              <th class="px-5 py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="e in visibleEmployees"
              :key="e.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                  <img
                    v-if="e.photoPath"
                    :src="STORAGE_BASE + e.photoPath"
                    :alt="e.name"
                    class="w-9 h-9 rounded-full object-cover"
                  />
                  <div
                    v-else
                    class="w-9 h-9 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold flex items-center justify-center"
                  >
                    {{ initials(e.name) }}
                  </div>
                  <div>
                    <p class="font-medium text-gray-800">{{ e.name }}</p>
                    <p class="text-xs text-gray-400">{{ e.email }}</p>
                  </div>
                </div>
              </td>

              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ e.department }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ e.occupation }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap capitalize">{{ e.gender || "-" }}</td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ e.username || "-" }}</td>
              <td class="px-5 py-4 whitespace-nowrap">
                <span
                  :class="{
                    'bg-green-50 text-green-700': e.status === 'active',
                    'bg-gray-100 text-gray-600': e.status === 'inactive',
                    'bg-red-50 text-red-700': e.status === 'terminated',
                  }"
                  class="px-2 py-0.5 text-xs font-medium rounded-full capitalize"
                >
                  {{ e.status || "-" }}
                </span>
              </td>
              <td class="px-5 py-4 text-gray-600 whitespace-nowrap">{{ formatDate(e.joinedAt) }}</td>

              <td class="px-5 py-4">
                <div v-if="canManage" class="flex items-center justify-center gap-2">
                  <button
                    @click="openEdit(e)"
                    title="Edit"
                    class="p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <Pencil class="w-4 h-4" />
                  </button>
                  <button
                    @click="openDelete(e)"
                    title="Delete"
                    class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="loading">
              <td colspan="8" class="text-center py-12 text-gray-500">Loading employees...</td>
            </tr>

            <tr v-else-if="visibleEmployees.length === 0">
              <td colspan="8" class="text-center py-12 text-gray-500">No employees found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="px-5 py-4 border-t border-gray-100 text-sm text-gray-500">
        Showing {{ visibleEmployees.length }} of {{ employees.length }} employees
      </div>
    </div>

    <!-- Add / Edit modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      @click.self="closeModal"
    >
      <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

        <div class="flex items-start justify-between px-6 pt-6 pb-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-800">
              {{ editingId ? "Edit Employee" : "Create Employee" }}
            </h3>
            <p class="text-sm text-gray-500 mt-1">
              {{ editingId ? "Update this employee's details." : "Add a new employee to your organization." }}
            </p>
          </div>
          <button @click="closeModal" class="p-1 text-gray-400 hover:text-gray-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form class="px-6 pb-6 space-y-5" @submit.prevent="save">

          <!-- Name -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
              <input
                v-model="form.firstname"
                type="text"
                maxlength="100"
                placeholder="e.g. John"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
              <input
                v-model="form.lastname"
                type="text"
                maxlength="100"
                placeholder="e.g. Doe"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <!-- Email and phone -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input
                v-model="form.email"
                type="email"
                placeholder="name@company.com"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                v-model="form.phone"
                type="text"
                maxlength="20"
                placeholder="012345678"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <!-- Department and occupation -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Department *</label>
              <select
                v-model="form.departmentId"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">{{ departments.length ? "Select department" : "No departments" }}</option>
                <option v-for="d in departments" :key="d.id" :value="String(d.id)">{{ d.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
              <select
                v-model="form.occupationId"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">{{ occupations.length ? "Select occupation" : "No occupations" }}</option>
                <option v-for="o in occupations" :key="o.id" :value="String(o.id)">{{ o.name }}</option>
              </select>
            </div>
          </div>

          <!-- Gender and birthdate -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
              <select
                v-model="form.gender"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select gender</option>
                <option v-for="g in genderOptions" :key="g.value" :value="g.value">{{ g.label }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Birthdate</label>
              <input
                v-model="form.birthdate"
                type="date"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <!-- Join date and role -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Join Date *</label>
              <input
                v-model="form.joinDate"
                type="date"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Role *</label>
              <select
                v-model="form.role"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select role</option>
                <option v-for="r in roleOptions" :key="r.value" :value="r.value">{{ r.label }}</option>
              </select>
            </div>
          </div>

          <!-- Status -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Status *</label>
            <div class="flex items-center gap-5">
              <label
                v-for="s in statusOptions"
                :key="s.value"
                class="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
              >
                <input v-model="form.status" type="radio" :value="s.value" class="accent-blue-600" />
                {{ s.label }}
              </label>
            </div>
          </div>

          <!-- Account -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                v-model="form.username"
                type="text"
                maxlength="255"
                placeholder="e.g. johndoe"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div v-if="!editingId">
              <label class="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <input
                v-model="form.password"
                type="password"
                minlength="8"
                placeholder="At least 8 characters"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <!-- Photo upload -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Photo</label>
            <div class="flex items-center gap-4">
              <img
                v-if="photoPreview || existingPhotoUrl"
                :src="photoPreview || existingPhotoUrl"
                alt="Employee photo"
                class="w-14 h-14 rounded-full object-cover border border-gray-200"
              />
              <div
                v-else
                class="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center"
              >
                <Users class="w-6 h-6" />
              </div>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                @change="onPhotoChange"
                class="text-sm text-gray-600 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100"
              />
            </div>
            <p v-if="photoError" class="mt-1 text-sm text-red-600">{{ photoError }}</p>
            <p v-else class="mt-1 text-xs text-gray-400">JPG, PNG, WEBP, or GIF, up to 5 MB.</p>
          </div>

          <p v-if="lookupError" class="text-sm text-amber-700 whitespace-pre-line">{{ lookupError }}</p>
          <p v-if="formError" class="text-sm text-red-600 whitespace-pre-line">{{ formError }}</p>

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
              class="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
            >
              {{ saving ? "Saving..." : editingId ? "Save Changes" : "Create Employee" }}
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
            <h3 class="text-lg font-semibold text-gray-800">Delete employee</h3>
            <p class="mt-1 text-sm text-gray-600">
              Delete "{{ deleteTarget.name }}"? This cannot be undone.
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