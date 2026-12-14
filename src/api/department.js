import { api } from "./http";

function toList(body) {
  return [body?.data?.items, body?.data, body?.items, body].find(Array.isArray) ?? [];
}

export function normalizeDepartment(d) {
  return {
    id: d.id,
    name: d.name ?? d.Name ?? "-",
    code: d.code ?? d.Code ?? "",
    organizationId: d.organization_id ?? null,
    organization: d.organization?.name ?? "Head Office",
    head: "-",
    headEmail: "",
    members: Number(d.total_members ?? 0),
    location: d.location ?? "-",
    description: d.description ?? "",
    budget: Number(d.annual_budget ?? 0),
    status: "Active",
  };
}

export const departmentApi = {
  list: async () => {
    try {
      const response = await api.get("/departments/list");
      return toList(response.data).map(normalizeDepartment);
    } catch (e) {
      const data = e.response?.data;
      const fields = data?.data ?? data?.errors ?? {};
      throw new Error(
        Object.values(fields).flat().join("\n") || data?.message || e.message
      );
    }
  },

  create: async (payload) => {
    try {
      const response = await api.post("/departments", payload);
      return response.data?.data ?? response.data;
    } catch (e) {
      const data = e.response?.data;
      const fields = data?.data ?? data?.errors ?? {};
      throw new Error(
        Object.values(fields).flat().join("\n") || data?.message || e.message
      );
    }
  },

  update: async (id, payload) => {
    try {
      const response = await api.put(`/departments/${id}`, payload);
      return response.data?.data ?? response.data;
    } catch (e) {
      const data = e.response?.data;
      const fields = data?.data ?? data?.errors ?? {};
      throw new Error(
        Object.values(fields).flat().join("\n") || data?.message || e.message
      );
    }
  },

  remove: async (id) => {
    try {
      const response = await api.delete(`/departments/${id}`);
      return response.data;
    } catch (e) {
      const data = e.response?.data;
      throw new Error(data?.message || e.message);
    }
  },
};

export const organizationApi = {
  list: async () => {
    try {
      const response = await api.get("/organizations/list");
      return toList(response.data).map((o) => ({
        id: o.id,
        name: o.name ?? o.Name ?? "",
      }));
    } catch (e) {
      const data = e.response?.data;
      throw new Error(data?.message || e.message);
    }
  },
};