import { api } from './http'

export const assetsApi = {
  listCategories: async () => {
    try {
      const response = await api.get('/asset-categories/list')
      if(!response.data) {
        throw new Error('No data received from the server')
      }

      return response.data?.data.items
    } catch (error) {
      let message = "Failed to load categories. Please try again later.";

      if (error.response) { 
        const errData = error.response.data;
        message =
          errData?.message ||
          errData?.error ||
          `Server error (${error.response.status})`;
      } else if (error.request) {
        message = "Cannot reach the server. Check your connection.";
      } else {
        message = error.message || "Unexpected error";
        console.error("categories failed:", message, error);
      }

    }
  },

  listLocations: async () => {
    try {
      const response = await api.get('/locations/list')

      if(!response.data) {
        throw new Error('No data received from the server')
      }

      return response.data?.data.items
    } catch (error) {
      let message = "Failed to load locations. Please try again later.";

      if (error.response) {
        const errData = error.response.data;
        message =
          errData?.message ||
          errData?.error ||
          `Server error (${error.response.status})`;
      } else if (error.request) {
        message = "Cannot reach the server. Check your connection.";
      } else {
        message = error.message || "Unexpected error";
      }

      console.error("locations failed:", message, error);

      return null;
    }
  },

  create: async (asset) => {
    try {
      const response = await api.post('/assets', asset)
      console.log('Asset created successfully:', response.data)
      return response.data
    } catch (error) {
      let message = "Failed to create asset. Please try again later.";

      if (error.response) {
        const errData = error.response.data;
        message =
          errData?.message ||
          errData?.error ||
          `Server error (${error.response.status})`;
      } else if (error.request) {
        message = "Cannot reach the server. Check your connection.";
      } else {
        message = error.message || "Unexpected error";
      }

      console.error("asset creation failed:", message, error);

      throw new Error(message);
    }
  },
}