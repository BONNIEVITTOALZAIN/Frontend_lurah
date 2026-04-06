import api from "../Utils/api";

export const AuthService = {
  login: (data) => api.post("/login", data),
  logout: () => api.post("/logout"),
};
