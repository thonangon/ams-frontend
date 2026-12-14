import { api } from "./http";

function toList(body) {
  return [body?.data?.items, body?.data, body?.items, body].find(Array.isArray) ?? [];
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

export function normalizeEmployee(e) {
  const firstName = e.firstname ?? e.first_name ?? "";
  const lastName = e.lastname ?? e.last_name ?? "";

  return {
    id: e.id,
    firstName,
    lastName,
    name: `${firstName} ${lastName}`.trim() || e.name || "-",
    email: e.email ?? "",
    phone: e.phone ?? "",
    departmentId: e.departmentId ?? e.department_id ?? e.department?.id ?? null,
    department: e.department?.name ?? "-",
    occupationId: e.occupation_id ?? e.occupation?.id ?? null,
    occupation: e.occupation?.name ?? "-",
    gender: e.gender ?? "",
    birthdate: e.birthdate ?? "",
    username: e.username ?? e.user?.username ?? "",
    photoPath: e.photo_path ?? "",
    joinedAt: e.created_at ?? null,
  };
}

export const employeeApi = {
  list: async () => {
    try {
      const response = await api.get("/employees/list");
      return toList(response.data).map(normalizeEmployee);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  create: async (payload) => {
    try {
      const response = await api.post("/employees", payload);
      return toItem(response.data);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  update: async (id, payload) => {
    try {
      const response = await api.put(`/employees/${id}`, payload);
      return toItem(response.data);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  remove: async (id) => {
    try {
      const response = await api.delete(`/employees/${id}`);
      return response.data;
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },
};

export const occupationApi = {
  list: async () => {
    try {
      const response = await api.get("/occupations");
      return toList(response.data).map((o) => ({ id: o.id, name: o.name ?? "" }));
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },
};