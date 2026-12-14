import { api } from "./http";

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

// Field messages from Laravel, or the server's own message
function serverMessage(e) {
  const data = e.response?.data;
  const fields = data?.errors ?? data?.data ?? {};
  const messages = Object.values(fields).flat().filter((m) => typeof m === "string");
  return messages.join("\n") || data?.message || e.message;
}

export const assetCategoryApi = {
  list: async () => {
    try {
      const response = await api.get("/asset-categories/list");
      return toList(response.data);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  create: async (payload) => {
    try {
      const response = await api.post("/asset-categories", payload);
      return toItem(response.data);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  update: async (id, payload) => {
    try {
      const response = await api.put(`/asset-categories/${id}`, payload);
      return toItem(response.data);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  remove: async (id) => {
    try {
      const response = await api.delete(`/asset-categories/${id}`);
      return response.data;
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },
};