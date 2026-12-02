import { api } from './http'

export const permissionsApi = {
  listPermissions: () =>
    api.get('/permissions').then((response) => response.data),

  listRoles: () => api.get('/roles').then((response) => response.data),

  getRolePermissions: (roleId) =>
    api
      .get(`/roles/${encodeURIComponent(roleId)}/permissions`)
      .then((response) => response.data),

  assignRolePermission: (roleId, permissionId) =>
    api
      .post(
        `/roles/${encodeURIComponent(roleId)}/permissions/${encodeURIComponent(permissionId)}`,
      )
      .then((response) => response.data),

  removeRolePermission: (roleId, permissionId) =>
    api
      .delete(
        `/roles/${encodeURIComponent(roleId)}/permissions/${encodeURIComponent(permissionId)}`,
      )
      .then((response) => response.data),
}
