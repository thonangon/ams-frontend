/** Helpers for the different envelope shapes the API can return. */

export function unwrap(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data
  }
  return payload
}

export function asArray(value, keys = []) {
  const payload = unwrap(value)
  if (Array.isArray(payload)) return payload
  for (const key of keys) {
    if (Array.isArray(payload?.[key])) return payload[key]
  }
  return []
}

export function permissionName(permission) {
  if (typeof permission === 'string') return permission
  const nested = permission?.permission
  const name =
    permission?.name ??
    (typeof nested === 'string' ? nested : nested?.name) ??
    permission?.permission_name ??
    permission?.key
  return typeof name === 'string' ? name : null
}

export function permissionId(permission) {
  return permission?.id ?? permission?.permission_id ?? permission?.permission?.id ?? null
}

function toNames(value) {
  if (value == null) return []
  const list = Array.isArray(value) ? value : [value]
  return list.map(permissionName).filter(Boolean)
}


export function readOverrides(user) {

  const legacy = user?.permissions_override
  const source =
    user?.permission_overrides ??
    user?.overrides ??
    (legacy && !Array.isArray(legacy) ? legacy : null)
  const result = { allow: new Set(), deny: new Set() }
  if (!source) return result

  if (Array.isArray(source)) {
    source.forEach((entry) => {
      const name = permissionName(entry)
      if (!name) return
      const effect = String(entry?.effect ?? entry?.type ?? entry?.state ?? '').toLowerCase()
      const denied =
        entry?.denied === true || entry?.allowed === false || effect === 'deny'
      if (denied) result.deny.add(name)
      else result.allow.add(name)
    })
    return result
  }

  toNames(source.allow ?? source.allowed ?? source.granted ?? []).forEach((name) =>
    result.allow.add(name),
  )
  toNames(source.deny ?? source.denied ?? source.revoked ?? []).forEach((name) =>
    result.deny.add(name),
  )
  return result
}

export function permissionNames(value) {
  const payload = unwrap(value)
  if (Array.isArray(payload)) return toNames(payload)
  for (const key of ['permissions', 'effective_permissions', 'role_permissions', 'items']) {
    if (Array.isArray(payload?.[key])) return toNames(payload[key])
  }
  return []
}

export function asUser(value) {
  const payload = unwrap(value)
  const user = payload?.user ?? payload ?? null
  if (!user) return null

  const profile = { ...user }
  const permissionKeys = [
    'permissions',
    'effective_permissions',
    'role_permissions',
    'permission_overrides',
    'permissions_override',
  ]
  permissionKeys.forEach((key) => {
    if (profile[key] == null && payload?.[key] != null) profile[key] = payload[key]
  })
  return profile
}
