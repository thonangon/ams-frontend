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

// "2024-03-15T00:00:00.000000Z" -> "2024-03-15"
function toDateInput(value) {
  return value ? String(value).slice(0, 10) : "";
}

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function normalizeDepreciation(d) {
  const cost = toNumber(d.purchase_cost ?? d.cost);
  const salvage = toNumber(d.salvage_value);
  const usefulLife = toNumber(d.useful_life);
  const accumulated = toNumber(d.accumulated_depreciation);

  // Straight-line fallback when the server doesn't send the annual amount
  const annual =
    d.annual_depreciation != null
      ? toNumber(d.annual_depreciation)
      : usefulLife > 0
        ? (cost - salvage) / usefulLife
        : 0;

  const bookValue =
    d.current_book_value ?? d.book_value != null
      ? toNumber(d.current_book_value ?? d.book_value)
      : cost - accumulated;

  return {
    id: d.id,
    assetName: d.asset?.name ?? d.asset_name ?? "-",
    assetTag: d.asset?.asset_tag ?? d.asset_tag ?? "",
    category: d.asset?.category?.name ?? d.category ?? "-",
    purchaseDate: toDateInput(d.purchase_date),
    purchaseCost: cost,
    method: d.method ?? "straight_line",
    usefulLife,
    salvageValue: salvage,
    annualDepreciation: annual,
    yearsElapsed: toNumber(d.years_elapsed),
    accumulatedDepreciation: accumulated,
    bookValue,
  };
}

export function summarizeDepreciations(rows) {
  const totals = { totalCost: 0, accumulated: 0, bookValue: 0 };
  if (!Array.isArray(rows)) return totals;

  rows.forEach((row) => {
    totals.totalCost += row.purchaseCost;
    totals.accumulated += row.accumulatedDepreciation;
    totals.bookValue += row.bookValue;
  });
  return totals;
}

export const depreciationApi = {
  list: async (params = {}) => {
    try {
      const response = await api.get("/depreciations/list", { params });
      return toList(response.data).map(normalizeDepreciation);
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },

  get: async (id) => {
    try {
      if (!id) throw new Error("A depreciation id is required.");
      const response = await api.get(`/depreciations/${id}`);
      return normalizeDepreciation(toItem(response.data));
    } catch (e) {
      throw new Error(serverMessage(e));
    }
  },
};