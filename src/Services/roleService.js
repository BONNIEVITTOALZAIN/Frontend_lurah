import api from "../Utils/api";

export const RoleService = {
  getAll: () => api.get("/roles"),
  create: (data) => api.post("/roles", data),
  getById: (id) => api.get(`/roles/${id}`),
  update: (id, data) => api.post(`/roles/${id}`, data),
  delete: (id) => api.delete(`/roles/${id}`),
};
