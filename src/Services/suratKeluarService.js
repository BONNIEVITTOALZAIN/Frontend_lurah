import api from "../Utils/api";

export const SuratKeluarService = {
  getAll: async (params = {}) => {
    const response = await api.get("/surat-keluar", { params: { per_page: 100, ...params } });
    if (response.data && response.data.data && Array.isArray(response.data.data.data)) {
      response.data.pagination = response.data.data;
      response.data.data = response.data.data.data;
    }
    return response;
  },
  
  create: (data) => api.post("/surat-keluar", data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  
  getById: (id) => api.get(`/surat-keluar/${id}`),
  
  update: (id, data) => {
    return api.post(`/surat-keluar/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  
  delete: (id) => api.delete(`/surat-keluar/${id}`),
  
  downloadFile: (id) => api.get(`/surat-keluar/${id}/download`, { 
    responseType: "blob" 
  }),

  previewFile: async (id, timestamp) => {
    try {
      const res = await api.get(`/surat-keluar/${id}/preview`, {
        responseType: "blob",
        headers: {
          'Cache-Control': 'no-cache',
        }
      });

      const pdfBlob = new Blob([res.data], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(pdfBlob);

      return pdfUrl;
    } catch (error) {
      console.error(`Error preview PDF Surat Keluar ID ${id}:`, error);
      throw error;
    }
  },



};