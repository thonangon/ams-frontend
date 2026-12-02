import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi } from '@/api/auth'
import { permissionNames, readOverrides } from '@/api/normalize'

const STORAGE_KEY = 'stockroom.auth'

function normalizePermissionName(name) {
  return typeof name === 'string'
    ? name.trim().replace(/_/g, ' ').replace(/\s+/g, ' ').toLowerCase()
    : ''
}

function read() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

export const useAuthStore = defineStore('auth', () => {
  const saved = read()
  const accessToken = ref(saved.accessToken ?? null)
  const refreshToken = ref(saved.refreshToken ?? null)
  const user = ref(saved.user ?? null)
  const loading = ref(false)

  const isAuthenticated = computed(() => Boolean(accessToken.value))
  const fullName = computed(() =>
    user.value
      ? user.value.name || `${user.value.firstName ?? ''} ${user.value.lastName ?? ''}`.trim()
      : '',
  )

  function hasPermission(name) {
    const profile = user.value
    const required = normalizePermissionName(name)
    if (!required || !profile) return false

    const overrides = readOverrides(profile)
    const matches = (permissions) =>
      [...permissions].some(
        (permission) => normalizePermissionName(permission) === required,
      )

    if (matches(overrides.deny)) return false
    if (matches(overrides.allow)) return true

    const roles = Array.isArray(profile.roles)
      ? profile.roles
      : profile.roles
        ? [profile.roles]
        : []
    const inheritedPermissions = [
      profile.effective_permissions,
      profile.effectivePermissions,
      profile.permissions,
      profile.role_permissions,
      profile.rolePermissions,
      profile.role?.permissions,
      ...roles.map((role) => role?.permissions),
      ...(Array.isArray(profile.permissions_override)
        ? [profile.permissions_override]
        : []),
    ].flatMap(permissionNames)

    return inheritedPermissions.some(
      (permission) => normalizePermissionName(permission) === required,
    )
  }

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          accessToken: accessToken.value,
          refreshToken: refreshToken.value,
          user: user.value,
        }),
      )
    } catch {
      /* storage unavailable: session-only login */
    }
  }

  async function login(credentials) {
    loading.value = true
    try {
      const { accessToken: access, refreshToken: refresh, ...profile } = await authApi.login(credentials)
      accessToken.value = access
      refreshToken.value = refresh
      user.value = profile
      persist()
    } finally {
      loading.value = false
    }
  }

  async function fetchMe() {
    user.value = await authApi.me()
    persist()
  }

  function clear() {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }

  return {
    accessToken,
    refreshToken,
    user,
    loading,
    isAuthenticated,
    fullName,
    hasPermission,
    login,
    fetchMe,
    clear,
  }
})
