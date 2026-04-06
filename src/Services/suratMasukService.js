import api from "../Utils/api";

export const SuratMasukService =  {
  getAll: async (params = {}) => {
    const response = await api.get("/surat-masuk", { params: { per_page: 100, ...params } });
    if (response.data && response.data.data && Array.isArray(response.data.data.data)) {
      response.data.pagination = response.data.data;
      response.data.data = response.data.data.data;
    }
    return response;
  },
  create: (data) => api.post("/surat-masuk", data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  getById: async (id) => api.get(`/surat-masuk/${id}`),
  update: (id, data) => api.post(`/surat-masuk/${id}`, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  delete: (id) => api.delete(`/surat-masuk/${id}`),
  downloadFile: (id) => api.get(`/surat-masuk/${id}/download` , { responseType: "blob" }),

  // PREVIEW FILE (Iframe)
  previewFile: async (id, timestamp) => {
    try {
      const res = await api.get(`/surat-masuk/${id}/preview`, {
        responseType: "blob",
        headers: {
          'Cache-Control': 'no-cache',
        }
      });

      const pdfBlob = new Blob([res.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);

      return pdfUrl;
    } catch (error) {
      console.error(`Error preview PDF Surat Masuk ID ${id}:`, error);
      throw error;
    }
  },
};