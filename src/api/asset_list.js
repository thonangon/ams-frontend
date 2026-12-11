import { api } from "./http";

function readError(e) {
  const status =
    e.response?.status ??
    e.status ??
    (typeof e.code === "string" && e.code.startsWith("HTTP_")
      ? Number(e.code.slice(5))
      : undefined);
  const body = e.response?.data ?? e.data;
  return { status, body };
}

function readableError(e) {
  const { status, body } = readError(e);

  console.error("API error:", {
    method: e.config?.method?.toUpperCase(),
    url: e.config?.url,
    status,
    body,
  });

  if (status === undefined) {
    return "Cannot reach the server. Check that Laravel is running and CORS allows this origin.";
  }

  const fieldErrors = body?.errors ?? body?.data;
  if (fieldErrors && typeof fieldErrors === "object" && !Array.isArray(fieldErrors)) {
    const first = Object.values(fieldErrors).flat()[0];
    if (first) return first;
  }

  if (body?.message) return body.message;
  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "Asset not found.";
  if (status === 405) return "This request method is not enabled on the server. Check the API routes.";
  return `Server error (${status}). Check the Laravel log.`;
}

async function send(promise) {
  try {
    const response = await promise;
    return response.data;
  } catch (e) {
    throw new Error(readableError(e));
  }
}

// Finds the array of assets whatever wrapper the backend uses
function toList(body) {
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body?.data?.items)) return body.data.items;
  if (Array.isArray(body?.items)) return body.items;
  return [];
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
    const body = await send(api.get("/assets/list"));
    return toList(body).map(normalizeAsset);
  },

  remove: (id) => send(api.delete(`/assets/${id}`)),
};