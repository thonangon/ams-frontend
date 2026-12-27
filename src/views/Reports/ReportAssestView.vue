<template>
  <div class="min-h-screen bg-[#f5f7fb]  text-slate-800 font-sans">
    <div class="max-w-[1440px] mx-auto">
      <header class="mb-6">
        <h1 class="text-[22px] font-bold text-slate-900 tracking-tight">Reports</h1>
        <p class="text-sm text-slate-500 mt-0.5">
          Generate and export comprehensive asset reports
        </p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside class="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 shadow-xs p-5">
          <h2 class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3.5 px-1">
            Report Types
          </h2>

          <nav class="space-y-2">
            <button
              v-for="report in reportTypes"
              :key="report.id"
              @click="filters.report_type = report.id"
              type="button"
              :class="[
                'w-full text-left flex items-start gap-3.5 p-3.5 rounded-xl transition-all border',
                filters.report_type === report.id
                  ? 'bg-[#eef4ff] border-[#bfdbfe] shadow-2xs'
                  : 'bg-transparent border-transparent hover:bg-slate-50'
              ]"
            >
              <!-- Custom SVG Icons matching screenshot -->
              <div class="mt-0.5 shrink-0 w-6 h-6 flex items-center justify-center">
                <!-- Box Icon -->
                <svg
                  v-if="report.icon === 'box'"
                  class="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M12 2L3 7V17L12 22L21 17V7L12 2Z" fill="#D99B66" />
                  <path d="M12 2L3 7L12 12L21 7L12 2Z" fill="#EBB483" />
                  <path d="M12 12V22L21 17V7L12 12Z" fill="#C2824E" />
                  <path d="M7.5 4.5L16.5 9.5" stroke="#8C582D" stroke-width="1.2" />
                </svg>

                <!-- Clipboard Icon -->
                <svg
                  v-else-if="report.icon === 'clipboard'"
                  class="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <rect x="5" y="4" width="14" height="17" rx="2" fill="#E2A774" />
                  <rect x="7" y="6" width="10" height="13" rx="1" fill="#F8FAFC" />
                  <rect x="9" y="2" width="6" height="3" rx="1" fill="#94A3B8" />
                  <path d="M9 10H15M9 13H15M9 16H12" stroke="#94A3B8" stroke-width="1.5" stroke-linecap="round" />
                </svg>

                <!-- Transfer Icon -->
                <div
                  v-else-if="report.icon === 'transfer'"
                  class="w-5 h-5 rounded bg-[#2563eb] text-white flex items-center justify-center"
                >
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M7 10h12l-3-3m1 7H5l3 3" />
                  </svg>
                </div>

                <!-- Return Icon -->
                <div
                  v-else-if="report.icon === 'return'"
                  class="w-5 h-5 rounded bg-[#2563eb] text-white flex items-center justify-center"
                >
                  <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 14L4 9l5-5" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20 20v-7a4 4 0 00-4-4H4" />
                  </svg>
                </div>

                <!-- Wrench Icon -->
                <svg
                  v-else-if="report.icon === 'wrench'"
                  class="w-5 h-5 text-slate-400"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z" />
                </svg>

                <!-- Shield Icon -->
                <svg
                  v-else-if="report.icon === 'shield'"
                  class="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d="M12 2L4 5.5V11.5C4 16.8 7.4 21.7 12 23C16.6 21.7 20 16.8 20 11.5V5.5L12 2Z" fill="#60A5FA" />
                  <path d="M12 2V23C16.6 21.7 20 16.8 20 11.5V5.5L12 2Z" fill="#3B82F6" />
                </svg>

                <!-- Depreciation Chart Icon -->
                <svg
                  v-else-if="report.icon === 'chart'"
                  class="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <rect x="3" y="3" width="18" height="18" rx="3" fill="#F1F5F9" stroke="#CBD5E1" />
                  <path d="M7 9L11 13L14 11L17 15" stroke="#EF4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </div>

              <!-- Label & Description -->
              <div>
                <div
                  :class="[
                    'text-[13.5px] font-semibold leading-snug',
                    filters.report_type === report.id ? 'text-[#1d4ed8]' : 'text-slate-800'
                  ]"
                >
                  {{ report.title }}
                </div>
                <p
                  :class="[
                    'text-xs mt-0.5 leading-relaxed',
                    filters.report_type === report.id ? 'text-slate-500' : 'text-slate-400'
                  ]"
                >
                  {{ report.description }}
                </p>
              </div>
            </button>
          </nav>
        </aside>

        <!-- Right Main Area -->
        <main class="lg:col-span-9 space-y-5">
          <!-- Filters Card -->
          <section v-if="false" class="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6">
            <div class="flex items-center gap-2 mb-5">
              <!-- Blue Filter Funnel Icon -->
              <svg class="w-4 h-4 text-[#2563eb]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <h2 class="text-[15px] font-bold text-slate-900">
                {{ currentReport.title }} &mdash; Filters
              </h2>
            </div>

            <!-- 3x2 Filter Grid -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-x-5 gap-y-4">
              <!-- Date From -->
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Date From</label>
                <input
                  v-model="filters.dateFrom"
                  type="date"
                  class="w-full h-10 px-3 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <!-- Date To -->
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Date To</label>
                <input
                  v-model="filters.dateTo"
                  type="date"
                  class="w-full h-10 px-3 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <!-- Category -->
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Category</label>
                <div class="relative">
                  <select
                    v-model="filters.category_id"
                    class="w-full h-10 pl-3 pr-9 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="">All Categories</option>
                    <option value="IT Equipment">IT Equipment</option>
                    <option value="Office Furniture">Office Furniture</option>
                    <option value="Networking">Networking</option>
                  </select>
                  <svg class="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                  </svg>
                </div>
              </div>

              <!-- Asset Status -->
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Asset Status</label>
                <div class="relative">
                  <select
                    v-model="filters.status"
                    class="w-full h-10 pl-3 pr-9 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="">All Status</option>
                    <option value="Assigned">Assigned</option>
                    <option value="Available">Available</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                  <svg class="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                  </svg>
                </div>
              </div>

              <!-- Department -->
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Department</label>
                <div class="relative">
                  <select
                    v-model="filters.department_id"
                    class="w-full h-10 pl-3 pr-9 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="">All Departments</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Operations">Operations</option>
                    <option value="Finance">Finance</option>
                  </select>
                  <svg class="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                  </svg>
                </div>
              </div>

              <!-- Employee -->
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Employee</label>
                <input
                  v-model="filters.employee"
                  type="text"
                  placeholder="Search employee..."
                  class="w-full h-10 px-3 text-sm text-slate-800 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          <section class="bg-white rounded-xl border border-slate-200/80 shadow-xs p-6">
            <div class="flex items-center gap-2 mb-5">
              <h2 class="text-[15px] font-bold text-slate-900">
                {{ currentReport.title }} &mdash; Filters
              </h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-5 gap-y-4">
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Report Type</label>
                <select
                  v-model="filters.report_type"
                  class="w-full h-10 px-3 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option v-for="report in reportTypes" :key="report.id" :value="report.id">
                    {{ report.title }}
                  </option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Start Date</label>
                <input
                  v-model="filters.start_date"
                  type="date"
                  class="w-full h-10 px-3 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">End Date</label>
                <input
                  v-model="filters.end_date"
                  type="date"
                  class="w-full h-10 px-3 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Format</label>
                <select
                  v-model="filters.format"
                  class="w-full h-10 px-3 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="pdf">PDF</option>
                  <option value="xlsx">Excel</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Department</label>
                <input
                  v-model="filters.department_id"
                  type="text"
                  placeholder="All or department ID"
                  class="w-full h-10 px-3 text-sm text-slate-800 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Category</label>
                <select
                  v-model="filters.category_id"
                  class="w-full h-10 px-3 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="All">All Categories</option>
                  <option v-for="category in categories" :key="category.id" :value="category.id">
                    {{ category.name || category.category_name }}
                  </option>
                </select>
                <p v-if="categoryError" class="mt-1 text-xs text-red-600" role="alert">
                  {{ categoryError }}
                </p>
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-600 mb-1.5">Status</label>
                <select
                  v-model="filters.status"
                  class="w-full h-10 px-3 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="All">All</option>
                  <option value="Assigned">Assigned</option>
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </div>
          </section>

          <!-- Action Toolbar Card -->
          <section class="bg-white rounded-xl border border-slate-200/80 shadow-xs px-6 py-4 flex flex-wrap items-center gap-3">
            <!-- Refresh Report List -->
            <button
              @click="refreshAssetReports"
              type="button"
              :disabled="loading"
              class="inline-flex items-center gap-2 bg-[#1d63ed] hover:bg-[#1752c7] disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-2xs transition cursor-pointer"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Refresh List
            </button>

            <button
              @click="handleGenerateReport"
              type="button"
              :disabled="generating"
              class="inline-flex items-center gap-2 bg-[#1d63ed] hover:bg-[#1752c7] disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-2xs transition cursor-pointer"
            >
              {{ generating ? 'Generating...' : 'Generate Report' }}
            </button>

            <span v-if="generationMessage" class="text-sm text-green-700" role="status">
              {{ generationMessage }}
            </span>

            <!-- Export PDF -->
            <button
              @click="handleExport('PDF')"
              type="button"
              class="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-lg border border-slate-200 transition cursor-pointer"
            >
              <svg class="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
              </svg>
              Export PDF
            </button>

            <!-- Export Excel -->
            <button
              @click="handleExport('Excel')"
              type="button"
              class="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-lg border border-slate-200 transition cursor-pointer"
            >
              <svg class="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
              </svg>
              Export Excel
            </button>

            <!-- Print -->
            <button
              @click="printReport"
              type="button"
              class="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-lg border border-slate-200 transition cursor-pointer"
            >
              <svg class="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6v-8z" />
              </svg>
              Print
            </button>

            <!-- Clear Filters -->
            <button
              v-if="false"
              @click="clearFilters"
              type="button"
              class="text-sm font-medium text-slate-500 hover:text-slate-800 px-3 py-2 transition cursor-pointer"
            >
              Clear Filters
            </button>
          </section>

          <!-- Report Preview Card -->
          <section class="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
            <!-- Preview Top Header -->
            <div class="px-6 py-5 flex items-start justify-between border-b border-slate-100">
              <div>
                <h2 class="text-[15px] font-bold text-slate-900">Report Preview</h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  {{ currentReport.title }} &mdash; Generated {{ generatedDate }}
                </p>
              </div>
              <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#e0f2fe] text-[#0284c7]">
                Preview
              </span>
            </div>

            <!-- Metadata Summary Strip -->
            <div class="px-6 py-3.5 bg-[#f8fafc] border-b border-slate-200/70 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <div>
                Total Records: <span class="font-bold text-slate-800">{{ assets.length }}</span>
              </div>
              <div>
                Total Value: <span class="font-bold text-slate-800">${{ totalValue.toLocaleString() }}</span>
              </div>
              <div>
                Generated By: <span class="font-bold text-slate-800">Admin User</span>
              </div>
              <div>
                Date: <span class="font-bold text-slate-800">{{ generatedDate }}</span>
              </div>
            </div>

            <!-- Data Table -->
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th class="py-3.5 px-6">Asset Code</th>
                    <th class="py-3.5 px-6">Asset Name</th>
                    <th class="py-3.5 px-6">Category</th>
                    <th class="py-3.5 px-6">Status</th>
                    <th class="py-3.5 px-6">Current Value</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-sm">
                  <tr
                    v-for="asset in assets"
                    :key="asset.code"
                    class="hover:bg-slate-50/70 transition-colors"
                  >
                    <td class="py-4 px-6 font-mono text-xs font-semibold text-[#2563eb]">
                      {{ asset.code }}
                    </td>
                    <td class="py-4 px-6 font-semibold text-slate-800">
                      {{ asset.name }}
                    </td>
                    <td class="py-4 px-6">
                      <span class="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                        {{ asset.category }}
                      </span>
                    </td>
                    <td class="py-4 px-6">
                      <span
                        :class="[
                          'inline-block px-3 py-1 rounded-full text-xs font-semibold',
                          statusBadgeClass(asset.status)
                        ]"
                      >
                        {{ asset.status }}
                      </span>
                    </td>
                    <td class="py-4 px-6 font-bold text-slate-900">
                      ${{ asset.value.toLocaleString() }}
                    </td>
                  </tr>

                  <tr v-if="loading">
                    <td colspan="5" class="py-8 px-6 text-center text-sm text-slate-400">
                      Loading report data...
                    </td>
                  </tr>

                  <tr v-else-if="error">
                    <td colspan="5" class="py-8 px-6 text-center text-sm text-red-600">
                      {{ error }}
                    </td>
                  </tr>

                  <tr v-else-if="assets.length === 0">
                    <td colspan="5" class="py-8 px-6 text-center text-sm text-slate-400">
                      No report records found.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { reportAssetsApi } from '../../api/report_assets'
import { assetCategoryApi } from '../../api/asset_category'

const reportTypes = [
  {
    id: 'asset_report',
    title: 'Asset Report',
    description: 'Complete list of all assets with details',
    icon: 'box'
  },
  {
    id: 'assignment_report',
    title: 'Assignment Report',
    description: 'Asset assignment history by employee or department',
    icon: 'clipboard'
  },
  {
    id: 'transfer_report',
    title: 'Transfer Report',
    description: 'Asset transfer history between locations',
    icon: 'transfer'
  },
  {
    id: 'return_report',
    title: 'Return Report',
    description: 'Asset return records and conditions',
    icon: 'return'
  },
  {
    id: 'maintenance_report',
    title: 'Maintenance Report',
    description: 'Maintenance records, costs, and schedules',
    icon: 'wrench'
  },
  {
    id: 'warranty_report',
    title: 'Warranty Report',
    description: 'Warranty status and expiration tracking',
    icon: 'shield'
  },
  {
    id: 'depreciation_report',
    title: 'Depreciation Report',
    description: 'Asset value depreciation over time',
    icon: 'chart'
  }
]

const generatedDate = ref(new Date().toLocaleDateString('en-US'))
const loading = ref(false)
const error = ref('')
const assets = ref([])
const categories = ref([])
const categoryError = ref('')
const generating = ref(false)
const generationMessage = ref('')

function getDefaultFilters() {
  const year = new Date().getFullYear()
  return {
    report_type: 'asset_report',
    start_date: `${year}-01-01`,
    end_date: `${year}-12-31`,
    format: 'pdf',
    department_id: 'All',
    category_id: 'All',
    status: 'All',
  }
}

const filters = reactive(getDefaultFilters())

function getAssetReportFilters() {
  return {
    start_date: filters.start_date,
    end_date: filters.end_date,
    department_id: filters.department_id || 'All',
    status: filters.status || 'All',
    category_id: filters.category_id || 'All',
  }
}

function relationLabel(value, key = 'name') {
  if (value == null || value === '') return ''
  if (typeof value === 'object') {
    return value[key] ?? value.name ?? value.label ?? ''
  }
  return String(value)
}

function normalizeReportAsset(asset) {
  const department = asset.department ?? asset.assigned_to?.department
  const employee =
    asset.employee ??
    asset.assigned_to ??
    asset.assignedTo ??
    asset.assigned_user ??
    asset.assignedUser
  const value = Number(
    asset.current_value ??
      asset.value ??
      asset.historical_cost ??
      asset.purchase_price ??
      asset.purchase_cost ??
      0,
  )

  return {
    code: asset.asset_tag ?? asset.code ?? asset.asset_code ?? asset.asset_id ?? asset.id ?? '-',
    name: asset.name ?? asset.asset_name ?? '-',
    category: relationLabel(asset.category ?? asset.category_name ?? asset.asset_category) || '-',
    status: relationLabel(asset.asset_status ?? asset.status, 'label') || '-',
    department: relationLabel(department),
    employee: relationLabel(employee),
    date: asset.date ?? asset.purchase_date ?? asset.created_at ?? '',
    value: Number.isFinite(value) ? value : 0,
  }
}

async function loadAssetReports() {
  loading.value = true
  error.value = ''
  try {
    const rows = await reportAssetsApi.reportListAssets(getAssetReportFilters())
    if (!Array.isArray(rows)) {
      throw new Error('Unexpected response structure from the server.')
    }
    assets.value = rows.map(normalizeReportAsset)
    return true
  } catch (requestError) {
    error.value = requestError.message || 'Failed to load asset reports.'
    return false
  } finally {
    loading.value = false
  }
}

const currentReport = computed(() => {
  return reportTypes.find((r) => r.id === filters.report_type) || reportTypes[0]
})

const totalValue = computed(() => {
  return assets.value.reduce((sum, item) => sum + item.value, 0)
})

const statusBadgeClass = (status) => {
  switch (String(status).toLowerCase()) {
    case 'assigned':
      return 'bg-[#dbeafe] text-[#1d4ed8]'
    case 'available':
      return 'bg-[#dcfce7] text-[#15803d]'
    case 'maintenance':
      return 'bg-[#fef3c7] text-[#b45309]'
    default:
      return 'bg-slate-100 text-slate-600'
  }
}

async function loadCategories() {
  categoryError.value = ''
  try {
    categories.value = await assetCategoryApi.list()
  } catch (requestError) {
    categoryError.value = requestError.message || 'Failed to load categories.'
  }
}

onMounted(() => {
  loadAssetReports()
  loadCategories()
})

const refreshAssetReports = () => loadAssetReports()

const clearFilters = async () => {
  Object.assign(filters, getDefaultFilters())
  await loadAssetReports()
}

const handleExport = async (format) => {
  error.value = ''
  const exportFormat = format === 'PDF' ? 'pdf' : 'xlsx'
  try {
    const blob = await reportAssetsApi.exportAssetReports({
      ...getAssetReportFilters(),
      format: exportFormat,
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `asset-report.${exportFormat}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (requestError) {
    error.value = requestError.message || 'Failed to export asset reports.'
  }
}

const handleGenerateReport = async () => {
  generating.value = true
  generationMessage.value = ''
  error.value = ''
  try {
    if (await loadAssetReports()) {
      generationMessage.value = 'Report generated successfully.'
      generatedDate.value = new Date().toLocaleDateString('en-US')
    }
  } catch (requestError) {
    error.value = requestError.message || 'Failed to generate report.'
  } finally {
    generating.value = false
  }
}

const printReport = () => {
  window.print()
}
</script>