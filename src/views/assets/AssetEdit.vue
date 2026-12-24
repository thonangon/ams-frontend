<template>
  <div class="min-h-screen bg-[#f4f7fa] text-[#1e293b] font-medium antialiased font-[14px]">
    <div class="max-w-[1440px] mx-auto">
      <!-- Breadcrumb -->
      <nav class="flex items-center text-[11px] text-slate-500 mb-1.5 space-x-1.5">
        <RouterLink to="/dashboard" class="hover:text-slate-700 transition-colors">Dashboard</RouterLink>
        <span>/</span>
        <RouterLink to="/assets" class="hover:text-slate-700 transition-colors">Asset Management</RouterLink>
        <span>/</span>
        <RouterLink :to="`/assets/${assetId}`" class="hover:text-slate-700 transition-colors">Asset Details</RouterLink>
        <span>/</span>
        <span class="text-slate-800">Edit Asset</span>
      </nav>

      <!-- Page Header -->
      <div class="mb-6">
        <h1 class="text-xl text-slate-900 font-semibold tracking-tight">Edit Asset</h1>
        <p class="text-slate-500 mt-0.5">Update the details of this asset</p>
      </div>

      <p v-if="loading" class="text-slate-500">Loading asset...</p>

      <!-- Main Grid Layout -->
      <form
        v-else
        @submit.prevent="handleSave"
        class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-[14px]"
      >
        <div class="lg:col-span-9 space-y-5">
          <!-- Card 1: Basic Information -->
          <section class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-5">
            <h2 class="text-sm font-semibold text-slate-800 pb-3.5 mb-4 border-b border-slate-100">
              Basic Information
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-slate-700 mb-1.5">Asset Name *</label>
                <input
                  v-model="form.name"
                  type="text"
                  placeholder="e.g. Dell Laptop XPS 15"
                  maxlength="255"
                  required
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Asset Code *</label>
                <input
                  v-model="form.assetTag"
                  type="text"
                  placeholder="e.g. AST-IT-001"
                  maxlength="100"
                  required
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Category *</label>
                <div class="relative">
                  <select
                    v-model="form.assetCategoryId"
                    required
                    :disabled="catalogsLoading"
                    class="w-full h-9 pl-3 pr-8 bg-white border border-slate-200 rounded-md text-slate-700 appearance-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  >
                    <option value="">Select category</option>
                    <option v-for="category in categories" :key="category.id" :value="String(category.id)">
                      {{ category.name }}
                    </option>
                  </select>
                  <svg
                    class="w-4 h-4 text-slate-600 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Serial Number</label>
                <input
                  v-model="form.serialNumber"
                  type="text"
                  placeholder="e.g. SN-2024-001"
                  maxlength="100"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div class="md:col-span-2">
                <label class="block text-slate-700 mb-1.5">Description</label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  placeholder="Optional description of the asset"
                  class="w-full p-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-y"
                ></textarea>
              </div>
            </div>
          </section>

          <!-- Card 2: Purchase Information -->
          <section class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-5">
            <h2 class="text-sm font-semibold text-slate-800 pb-3.5 mb-4 border-b border-slate-100">
              Purchase Information
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-slate-700 mb-1.5">Purchase Date *</label>
                <input
                  v-model="form.purchaseDate"
                  type="date"
                  required
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Purchase Cost (USD) *</label>
                <input
                  v-model="form.purchaseCost"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Supplier</label>
                <input
                  v-model="form.supplier"
                  type="text"
                  maxlength="255"
                  placeholder="e.g. Dell Cambodia"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Invoice Number</label>
                <input
                  v-model="form.invoiceNumber"
                  type="text"
                  maxlength="100"
                  placeholder="e.g. INV-2024-001"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>
          </section>

          <!-- Card 3: Location -->
          <section class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-5">
            <h2 class="text-sm font-semibold text-slate-800 pb-3.5 mb-4 border-b border-slate-100">
              Location
            </h2>

            <div>
              <label class="block text-slate-700 mb-1.5">Current Location *</label>
              <div class="relative">
                <select
                  v-model="form.currentLocation"
                  required
                  :disabled="catalogsLoading"
                  class="w-full h-9 pl-3 pr-8 bg-white border border-slate-200 rounded-md text-slate-700 appearance-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                >
                  <option value="">Select location</option>
                  <option v-for="location in locations" :key="location.id" :value="String(location.id)">
                    {{ location.name || location.location_name }}
                  </option>
                </select>
                <svg
                  class="w-4 h-4 text-slate-600 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </section>

          <!-- Card 4: Warranty Information -->
          <section class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-5">
            <h2 class="text-sm font-semibold text-slate-800 pb-3.5 mb-4 border-b border-slate-100">
              Warranty Information
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-slate-700 mb-1.5">Warranty Provider</label>
                <input
                  v-model="form.warrantyProvider"
                  type="text"
                  placeholder="e.g. Dell Cambodia"
                  maxlength="255"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Warranty Start *</label>
                <input
                  v-model="form.warrantyStart"
                  type="date"
                  required
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Warranty End *</label>
                <input
                  v-model="form.warrantyEnd"
                  type="date"
                  required
                  :min="form.warrantyStart || undefined"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Policy Number</label>
                <input
                  v-model="form.warrantyPolicyNumber"
                  type="text"
                  maxlength="100"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div class="md:col-span-2">
                <label class="block text-slate-700 mb-1.5">Coverage Details</label>
                <textarea
                  v-model="form.warrantyCoverageDetails"
                  rows="2"
                  maxlength="1000"
                  class="w-full p-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-y"
                ></textarea>
              </div>
            </div>
          </section>

          <!-- Card 5: Depreciation -->
          <section class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-5">
            <h2 class="text-sm font-semibold text-slate-800 pb-3.5 mb-4 border-b border-slate-100">
              Depreciation
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-slate-700 mb-1.5">Salvage Value (USD)</label>
                <input
                  v-model="form.salvageValue"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 200.00"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block text-slate-700 mb-1.5">Depreciation Method</label>
                <input
                  v-model="form.depreciationMethod"
                  type="text"
                  readonly
                  class="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-md text-slate-700"
                />
              </div>
            </div>
          </section>
        </div>

        <!-- Right Column: Sticky Sidebar -->
        <aside class="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
          <!-- Progress Card -->
          <div class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-4">
            <div class="flex items-start space-x-2.5 mb-3.5">
              <div class="w-7 h-7 rounded-md bg-blue-50 flex items-center justify-center shrink-0 text-blue-600">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h3 class="text-slate-800 leading-tight">Asset Update</h3>
                <p class="text-[14px] text-slate-400 mt-0.5">Fill all required fields</p>
              </div>
            </div>

            <ul class="space-y-2.5">
              <li
                v-for="step in checklist"
                :key="step.label"
                class="flex items-center space-x-2 text-[14px]"
              >
                <span
                  class="w-3 h-3 rounded-full border flex items-center justify-center transition-colors"
                  :class="step.completed ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-slate-50'"
                >
                  <svg v-if="step.completed" class="w-2 h-2" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span :class="step.completed ? 'text-slate-700' : 'text-slate-400'">
                  {{ step.label }}
                </span>
              </li>
            </ul>
          </div>

          <!-- Required Fields Notice -->
          <div class="bg-[#eef4ff] rounded-lg border border-[#c7dcff] p-3.5 flex items-start space-x-2">
            <svg class="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h4 class="font-semibold text-blue-800 leading-tight">Required fields</h4>
              <p class="text-[14px] text-blue-600/90 mt-1 leading-relaxed">
                Fields marked with <span>*</span> are required before saving.
              </p>
            </div>
          </div>

          <!-- Action Buttons Card -->
          <div class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-3.5 space-y-2">
            <button
              type="submit"
              :disabled="saving || catalogsLoading"
              class="w-full py-2 px-3 bg-[#1d63dc] hover:bg-blue-700 text-white rounded-md transition-colors cursor-pointer disabled:opacity-40"
            >
              {{ saving ? 'Saving…' : 'Save Changes' }}
            </button>

            <button
              type="button"
              @click="handleCancel"
              class="w-full py-1.5 px-3 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </aside>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { assetsApi } from '@/api/asset_list'
import { assetCategoryApi } from '@/api/asset_category'
import { useUiStore } from '@/stores/ui'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()

const assetId = route.params.id

const initialFormState = () => ({
  name: '',
  assetTag: '',
  assetCategoryId: '',
  serialNumber: '',
  description: '',
  purchaseDate: '',
  purchaseCost: '',
  supplier: '',
  invoiceNumber: '',
  currentLocation: '',
  warrantyProvider: '',
  warrantyStart: '',
  warrantyEnd: '',
  warrantyCoverageDetails: '',
  warrantyPolicyNumber: '',
  salvageValue: '',
  depreciationMethod: 'Straight-line',
})

const form = reactive(initialFormState())
const originalAssetTag = ref('')
const categories = ref([])
const locations = ref([])
const loading = ref(true)
const catalogsLoading = ref(true)
const saving = ref(false)

const emptyToNull = (value) => {
  const s = String(value ?? '').trim()
  return s === '' ? null : s
}

// Returns a positive integer ID, or null if the value isn't a valid ID
const toId = (value) => {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

const str = (value) => (value == null ? '' : String(value))
const dateOnly = (value) => (value ? String(value).slice(0, 10) : '')

const getErrorMessage = (error) => error?.message || 'The asset could not be saved.'

// Pre-fills the form from the stored backend record (snake_case keys).
// assetsApi.get() returns a row that keeps the original object in `raw`.
const mapAssetToForm = (asset) => {
  const r = asset?.raw ?? asset ?? {}
  const warranty = r.warranty ?? {}
  return {
    name: str(r.name),
    assetTag: str(r.asset_tag),
    assetCategoryId: str(r.asset_category_id ?? r.category?.id),
    serialNumber: str(r.serial_number),
    description: str(r.description),
    purchaseDate: dateOnly(r.purchase_date),
    purchaseCost: str(r.purchase_cost),
    supplier: str(r.supplier),
    invoiceNumber: str(r.invoice_number),
    currentLocation: str(r.current_location_id ?? r.current_location?.id ?? r.location?.id),
    warrantyProvider: str(warranty.provider),
    warrantyStart: dateOnly(warranty.start_date),
    warrantyEnd: dateOnly(warranty.end_date),
    warrantyCoverageDetails: str(warranty.coverage_details),
    warrantyPolicyNumber: str(warranty.policy_number),
    salvageValue: str(r.salvage_value),
    depreciationMethod: str(r.depreciation_method) || 'Straight-line',
  }
}

onMounted(async () => {
  try {
    const [categoryList, locationList, asset] = await Promise.all([
      assetCategoryApi.list(),
      assetsApi.listLocations(),
      assetsApi.get(assetId),
    ])
    categories.value = categoryList ?? []
    locations.value = locationList ?? []
    Object.assign(form, mapAssetToForm(asset))
    originalAssetTag.value = form.assetTag
  } catch (error) {
    ui.error(getErrorMessage(error))
  } finally {
    catalogsLoading.value = false
    loading.value = false
  }
})

const checklist = computed(() => [
  { label: 'Basic Info', completed: Boolean(form.name && form.assetCategoryId) },
  { label: 'Purchase Info', completed: Boolean(form.purchaseDate && form.purchaseCost !== '') },
  { label: 'Location', completed: Boolean(form.currentLocation) },
  { label: 'Warranty', completed: Boolean(form.warrantyStart && form.warrantyEnd) },
  { label: 'Depreciation', completed: Boolean(form.salvageValue !== '' || form.depreciationMethod) },
])

// Returns an error message for the first invalid field, or null if the form is valid
const validateForm = () => {
  if (!form.name.trim()) return 'Asset name is required.'

  const tag = emptyToNull(form.assetTag)
  if (!tag) return 'Asset code is required.'
  if (tag === emptyToNull(originalAssetTag.value)) {
    return 'Enter a new asset code. The backend does not allow saving the current code.'
  }

  if (!toId(form.assetCategoryId)) return 'Please select a category.'
  if (!toId(form.currentLocation)) return 'Please select a location.'
  if (form.purchaseCost === '' || Number(form.purchaseCost) < 0) return 'Purchase cost must be 0 or more.'
  if (!form.purchaseDate) return 'Purchase date is required.'

  if (form.salvageValue !== '') {
    const salvage = Number(form.salvageValue)
    if (salvage < 0) return 'Salvage value cannot be negative.'
    if (salvage > Number(form.purchaseCost)) return 'Salvage value cannot be greater than the purchase cost.'
  }

  if (!form.warrantyStart || !form.warrantyEnd) return 'Warranty start and end dates are required.'
  if (form.warrantyEnd < form.warrantyStart) return 'Warranty end date must be on or after the start date.'

  return null
}

const handleSave = async () => {
  if (saving.value) return

  const problem = validateForm()
  if (problem) {
    ui.error(problem)
    return
  }

  saving.value = true

  const payload = {
    asset_tag: emptyToNull(form.assetTag),
    serial_number: emptyToNull(form.serialNumber),
    name: form.name.trim(),
    description: emptyToNull(form.description),
    asset_category_id: toId(form.assetCategoryId),
    current_location_id: toId(form.currentLocation),
    purchase_cost: Number(form.purchaseCost),
    purchase_date: form.purchaseDate,
    supplier: emptyToNull(form.supplier),
    invoice_number: emptyToNull(form.invoiceNumber),
    salvage_value: form.salvageValue === '' ? 0 : Number(form.salvageValue),
    depreciation_method: form.depreciationMethod,
    warranty: {
      provider: emptyToNull(form.warrantyProvider),
      start_date: form.warrantyStart,
      end_date: form.warrantyEnd,
      coverage_details: emptyToNull(form.warrantyCoverageDetails),
      policy_number: emptyToNull(form.warrantyPolicyNumber),
    },
  }

  try {
    await assetsApi.update(assetId, payload)
    ui.success('Asset updated successfully.')
    router.push(`/assets/${assetId}`)
  } catch (error) {
    ui.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.push(`/assets/${assetId}`)
}
</script>