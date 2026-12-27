import { api } from './http'

export const reportAssetsApi = {
  reportListAssets: async (payload = {}) => {
    try {
      const response = await api.get('/asset-reports', { params: payload })
      if(!response.data) {
        throw new Error('No data received from the server', response.config)
      }

      const reportData = response.data?.data
      if (Array.isArray(reportData?.items)) {
        return reportData.items
      }
      if (!Array.isArray(reportData?.data)) {
        throw new Error('Unexpected response structure from the server.')
      }

      return reportData.data.flatMap((category) => {
        if (!Array.isArray(category?.assets)) {
          throw new Error('Unexpected asset group structure from the server.')
        }
        return category.assets
      })
    } catch (error) {
        let message = "Failed to load asset reports. Please try again later.";
        if (error.response) {
            const errData = error.response.data;
            message =
                errData?.message ||
                errData?.error ||
                `Server error (${error.response.status})`;
            
        }
      throw error
    }
  },

  getReportHistory: async (params = {}) => {
    try {
      const response = await api.get('/reports', { params })
      if(!response.data) {
        throw new Error('No data received from the server', response.config)
      }
      return response.data
    } catch (error) {
      let message = "Failed to load report history. Please try again later.";
      if (error.response) {
        const errData = error.response.data;
        console.log('getReportHistory error response:', errData)
        message =
          errData?.message ||
          errData?.error ||
          `Server error (${error.response.status})`;
      }
      throw new Error(message, error.config);
    }
  },

  exportAssetReports: async ({
    start_date,
    end_date,
    department_id,
    category_id,
    status,
    format = 'xlsx',
  } = {}) => {
    try {
      if (!start_date || !end_date) {
        throw new Error('Start date and end date are required to export asset reports.')
      }
      if (!['xlsx', 'pdf'].includes(format)) {
        throw new Error('Export format must be xlsx or pdf.')
      }

      const response = await api.get('/asset-reports/export', {
        params: { start_date, end_date, department_id, category_id, status, format },
        responseType: 'blob',
      })
      if(!response.data) {
        throw new Error('No data received from the server', response.config)
      }
      return response.data
    } catch (error) {
        let message = "Failed to export asset reports. Please try again later.";
        if (error.response) {
            const errData = error.response.data;
            message =
                errData?.message ||
                errData?.error ||
                `Server error (${error.response.status})`;
        }
      throw error
    }
  },

}
