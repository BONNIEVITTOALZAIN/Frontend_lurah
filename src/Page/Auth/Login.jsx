import { useState } from "react";
import { Lock, User, Eye, EyeOff, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useAuth } from "../../Context/authContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: "", message: "" });
  const [errors, setErrors] = useState({ username: "", password: "" });
  const { login } = useAuth();
  const navigate = useNavigate();

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: "", message: "" }), 4000);
  };

  const validateForm = () => {
    const newErrors = { username: "", password: "" };
    let isValid = true;

    // Validasi username
    if (!username.trim()) {
      newErrors.username = "Username tidak boleh kosong";
      isValid = false;
    } else if (username.length < 3) {
      newErrors.username = "Username minimal 3 karakter";
      isValid = false;
    }

    // Validasi password
    if (!password) {
      newErrors.password = "Password tidak boleh kosong";
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = "Password minimal 6 karakter";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    // Reset errors
    setErrors({ username: "", password: "" });

    // Validasi form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      await login(username, password);
      showAlert("success", "Login berhasil!");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);

    } catch (error) {
      console.log('Login error:', error);

      const errorMessage = error.response?.data?.message || error.message || "";
      const isActive = error.response?.data?.is_active;

      // Cek status is_active: false/0 = tidak aktif, true/1 = aktif
      if (isActive === false || isActive === 0) {
        showAlert("warning", "Akun Anda telah dinonaktifkan. Silakan hubungi administrator.");
      } else if (errorMessage.toLowerCase().includes("username") ||
        errorMessage.toLowerCase().includes("password") ||
        errorMessage.toLowerCase().includes("salah") ||
        error.response?.status === 401) {
        showAlert("error", "Username atau password salah!");
      } else {
        showAlert("error", errorMessage || "Terjadi kesalahan. Silakan coba lagi.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
          <div className="text-center mb-7">
            {/* LOGO */}
            <img
              src="/logo.png"
              alt="Logo"
              className="w-20 mx-auto mb-3"
            />
            <h2 className="text-2xl font-bold text-gray-800">Masuk Akun</h2>
            <p className="text-gray-500 text-sm mt-1">
              Silakan login untuk melanjutkan
            </p>
          </div>

          {alert.show && (
            <div
              className={`mb-6 p-4 rounded-xl flex items-start gap-3 ${alert.type === "success"
                ? "bg-green-50 border border-green-200"
                : alert.type === "warning"
                  ? "bg-amber-50 border border-amber-200"
                  : "bg-red-50 border border-red-200"
                }`}
            >
              {alert.type === "success" ? (
                <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              ) : alert.type === "warning" ? (
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <p
                className={`text-sm font-medium ${alert.type === "success"
                  ? "text-green-800"
                  : alert.type === "warning"
                    ? "text-amber-800"
                    : "text-red-800"
                  }`}
              >
                {alert.message}
              </p>
            </div>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Masukkan username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) {
                      setErrors({ ...errors, username: "" });
                    }
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleLogin(e);
                    }
                  }}
                  autoComplete="username"
                  name="username"
                  id="username"
                  className={`w-full text-sm pl-10 pr-3 py-3 border rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all ${errors.username ? "border-red-500" : "border-gray-300"
                    }`}
                />
              </div>
              {errors.username && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" />
                  {errors.username}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) {
                      setErrors({ ...errors, password: "" });
                    }
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleLogin(e);
                    }
                  }}
                  autoComplete="current-password"
                  name="password"
                  id="password"
                  className={`w-full text-sm pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all ${errors.password ? "border-red-500" : "border-gray-300"
                    }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" />
                  {errors.password}
                </p>
              )}
            </div>

            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Memproses..." : "Masuk"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          © 2025 Sistem Manajemen Surat Kelurahan 20 Ilir D I Palembang. All rights reserved.
        </p>
      </div>
    </div>
  );
}