import { api } from './http'
import { asUser } from './normalize'

function unwrapLogin(payload) {
  const data = payload?.data ?? payload
  const profile = { ...(data.user ?? {}) }
  const permissionKeys = [
    'permissions',
    'effective_permissions',
    'role_permissions',
    'permission_overrides',
    'permissions_override',
  ]
  permissionKeys.forEach((key) => {
    if (profile[key] == null && data[key] != null) profile[key] = data[key]
  })
  return {
    accessToken: data.access_token ?? data.accessToken,
    refreshToken: data.refresh_token ?? data.refreshToken,
    ...profile,
  }
}

export const authApi = {
  login: ({ email, password }) =>
    api
      .post('/user/login', { email, password, expiresInMins: 30 }, { skipAuth: true })
      .then((r) => unwrapLogin(r.data)),
  signup: ({ email, password, firstName, lastName }) =>
    api
      .post(
        '/user/signup',
        { email, password, firstName, lastName },
        { skipAuth: true },
      )
      .then((r) => unwrapLogin(r.data)),
  logout: () => api.post('/user/logout'),

  me: () => api.get('/me').then((r) => asUser(r.data)),
}