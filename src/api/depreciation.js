import { api } from "./http";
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
      if (!response.data) {
        throw new Error("No data received from the server");
      }
      return response.data?.data.items || [];
    } catch (e) {
      let message = "Failed to load depreciations. Please try again later.";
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
      if (!id) throw new Error("A depreciation id is required.");
      const response = await api.get(`/depreciations/${id}`);
      if (!response.data) {
        throw new Error("No data received from the server");
      }
      return response.data;
    } catch (e) {
      let message = "Failed to load depreciation. Please try again later.";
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