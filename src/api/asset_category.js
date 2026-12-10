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
  if (status === 404) return "Category not found.";
  if (status === 405) return "This request method is not enabled on the server. Check the API routes.";
  if (status === 422) return "Please check the form and try again.";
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

function toList(body) {
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body?.data?.items)) return body.data.items;
  if (Array.isArray(body?.items)) return body.items;
  return [];
}

function toItem(body) {
  return body?.data?.item ?? body?.data ?? body?.item ?? body;
}

export const assetCategoryApi = {
  list: async () => toList(await send(api.get("/asset-categories/list"))),

  create: async (payload) =>
    toItem(await send(api.post("/asset-categories", payload))),

  update: async (id, payload) =>
    toItem(await send(api.put(`/asset-categories/${id}`, payload))),

  remove: (id) => send(api.delete(`/asset-categories/${id}`)),
};