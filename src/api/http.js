import axios from 'axios'

/** Normalised error thrown by every API call. `code` maps to `errors.*` in the locale files. */
export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', data = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.data = data
  }
}

export const isCancel = axios.isCancel

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

/*
 * The interceptors need the auth store and the i18n instance, but those import this file.
 * To avoid a circular import, main.js calls setupHttp() once and hands in the callbacks.
 */
let hooks = {
  getAccessToken: () => null,
  onAuthFailure: () => {},
  getLocale: () => 'en',
}

export function setupHttp(custom) {
  hooks = { ...hooks, ...custom }
}

http.interceptors.request.use((config) => {
  const token = hooks.getAccessToken()
  if (token && !config.skipAuth) config.headers.Authorization = `Bearer ${token}`
  config.headers['Accept-Language'] = hooks.getLocale()
  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isCancel(error)) throw error

    const original = error.config
    if (error.response?.status === 401 && original && !original._retried && !original.skipAuth) {
      original._retried = true
      hooks.onAuthFailure()
    }
    throw toApiError(error)
  },
)

function toApiError(error) {
  if (error.response) {
    const { status, data } = error.response
    return new ApiError(data?.message || error.message, { status, data, code: `HTTP_${status}` })
  }
  if (error.code === 'ECONNABORTED') return new ApiError('Request timed out', { code: 'TIMEOUT' })
  return new ApiError('Network error', { code: 'NETWORK' })
}
