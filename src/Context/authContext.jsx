import { createContext, useContext, useState } from "react";
import { AuthService } from "../services/authService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(sessionStorage.getItem("user")) || null
  );

  const [token, setToken] = useState(sessionStorage.getItem("token") || null);

  // LOGIN memakai authService
  const login = async (username, password) => {
    const res = await AuthService.login({ username, password });
    const data = res.data;

    if (data.user?.is_active === 0 || data.user?.is_active === false) {
      throw new Error('Akun Anda telah dinonaktifkan');
    }
    
    sessionStorage.setItem("user", JSON.stringify(data.user));
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("role", data.role.name);


    setUser(data.user);
    setToken(data.token);

    return data; 
  };

 const logout = () => {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");

    setUser(null);
    setToken(null);

    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
