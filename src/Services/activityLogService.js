import api from "../Utils/api";

export const ActivityLogService = {
  getAll: async (params = {}) => {
    const response = await api.get("/activity-logs", { params: { per_page: 100, ...params } });
    if (response.data && response.data.data && Array.isArray(response.data.data.data)) {
      response.data.pagination = response.data.data;
      response.data.data = response.data.data.data;
    }
    return response;
  },
  clear: () => api.delete("/activity-logs/clear"),
};
