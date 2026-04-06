import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./Context/authContext";
import ProtectedRoute from "./Auth/ProtectedRoute";
import { lazy, Suspense } from 'react';

const Login = lazy(() => import("./Page/Auth/Login"));
const Layout = lazy(() => import("./Page/layouts/Layout"));
const Dashboard = lazy(() => import("./Page/dashboard/dashboard"));
const SuratMasuk = lazy(() => import("./Page/surat-masuk/suratMasuk"));
const SuratMasukDetail = lazy(() => import("./Page/surat-masuk/suratMasukDetail"));
const SuratKeluar = lazy(() => import("./Page/surat-keluar/suratKeluar"));
const Lembaga = lazy(() => import("./Page/lembaga/lembaga"));
const Laporan = lazy(() => import("./Page/laporan/laporan"));
const ArsipDigital = lazy(() => import("./Page/arsipDigital/arsipDigital"));
const Settings = lazy(() => import("./Page/setting/setting"));
const Forbidden = lazy(() => import("./Auth/forbidden"));
const SuratKeluarDetail = lazy(() => import("./Page/surat-keluar/suratKeluarDetail"));

function App() {
  return (
    <AuthProvider>
      <Router>
          <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>}>
            <Routes>

              {/* Public Route */}
              <Route path="/" element={<Login />} />
              <Route path="/forbidden" element={<Forbidden />} />


              <Route
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                {/* Semua role bisa */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Surat Masuk */}
                <Route
                  path="/surat-masuk/:id"
                  element={
                    <SuratMasukDetail />
                  }
                />

                <Route
                  path="/surat-masuk"
                  element={
                      <SuratMasuk/>
                  }
                />
                
                <Route
                  path="/surat-keluar"
                  element={
                      <SuratKeluar/>
                  }
                />

                <Route
                  path="/surat-keluar/:id"
                  element={
                    <SuratKeluarDetail/>
                  }
                />

                <Route
                  path="/lembaga"
                  element={
                      <Lembaga/>
                  }
                />
                
                <Route
                  path="/laporan"
                  element={
                    <ProtectedRoute allowedRoles={['Admin', 'Pimpinan']}>
                      <Laporan/>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/arsip-digital"
                  element={
                      <ArsipDigital/>
                  }
                />

                <Route
                  path="/setting"
                  element={
                    <ProtectedRoute allowedRoles={['Admin']}>
                      <Settings />
                    </ProtectedRoute>
                  }
                />

              </Route>
            </Routes>
          </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;
