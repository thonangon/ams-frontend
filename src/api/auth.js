import { http } from './http'

function unwrapLogin(payload) {
  const data = payload?.data ?? payload
  return {
    accessToken: data.access_token ?? data.accessToken,
    refreshToken: data.refresh_token ?? data.refreshToken,
    ...(data.user ?? {}),
  }
}

// skipAuth: these calls must not carry (or refresh) a bearer token.
export const authApi = {
  login: ({ email, password }) =>
    http
      .post('/user/login', { email, password, expiresInMins: 30 }, { skipAuth: true })
      .then((r) => unwrapLogin(r.data)),

  me: () =>
    http.get('/me').then((r) => {
      const data = r.data?.data ?? r.data
      return data.user ?? data
    }),
}