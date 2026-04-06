import { useState } from 'react';
import {
  Home,
  Inbox,
  Send,
  Archive,
  LogOut,
  Settings,
  Landmark,
  SquareChartGantt,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../../Context/authContext';
import { NavLink } from "react-router-dom";

export default function Sidebar({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { logout } = useAuth();
  const user = JSON.parse(sessionStorage.getItem("user")) || null;
  const userName = user?.name;
  const role = sessionStorage.getItem("role") || null;

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: Inbox, label: 'Surat Masuk', path: '/surat-masuk' },
    { icon: Send, label: 'Surat Keluar', path: '/surat-keluar' },
    { icon: Archive, label: 'Arsip Digital', path: '/arsip-digital' },
    { icon: Landmark, label: 'Lembaga', path: '/lembaga' },
  ];


  if (role?.toLowerCase() === 'admin') {
    menuItems.push({
      icon: Settings,
      label: 'Pengaturan',
      path: '/setting'
    });
  }

  if (
    role?.toLowerCase() === 'admin' ||
    role?.toLowerCase() === 'pimpinan'
  ) {
    menuItems.push({
      icon: SquareChartGantt,
      label: 'Laporan',
      path: '/laporan'
    });
  }

  const handleLogout = async () => {
    try {
      await AuthService.logout();
    } catch (err) {
      console.log("Logout API error:", err);
    }
    logout();
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Overlay */}
      <div 
        className={`md:hidden fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 md:relative flex-shrink-0 bg-white border-r border-gray-200 transition-all duration-300 overflow-hidden shadow-2xl md:shadow-none ${
          isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 md:translate-x-0 md:w-0'
        }`}
      >
        <div className="p-4">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl overflow-hidden">
              <img src="/logo.png" alt="Logo" className='w-full h-full object-cover' />
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-800">Arsip Digital</h1>
              <p className="text-xs text-gray-500">Kelurahan 20 Ilir D I Palembang</p>
            </div>
          </div>

          {/* Menu Items */}
          <nav className="space-y-1">
            {menuItems.map((item, index) => (
              <NavLink
                key={index}
                to={item.path}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {isSidebarOpen ? (
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                ) : (
                  <ArrowRight className="w-5 h-5 text-gray-600" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className="text-right hidden md:block">
                  <p
                    title={`Selamat Datang, ${userName}!`}
                    className="text-sm font-semibold text-gray-800 truncate max-w-[150px] leading-tight"
                  >
                    {userName || "User"}
                  </p>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mt-0.5 truncate max-w-[150px]">
                    {role || "Role"}
                  </p>
                </div>
                <div className="relative group cursor-pointer">
                  <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-full flex items-center justify-center shadow-md ring-2 ring-white group-hover:shadow-lg group-hover:scale-105 transition-all duration-300">
                    <span className="text-white font-bold text-sm tracking-wide">
                      {userName ? userName.charAt(0).toUpperCase() : "U"}
                    </span>
                  </div>
                  {/* Status Indicator */}
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <button 
                  onClick={handleLogout} 
                  className="ml-2 flex items-center justify-center w-10 h-10 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 relative group"
                  title="Keluar"
                >
                  <span className="absolute inset-0 bg-red-100 rounded-xl scale-0 group-hover:scale-100 transition-transform duration-300 origin-center"></span>
                  <LogOut className="w-5 h-5 relative z-10" />
                </button>
              </div>
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}