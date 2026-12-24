import { api } from "./http";

const label = (value) => {
  if (value == null) return "";
  if (typeof value === "object") {
    return String(value.label ?? value.name ?? value.value ?? "");
  }
  return String(value);
};

export function toRow(a) {
  const warranty = a?.warranty ?? {};
  return {
    id: a.id,
    code: a.asset_tag ?? a.code ?? "",
    name: a.name ?? "",
    description: a.description ?? "",
    category: label(a.asset_category ?? a.category),
    location: label(a.current_location ?? a.location),
    assignedTo: label(a.assigned_to ?? a.assignedTo ?? a.assigned_user),
    status: label(a.status),
    serialNumber: a.serial_number ?? "",
    purchaseDate: a.purchase_date ?? "",
    purchaseCost: a.purchase_cost ?? "",
    currentValue: a.current_value ?? "",
    usefulLife: a.useful_life_years ?? a.useful_life ?? "",
    salvageValue: a.salvage_value ?? "",
    depreciationMethod: a.depreciation_method ?? "",
    accumulatedDepreciation: a.accumulated_depreciation,
    bookValue: a.book_value,
    supplier: label(a.supplier),
    warrantyProvider: warranty.provider ?? "",
    warrantyExpiry: warranty.end_date ?? "",
    notes: a.notes ?? "",
    raw: a,
  };
}

function toList(body) {
  const candidates = [
    body?.data?.items,
    body?.data?.data,
    body?.data?.assets,
    body?.data,
    body?.items,
    body?.assets,
    body,
  ];
  return candidates.find(Array.isArray) ?? [];
}

function unwrapAsset(body) {
  const looksLikeAsset = (o) =>
    o && typeof o === "object" && !Array.isArray(o) &&
    ("id" in o || "asset_tag" in o || "name" in o);

  const queue = [body];
  const seen = new Set();
  while (queue.length) {
    const cur = queue.shift();
    if (!cur || typeof cur !== "object" || seen.has(cur)) continue;
    seen.add(cur);
    if (looksLikeAsset(cur)) return cur;
    for (const key of ["data", "asset", "item", "result", "record"]) {
      if (cur[key]) queue.push(cur[key]);
    }
  }
  return body?.data ?? body ?? {};
}

// Builds a readable Error from a failed request (e.g. Laravel 422 field errors)
function toApiError(e) {
  const body = e?.response?.data ?? null;
  const fields = body?.errors && typeof body.errors === "object" ? body.errors : {};
  const lines = Object.entries(fields).flatMap(([field, value]) =>
    (Array.isArray(value) ? value : [value]).map((m) => `${field}: ${m}`)
  );
  const err = new Error(lines.join("\n") || body?.message || e?.message || "Request failed.");
  err.status = e?.response?.status;
  err.fields = fields;
  return err;
}

export const assetsApi = {
  list: async () => {
    try {
      const response = await api.get("/assets/list");
      return toList(response.data).map(toRow);
    } catch (e) {
      throw toApiError(e);
    }
  },

  get: async (id) => {
    try {
      const response = await api.get(`/assets/${id}`);
      return toRow(unwrapAsset(response.data));
    } catch (e) {
      throw toApiError(e);
    }
  },

  update: async (id, payload) => {
    try {
      const response = await api.put(`/assets/${id}`, payload);
      return toRow(unwrapAsset(response.data));
    } catch (e) {
      throw toApiError(e);
    }
  },

  listLocations: async () => {
    try {
      const response = await api.get("/locations/list");
      return toList(response.data);
    } catch (e) {
      throw toApiError(e);
    }
  },

  remove: async (id) => {
    try {
      const response = await api.delete(`/assets/${id}`);
      return response.data;
    } catch (e) {
      throw toApiError(e);
    }
  },
};