<template>
  <div class="min-h-screen bg-[#f4f7fb] font-sans text-slate-800">
    <div class="max-w-[1400px] mx-auto flex flex-col lg:flex-row gap-6 items-start">
      <aside
        class="w-full lg:w-[270px] bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 shrink-0"
      >
        <div class="px-2 pt-1 pb-3 border-b border-slate-100">
          <h2
            class="text-[12px] font-bold tracking-wider text-slate-500 uppercase"
          >
            USER ROLES
          </h2>
        </div>

        <nav class="mt-3 space-y-1.5">
          <button
            v-for="role in filteredRoles"
            :key="role.id"
            type="button"
            @click="selectedRoleId = role.id"
            :class="[
              'w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer border',
              selectedRoleId === role.id
                ? 'bg-[#edf3ff] border-[#c4d7ff] shadow-2xs'
                : 'bg-transparent border-transparent hover:bg-slate-50',
            ]"
          >
            <!-- Role Key Icon Badge -->
            <span
              :class="[
                'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                role.badgeBg,
                role.badgeText,
              ]"
            >
              <svg
                class="w-4 h-4 -rotate-45"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"
                />
              </svg>
            </span>

            <div class="min-w-0">
              <div
                :class="[
                  'text-[14px] font-semibold truncate',
                  selectedRoleId === role.id
                    ? 'text-[#2563eb]'
                    : 'text-slate-700',
                ]"
              >
                {{ role.name }}
              </div>
              <div
                v-if="role.subtitle"
                class="text-[11px] text-slate-400 leading-tight mt-0.5"
              >
                {{ role.subtitle  || t('permissions.roleSubtitle')}}
              </div>
            </div>
          </button>
        </nav>
      </aside>
      

      <main
        class="flex-1 w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
      >
        <div class="px-6 py-5 border-b border-slate-100">
          <h1 class="text-[18px] font-bold text-slate-900 truncate">
            {{ activeRole.name ? `${activeRole.name} ${t('permissions.permissions')}` : t('permissions.rolesTitle') }}
          </h1>
          <p class="text-[13px] text-slate-500 mt-0.5">
            {{ t('permissions.rolesSubtitle') }}
          </p>
        </div>

        <p
          v-if="error"
          class="mx-6 mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          role="alert"
        >
          {{ error }}
        </p>

        <p
          v-if="!selectedRoleId && !loadingRoles"
          class="px-6 py-10 text-center text-sm text-slate-500"
        >
          {{ t('permissions.selectRole') }}
        </p>

        <template v-else>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-[#f8fafc] border-b border-slate-200/80 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  <th class="py-3.5 px-6 w-[26%]">{{ t('permissions.module') }}</th>
                  <th
                    v-for="action in catalog.actions"
                    :key="action.key"
                    class="py-3.5 px-3 text-center"
                  >
                    {{ action.label }}
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-[14px]">
                <tr v-if="loadingPermissions || catalog.loading">
                  <td :colspan="catalog.actions.length + 1" class="py-6 text-center text-slate-500">
                    {{ t('permissions.loading') }}
                  </td>
                </tr>
                <template v-else>
                  <tr
                    v-for="mod in catalog.modules"
                    :key="mod.key"
                    class="hover:bg-slate-50/70 transition-colors"
                  >
                    <td class="py-3 px-6 font-semibold text-slate-700">{{ mod.label }}</td>
                    <td
                      v-for="action in catalog.actions"
                      :key="action.key"
                      class="py-2.5 px-3 text-center align-middle"
                    >
                      <button
                        v-if="permissionFor(mod, action)"
                        type="button"
                        role="checkbox"
                        :aria-checked="hasPermission(permissionFor(mod, action))"
                        :aria-label="`${activeRole.name} ${permissionFor(mod, action).name}`"
                        :disabled="saving"
                        @click="togglePermission(permissionFor(mod, action))"
                        :class="[
                          'w-[22px] h-[22px] rounded-[6px] inline-flex items-center justify-center transition-all cursor-pointer border disabled:cursor-not-allowed',
                          hasPermission(permissionFor(mod, action))
                            ? 'bg-[#2563eb] border-[#2563eb] text-white shadow-2xs'
                            : 'bg-white border-slate-300 hover:border-slate-400',
                        ]"
                      >
                        <svg
                          v-if="hasPermission(permissionFor(mod, action))"
                          class="w-3.5 h-3.5 stroke-[3]"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      </button>
                      <span v-else class="text-slate-300" aria-hidden="true">—</span>
                    </td>
                  </tr>
                  <tr v-if="!catalog.modules.length">
                    <td :colspan="catalog.actions.length + 1" class="py-6 text-center text-slate-500">
                      {{ t('permissions.noPermissions') }}
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>

          <div class="px-6 py-4 bg-[#f8fafc] border-t border-slate-200/80 flex items-center justify-between gap-3 text-[13px] text-slate-500">
            <div class="flex items-center gap-6">
              <div class="flex items-center gap-2">
                <span class="w-4 h-4 rounded-[4px] bg-[#2563eb] inline-block"></span>
                <span>{{ t('permissions.legendAllow') }}</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-4 h-4 rounded-[4px] bg-white border border-slate-300 inline-block"></span>
                <span>{{ t('permissions.legendDeny') }}</span>
              </div>
            </div>
          </div>
        </template>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { permissionsApi } from '@/api/permissions'
import { asArray } from '@/api/normalize'
import { usePermissionsStore } from '@/stores/permissions'
import { translateError } from '@/i18n'
const badgePalette = [
  { badgeBg: 'bg-purple-100', badgeText: 'text-purple-600' },
  { badgeBg: 'bg-blue-100', badgeText: 'text-blue-600' },
  { badgeBg: 'bg-emerald-100', badgeText: 'text-emerald-600' },
  { badgeBg: 'bg-pink-100', badgeText: 'text-pink-600' },
  { badgeBg: 'bg-amber-100', badgeText: 'text-amber-600' },
  { badgeBg: 'bg-sky-100', badgeText: 'text-sky-600' },
  { badgeBg: 'bg-orange-100', badgeText: 'text-orange-600' },
  { badgeBg: 'bg-slate-200/80', badgeText: 'text-slate-600' },
];
const { t } = useI18n()
const catalog = usePermissionsStore()

const roles = ref([])
const selectedRoleId = ref(null)
const rolePermissionIds = reactive({})
const search = ref('')
const loadingRoles = ref(false)
const loadingPermissions = ref(false)
const saving = ref(false)
const error = ref('')

const displayRoleName = (role) =>
  (role?.name ?? '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())

const filteredRoles = computed(() =>
  roles.value.map((role, index) => {
    const palette = badgePalette[index % badgePalette.length];
    return {
      ...role,
      id: role.id ?? '',
      name: role.name
          ?.toLowerCase()
          .replace(/_/g, ' ')
          .replace(/\b\w/g, char => char.toUpperCase()) ?? '',
      badgeBg: role.badgeBg ?? palette.badgeBg,
      badgeText: role.badgeText ?? palette.badgeText,
    };
  }),
);

const activeRole = computed(
  () => roles.value.find((role) => role.id === selectedRoleId.value) ?? { id: null, name: '' },
)

const permissionFor = (mod, action) => catalog.permissionFor(mod.key, action.key)

function hasPermission(permission) {
  return (rolePermissionIds[selectedRoleId.value] ?? []).some(
    (id) => String(id) === String(permission.id),
  )
}

function selectRole(roleId) {
  if (roleId === selectedRoleId.value) return
  selectedRoleId.value = roleId
}

async function loadRoles() {
  loadingRoles.value = true
  error.value = ''
  try {
    const data = await permissionsApi.listRoles()
    roles.value = asArray(data, ['roles']).map((role) => ({
      ...role,
      id: role.id ?? role.name,
      name: displayRoleName(role),
    }))

    if (!selectedRoleId.value && roles.value.length) {
      selectRole(roles.value[0].id)
    }
  } catch (e) {
    error.value = translateError(e)
  } finally {
    loadingRoles.value = false
  }
}

async function loadRolePermissions(roleId) {
  if (!roleId || Object.hasOwn(rolePermissionIds, roleId)) return
  loadingPermissions.value = true
  error.value = ''
  try {
    const data = await permissionsApi.getRolePermissions(roleId)
    const records = asArray(data, ['permissions'])
    catalog.merge(records)
    rolePermissionIds[roleId] = records
      .map((record) => record?.id)
      .filter((id) => id != null)
  } catch (e) {
    error.value = translateError(e)
  } finally {
    loadingPermissions.value = false
  }
}

async function togglePermission(permission) {
  const roleId = selectedRoleId.value
  if (!roleId || saving.value) return

  const previous = [...(rolePermissionIds[roleId] ?? [])]
  const isGranted = previous.some((id) => String(id) === String(permission.id))
  rolePermissionIds[roleId] = isGranted
    ? previous.filter((id) => String(id) !== String(permission.id))
    : [...previous, permission.id]

  saving.value = true
  error.value = ''
  try {
    if (isGranted) {
      await permissionsApi.removeRolePermission(roleId, permission.id)
    } else {
      await permissionsApi.assignRolePermission(roleId, permission.id)
    }
  } catch (e) {
    rolePermissionIds[roleId] = previous
    error.value = translateError(e)
  } finally {
    saving.value = false
  }
}

watch(selectedRoleId, (roleId) => loadRolePermissions(roleId))

onMounted(async () => {
  await Promise.all([catalog.load(), loadRoles()])
  if (selectedRoleId.value) await loadRolePermissions(selectedRoleId.value)
})
</script>
