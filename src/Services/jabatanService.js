import api from "../Utils/api";

export const JabatanService = {
  getAll: () => api.get("/jabatan"),
  create: (data) => api.post("/jabatan", data),
  getById: (id) => api.get(`/jabatan/${id}`),
  update: (id, data) => api.post(`/jabatan/${id}`, data),
  delete: (id) => api.delete(`/jabatan/${id}`),
};
