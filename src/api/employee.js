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
  const bag = data?.errors ?? data?.data;
  const fields = bag && typeof bag === "object" && !Array.isArray(bag) ? bag : {};
  const messages = Object.values(fields).flat().filter((m) => typeof m === "string");
  return messages.join("\n") || data?.message || e.message;
}

// "1995-05-20T00:00:00.000000Z" -> "1995-05-20" (for <input type="date">)
function toDateInput(value) {
  return value ? String(value).slice(0, 10) : "";
}

export function normalizeEmployee(e) {
  const firstName = e.firstname ?? e.first_name ?? e.FirstName ?? "";
  const lastName = e.lastname ?? e.last_name ?? e.LastName ?? "";

  return {
    id: e.id,
    firstName,
    lastName,
    name: `${firstName} ${lastName}`.trim() || e.name || "-",
    email: e.email ?? e.Email ?? "",
    phone: e.phone ?? e.Phone ?? "",
    departmentId: e.departmentId ?? e.DepartmentID ?? e.department_id ?? e.department?.id ?? null,
    department: e.department?.name ?? "-",
    occupationId: e.occupation_id ?? e.occupation?.id ?? null,
    occupation: e.occupation?.name ?? "-",
    gender: e.gender ?? "",
    birthdate: toDateInput(e.birthdate),
    joinDate: toDateInput(e.joined_date),
    role: e.role ?? e.user?.role?.name ?? "",
    status: e.status ?? e.Status ?? "active",
    username: e.username ?? e.user?.username ?? "",
    photoPath: e.photo_path ?? "",
    joinedAt: e.joined_date ?? e.created_at ?? null,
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

  create: async (formData) => {
    try {
      const response = await api.post("/employees", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return toItem(response.data);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  update: async (id, formData) => {
    try {
      const response = await api.post(`/employees/update/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return toItem(response.data);
    } catch (e) {
      console.error("employeeApi.update error:", e.response?.data || e.message);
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
      if (!response.data) {
        throw new Error("No data received from the server");
      }
      return toList(response.data).map((o) => ({ id: o.id, name: o.name ?? "" }));
    } catch (e) {
      let message = "Failed to load occupations. Please try again later.";
      if (e.response) {
        const errData = e.response.data;
        message =
          errData?.message ||
          errData?.error ||
          `Server error (${e.response.status})`;
      }
      throw new Error(serverMessage(e));
    }
  },
};