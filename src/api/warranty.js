import { api } from "./http";

export const WARRANTY_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  EXPIRED: "expired",
};


const EXPIRING_SOON_DAYS = 30;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

function toList(body) {
  return [body?.data?.items, body?.data, body?.items, body].find(Array.isArray) ?? [];
}

function toItem(body) {
  return body?.data?.item ?? body?.data ?? body?.item ?? body;
}


function serverMessage(e) {
  const data = e.response?.data;
  const bag = data?.errors ?? data?.data;
  const fields = bag && typeof bag === "object" && !Array.isArray(bag) ? bag : {};
  const messages = Object.values(fields).flat().filter((m) => typeof m === "string");
  return messages.join("\n") || data?.message || e.message;
}


function toDateInput(value) {
  return value ? String(value).slice(0, 10) : "";
}


function daysRemaining(endDate) {
  if (!endDate) return null;
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.round((end - today) / MS_PER_DAY);
}

function computeStatus(endDate) {
  const days = daysRemaining(endDate);
  if (days === null) return null;
  if (days < 0) return WARRANTY_STATUS.EXPIRED;
  if (days <= EXPIRING_SOON_DAYS) return WARRANTY_STATUS.INACTIVE;
  return WARRANTY_STATUS.ACTIVE;
}

export function normalizeWarranty(w) {
  return {
    id: w.id,
    assetName: w.asset?.name ?? w.asset_name ?? "-",
    assetTag: w.asset?.asset_tag ?? w.asset_tag ?? "",
    category: w.asset?.category?.name ?? w.category ?? "-",
    provider: w.provider ?? w.warranty_provider ?? "-",
    startDate: toDateInput(w.start_date),
    endDate: toDateInput(w.end_date),
    daysRemaining: w.days_remaining ?? daysRemaining(w.end_date),
    status: w.status ?? computeStatus(w.end_date),
  };
}

export function summarizeWarranties(rows) {
  const counts = { active: 0, inactive: 0, expired: 0 };
  if (!Array.isArray(rows)) return counts;

  rows.forEach((row) => {
    if (row.status === WARRANTY_STATUS.ACTIVE) counts.active++;
    else if (row.status === WARRANTY_STATUS.INACTIVE) counts.inactive++;
    else if (row.status === WARRANTY_STATUS.EXPIRED) counts.expired++;
  });
  return counts;
}

export const warrantyApi = {
  list: async (params = {}) => {
    try {
      const response = await api.get("/warranties/list", { params });
      if (!response.data) {
        throw new Error("No data received from the server");
      }
      return toList(response.data).map(normalizeWarranty);
    } catch (e) {
      let message = "Failed to load warranties. Please try again later.";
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

  get: async (id) => {
    try {
      if (!id) throw new Error("A warranty id is required.");
      const response = await api.get(`/warranties/${id}`);
      if (!response.data) {
        throw new Error("No data received from the server");
      }
      return normalizeWarranty(toItem(response.data));
    } catch (e) {
      let message = "Failed to load warranty. Please try again later.";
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