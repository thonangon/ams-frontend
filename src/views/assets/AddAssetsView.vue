<template>
  <div class="min-h-screen bg-[#f4f7fa] text-[#1e293b] font-medium antialiased font-[14px]  ">
    <div class="max-w-[1440px] mx-auto">
      <!-- Breadcrumb -->
      <nav class="flex items-center text-[11px] text-slate-500 mb-1.5 space-x-1.5">
        <a href="/dashboard" class="hover:text-slate-700 transition-colors">Dashboard</a>
        <span>/</span>
        <a href="/assets/add-assets" class="hover:text-slate-700 transition-colors">Asset Management</a>
        <span>/</span>
        <span class="text-slate-800">Add Asset</span>
      </nav>

      <!-- Page Header -->
      <div class="mb-6">
        <h1 class="text-xl text-slate-900 font-semibold tracking-tight">Add New Asset</h1>
        <p class= "text-slate-500 mt-0.5">Register a new asset in the system</p>
      </div>

      <!-- Main Grid Layout -->
      <form @submit.prevent="handleSave" novalidate class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-[14px]">

        <div class="lg:col-span-9 space-y-5">
          <section class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-5">
            <h2 class="text-sm font-semibold text-slate-800 pb-3.5 mb-4 border-b border-slate-100">
              Basic Information
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="asset-name" class="block  text-slate-700 mb-1.5">
                  Asset Name <span class="text-red-600" aria-hidden="true">*</span>
                </label>
                <input
                  v-model="form.name"
                  id="asset-name"
                  type="text"
                  placeholder="e.g. Dell Laptop XPS 15"
                  maxlength="255"
                  required
                  :aria-invalid="Boolean(fieldErrors.name)"
                  :aria-describedby="fieldErrors.name ? 'asset-name-error' : undefined"
                  @input="clearFieldError('name')"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
                <p v-if="fieldErrors.name" id="asset-name-error" role="alert" class="mt-1 text-xs text-red-600">
                  {{ fieldErrors.name }}
                </p>
              </div>

              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Asset Code
                </label>
                <input
                  v-model="form.assetTag"
                  type="text"
                  placeholder="e.g. AST-IT-001"
                  maxlength="100"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label for="asset-category" class="block  text-slate-700 mb-1.5">
                  Category <span class="text-red-600" aria-hidden="true">*</span>
                </label>
                <div class="relative">
                  <select
                    v-model="form.assetCategoryId"
                    id="asset-category"
                    required
                    :aria-invalid="Boolean(fieldErrors.assetCategoryId)"
                    :aria-describedby="fieldErrors.assetCategoryId ? 'asset-category-error' : undefined"
                    @change="clearFieldError('assetCategoryId')"
                    :disabled="catalogsLoading"
                    class="w-full h-9 pl-3 pr-8 bg-white border border-slate-200 rounded-md text-slate-700 appearance-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  >
                    <option value="">Select category</option>
                    <option v-for="category in categories" :key="category.id" :value="category.id">
                      {{ category.name || category.category_name }}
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
                <p v-if="fieldErrors.assetCategoryId" id="asset-category-error" role="alert" class="mt-1 text-xs text-red-600">
                  {{ fieldErrors.assetCategoryId }}
                </p>
              </div>

              <div>
                <label for="serial-number" class="block  text-slate-700 mb-1.5">
                  Serial Number
                </label>
                <input
                  v-model="form.serialNumber"
                  id="serial-number"
                  type="text"
                  placeholder="e.g. SN-2024-001"
                  maxlength="100"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div class="md:col-span-2">
                <label class="block  text-slate-700 mb-1.5">
                  Description
                </label>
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
                <label for="purchase-date" class="block  text-slate-700 mb-1.5">
                  Purchase Date <span class="text-red-600" aria-hidden="true">*</span>
                </label>
                <input
                  v-model="form.purchaseDate"
                  id="purchase-date"
                  type="date"
                  required
                  :aria-invalid="Boolean(fieldErrors.purchaseDate)"
                  :aria-describedby="fieldErrors.purchaseDate ? 'purchase-date-error' : undefined"
                  @input="clearFieldError('purchaseDate')"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
                <p v-if="fieldErrors.purchaseDate" id="purchase-date-error" role="alert" class="mt-1 text-xs text-red-600">
                  {{ fieldErrors.purchaseDate }}
                </p>
              </div>

              <div>
                <label for="purchase-cost" class="block  text-slate-700 mb-1.5">
                  Purchase Cost (USD) <span class="text-red-600" aria-hidden="true">*</span>
                </label>
                <input
                  v-model="form.purchaseCost"
                  id="purchase-cost"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  :aria-invalid="Boolean(fieldErrors.purchaseCost)"
                  :aria-describedby="fieldErrors.purchaseCost ? 'purchase-cost-error' : undefined"
                  @input="clearFieldError('purchaseCost')"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
                <p v-if="fieldErrors.purchaseCost" id="purchase-cost-error" role="alert" class="mt-1 text-xs text-red-600">
                  {{ fieldErrors.purchaseCost }}
                </p>
              </div>

              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Supplier
                </label>
                <input
                  v-model="form.supplier"
                  type="text"
                  maxlength="255"
                  placeholder="e.g. Dell Cambodia"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Invoice Number
                </label>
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
              <label for="current-location" class="block  text-slate-700 mb-1.5">
                Current Location <span class="text-red-600" aria-hidden="true">*</span>
              </label>
              <div class="relative">
                <select
                  v-model="form.currentLocation"
                  id="current-location"
                  required
                  :aria-invalid="Boolean(fieldErrors.currentLocation)"
                  :aria-describedby="fieldErrors.currentLocation ? 'current-location-error' : undefined"
                  @change="clearFieldError('currentLocation')"
                  :disabled="catalogsLoading"
                  class="w-full h-9 pl-3 pr-8 bg-white border border-slate-200 rounded-md text-slate-700 appearance-none focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                >
                  <option value="">Select location</option>
                  <option v-for="location in locations" :key="location.id" :value="location.id">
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
              <p v-if="fieldErrors.currentLocation" id="current-location-error" role="alert" class="mt-1 text-xs text-red-600">
                {{ fieldErrors.currentLocation }}
              </p>
            </div>
          </section>

          <!-- Card 4: Warranty Information -->
          <section class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-5">
            <h2 class="text-sm font-semibold text-slate-800 pb-3.5 mb-4 border-b border-slate-100">
              Warranty Information
            </h2>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Warranty Provider
                </label>
                <input
                  v-model="form.warrantyProvider"
                  type="text"
                  placeholder="e.g. Dell Cambodia"
                  maxlength="255"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>

              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Warranty Start
                </label>
                <input
                  v-model="form.warrantyStart"
                  type="date"
                  :aria-invalid="Boolean(fieldErrors.warrantyStart)"
                  :aria-describedby="fieldErrors.warrantyStart ? 'warranty-start-error' : undefined"
                  @input="clearFieldError('warrantyStart')"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
                <p v-if="fieldErrors.warrantyStart" id="warranty-start-error" role="alert" class="mt-1 text-xs text-red-600">
                  {{ fieldErrors.warrantyStart }}
                </p>
              </div>

              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Warranty End
                </label>
                <input
                  v-model="form.warrantyEnd"
                  type="date"
                  :min="form.warrantyStart || undefined"
                  :aria-invalid="Boolean(fieldErrors.warrantyEnd)"
                  :aria-describedby="fieldErrors.warrantyEnd ? 'warranty-end-error' : undefined"
                  @input="clearFieldError('warrantyEnd')"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
                <p v-if="fieldErrors.warrantyEnd" id="warranty-end-error" role="alert" class="mt-1 text-xs text-red-600">
                  {{ fieldErrors.warrantyEnd }}
                </p>
              </div>
              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Policy Number
                </label>
                <input
                  v-model="form.warrantyPolicyNumber"
                  type="text"
                  maxlength="100"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
              </div>
              <div class="md:col-span-2">
                <label class="block  text-slate-700 mb-1.5">
                  Coverage Details
                </label>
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
                <label class="block  text-slate-700 mb-1.5">
                  Salvage Value (USD)
                </label>
                <input
                  v-model="form.salvageValue"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 200.00"
                  :aria-invalid="Boolean(fieldErrors.salvageValue)"
                  :aria-describedby="fieldErrors.salvageValue ? 'salvage-value-error' : undefined"
                  @input="clearFieldError('salvageValue')"
                  class="w-full h-9 px-3 bg-white border border-slate-200 rounded-md placeholder:text-slate-400 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                />
                <p v-if="fieldErrors.salvageValue" id="salvage-value-error" role="alert" class="mt-1 text-xs text-red-600">
                  {{ fieldErrors.salvageValue }}
                </p>
              </div>
              <div>
                <label class="block  text-slate-700 mb-1.5">
                  Depreciation Method
                </label>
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
          <!-- Registration Progress Card -->
          <div class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-4">
            <div class="flex items-start space-x-2.5 mb-3.5">
              <div class="w-7 h-7 rounded-md bg-blue-50 flex items-center justify-center shrink-0 text-blue-600">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h3 class="text-slate-800 leading-tight">Asset Registration</h3>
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
                <span :class="step.completed ? 'text-slate-700 ' : 'text-slate-400'">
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
              <h4 class= "font-semibold text-blue-800 leading-tight">Required fields</h4>
              <p class="text-[14px] text-blue-600/90 mt-1 leading-relaxed">
                Fields marked with <span >*</span> are required before saving.
              </p>
            </div>
          </div>

          <!-- Action Buttons Card -->
          <div class="bg-white rounded-lg border border-slate-200/80 shadow-xs p-3.5 space-y-2">
            <button
              type="submit"
              :disabled="saving || catalogsLoading || !categories.length || !locations.length"
              class="w-full py-2 px-3  bg-[#1d63dc] hover:bg-blue-700 text-white rounded-md transition-colors cursor-pointer"
            >
              {{ saving ? 'Saving…' : 'Save Asset' }}
            </button>

            <button
              type="button"
              @click="handleCancel"
              class="w-full py-1.5 px-3  text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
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
import { assetsApi } from '@/api/assets'
import { asArray } from '@/api/normalize'
import { useUiStore } from '@/stores/ui'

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
const ui = useUiStore()
const categories = ref([])
const locations = ref([])
const catalogsLoading = ref(true)
const saving = ref(false)
const fieldErrors = reactive({})

const optionalValue = (value) => value || null

const clearFieldError = (field) => {
  delete fieldErrors[field]
}

const validateMoney = (value) => {
  const amount = Number(value)
  return Number.isFinite(amount) &&
    amount >= 0 &&
    Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-8
}

const validateForm = () => {
  Object.keys(fieldErrors).forEach((field) => delete fieldErrors[field])

  if (!form.name.trim()) {
    fieldErrors.name = 'Asset name is required.'
  }
  if (!form.assetCategoryId) {
    fieldErrors.assetCategoryId = 'Select an asset category.'
  }
  if (!form.purchaseDate) {
    fieldErrors.purchaseDate = 'Purchase date is required.'
  }
  if (form.purchaseCost === '') {
    fieldErrors.purchaseCost = 'Purchase cost is required.'
  } else if (!validateMoney(form.purchaseCost)) {
    fieldErrors.purchaseCost = 'Enter a valid amount of 0 or more with up to two decimal places.'
  }
  if (!form.currentLocation) {
    fieldErrors.currentLocation = 'Select a current location.'
  }
  if (form.salvageValue !== '' && !validateMoney(form.salvageValue)) {
    fieldErrors.salvageValue = 'Enter a valid amount of 0 or more with up to two decimal places.'
  }
  if (form.warrantyStart && form.warrantyEnd && form.warrantyEnd < form.warrantyStart) {
    fieldErrors.warrantyEnd = 'Warranty end must be on or after the start date.'
  }

  return Object.keys(fieldErrors).length === 0
}

const getErrorMessage = (error) => {
  const validationErrors = error.data?.errors
  if (validationErrors && typeof validationErrors === 'object') {
    const firstError = Object.values(validationErrors).flat()[0]
    if (typeof firstError === 'string') return firstError
  }
  return error.message || 'The asset could not be saved.'
}

const showApiFieldErrors = (error) => {
  const validationErrors = error.data?.errors
  if (!validationErrors || typeof validationErrors !== 'object') return false

  const fieldNames = {
    name: 'name',
    asset_category_id: 'assetCategoryId',
    purchase_date: 'purchaseDate',
    purchase_cost: 'purchaseCost',
    current_location_id: 'currentLocation',
    salvage_value: 'salvageValue',
    'warranty.start_date': 'warrantyStart',
    'warranty.end_date': 'warrantyEnd',
  }
  let hasFieldErrors = false

  Object.entries(validationErrors).forEach(([apiField, messages]) => {
    const field = fieldNames[apiField]
    const message = Array.isArray(messages) ? messages[0] : messages
    if (field && typeof message === 'string') {
      fieldErrors[field] = message
      hasFieldErrors = true
    }
  })

  return hasFieldErrors
}

onMounted(async () => {
  try {
    const [categoryResponse, locationResponse] = await Promise.all([
      assetsApi.listCategories(),
      assetsApi.listLocations(),
    ])
    categories.value = asArray(categoryResponse, ['categories', 'items'])
    locations.value = asArray(locationResponse, ['locations', 'items'])
  } catch (error) {
    ui.error(getErrorMessage(error))
  } finally {
    catalogsLoading.value = false
  }
})

const checklist = computed(() => [
  {
    label: 'Basic Info',
    completed: Boolean(form.name.trim() && form.assetCategoryId),
  },
  {
    label: 'Purchase Info',
    completed: Boolean(form.purchaseDate && form.purchaseCost !== ''),
  },
  {
    label: 'Location',
    completed: Boolean(form.currentLocation),
  },
  {
    label: 'Warranty',
    completed: Boolean(
      form.warrantyProvider ||
      form.warrantyStart ||
      form.warrantyEnd ||
      form.warrantyPolicyNumber ||
      form.warrantyCoverageDetails,
    ),
  },
  {
    label: 'Depreciation',
    completed: Boolean(form.salvageValue !== '' || form.depreciationMethod),
  },
])

const handleSave = async () => {
  if (saving.value) return
  if (!validateForm()) return

  saving.value = true
  const warranty = {
    provider: optionalValue(form.warrantyProvider),
    start_date: optionalValue(form.warrantyStart),
    end_date: optionalValue(form.warrantyEnd),
    coverage_details: optionalValue(form.warrantyCoverageDetails),
    policy_number: optionalValue(form.warrantyPolicyNumber),
  }

  try {
    await assetsApi.create({
      asset_tag: optionalValue(form.assetTag),
      serial_number: optionalValue(form.serialNumber),
      name: form.name.trim(),
      description: optionalValue(form.description),
      asset_category_id: Number(form.assetCategoryId),
      current_location_id: Number(form.currentLocation),
      purchase_cost: Number(form.purchaseCost),
      purchase_date: form.purchaseDate,
      supplier: optionalValue(form.supplier),
      invoice_number: optionalValue(form.invoiceNumber),
      salvage_value: form.salvageValue === '' ? 0 : Number(form.salvageValue),
      depreciation_method: form.depreciationMethod,
      warranty: Object.values(warranty).some(Boolean) ? warranty : null,
    })
    ui.success('Asset added successfully.')
    Object.assign(form, initialFormState())
    Object.keys(fieldErrors).forEach((field) => delete fieldErrors[field])
  } catch (error) {
    if (!showApiFieldErrors(error)) ui.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  Object.assign(form, initialFormState())
  Object.keys(fieldErrors).forEach((field) => delete fieldErrors[field])
}
</script>
