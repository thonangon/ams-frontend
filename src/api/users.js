import { api } from './http'

const segment = (value) => encodeURIComponent(String(value))

export const usersApi = {
  list: (params = {}) => api.get('/users', { params }).then((response) => response.data),

  get: (id) => api.get(`/users/${segment(id)}`).then((response) => response.data),

  getPermissionOverrides: (id) =>
    api
      .get(`/users/${segment(id)}/permission-overrides`)
      .then((response) => response.data),

  updatePermissionOverrides: (id, { allow = [], deny = [] }) =>
    api
      .patch(`/users/${segment(id)}/permission-overrides`, { allow, deny })
      .then((response) => response.data),
}
