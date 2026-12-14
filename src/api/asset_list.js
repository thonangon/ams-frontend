import { api } from "./http";

function toList(body) {
  return [body?.data?.items, body?.data, body?.items, body].find(Array.isArray) ?? [];
}

// Turns a relation or a plain value into display text
const label = (value, key = "name") => {
  if (value == null || value === "") return "-";
  if (typeof value === "object") return value[key] ?? "-";
  return String(value);
};

// Maps the backend asset into the shape the table uses
export function normalizeAsset(a) {
  return {
    id: a.id,
    code: a.code ?? a.asset_code ?? `AST-${String(a.id).padStart(4, "0")}`,
    name: a.name ?? "-",
    category: label(a.category ?? a.asset_category),
    brand: label(a.brand),
    assignedTo: label(a.assigned_to ?? a.assignedTo ?? a.assigned_user ?? a.assignedUser),
    purchaseDate: a.purchase_date ?? a.purchaseDate ?? "-",
    status: label(a.status, "label"),
  };
}

export const assetsApi = {
  list: async () => {
    try {
      const response = await api.get("/assets/list");
      return toList(response.data).map(normalizeAsset);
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
      const response = await api.delete(`/assets/${id}`);
      return response.data;
    } catch (e) {
      const data = e.response?.data;
      throw new Error(data?.message || e.message);
    }
  },
};