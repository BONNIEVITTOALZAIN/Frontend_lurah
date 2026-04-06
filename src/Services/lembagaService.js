import api from "../Utils/api";

export const LembagaService = {
  getAll: () => api.get("/lembaga"),
  create: (data) => api.post("/lembaga", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }),
  getById: (id) => api.get(`/lembaga/${id}`),
  update: (id, data) => api.post(`/lembaga/${id}`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  }),
  delete: (id) => api.delete(`/lembaga/${id}`),
};
