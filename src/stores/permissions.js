import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { permissionsApi } from '@/api/permissions'
import { asArray, permissionId, permissionName } from '@/api/normalize'

const titleCase = (value) => value.replace(/\b\w/g, (character) => character.toUpperCase())

function parsePermission(permission) {
  const name = permissionName(permission)
  if (!name) return null

  const words = name.trim().replace(/_/g, ' ').split(/\s+/)
  if (!words[0]) return null

  const actionKey = words.shift().toLowerCase()
  const moduleKey = words.join(' ').toLowerCase() || 'general'

  return {
    ...(typeof permission === 'object' ? permission : {}),
    id: permissionId(permission) ?? name,
    name,
    actionKey,
    actionLabel: actionKey.toUpperCase(),
    moduleKey,
    moduleLabel: titleCase(moduleKey),
  }
}

export const usePermissionsStore = defineStore('permissions', () => {
  const catalog = ref(new Map())
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref(null)

  function merge(records) {
    const next = new Map(catalog.value)
    asArray(records, ['permissions', 'items']).forEach((record) => {
      const permission = parsePermission(record)
      if (permission) next.set(permission.name, permission)
    })
    catalog.value = next
  }

  async function load(force = false) {
    if (loaded.value && !force) return
    loading.value = true
    error.value = null
    try {
      merge(await permissionsApi.listPermissions())
      loaded.value = true
    } catch (e) {
      error.value = e
    } finally {
      loading.value = false
    }
  }

  const permissions = computed(() =>
    [...catalog.value.values()].sort((a, b) =>
      `${a.moduleLabel} ${a.actionLabel}`.localeCompare(`${b.moduleLabel} ${b.actionLabel}`),
    ),
  )

  const modules = computed(() => {
    const unique = new Map()
    permissions.value.forEach((permission) => {
      unique.set(permission.moduleKey, {
        key: permission.moduleKey,
        label: permission.moduleLabel,
      })
    })
    return [...unique.values()].sort((a, b) => a.label.localeCompare(b.label))
  })

  const actions = computed(() => {
    const unique = new Map()
    permissions.value.forEach((permission) => {
      unique.set(permission.actionKey, {
        key: permission.actionKey,
        label: permission.actionLabel,
      })
    })
    return [...unique.values()].sort((a, b) => a.label.localeCompare(b.label))
  })

  function permissionFor(moduleKey, actionKey) {
    return permissions.value.find(
      (permission) =>
        permission.moduleKey === moduleKey && permission.actionKey === actionKey,
    )
  }

  function has(name) {
    return catalog.value.has(name)
  }

  return {
    catalog,
    permissions,
    modules,
    actions,
    loading,
    loaded,
    error,
    merge,
    load,
    permissionFor,
    has,
  }
})


