import React, { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useTranslation } from "../components/LanguageContext";
import { 
  LayoutDashboard, Users, UserCheck, Car, Store, 
  FileText, BarChart3, Settings, LogOut, Menu, X, Bell,
  ChevronLeft
} from "lucide-react";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Seller Approvals", path: "/admin/sellers", icon: UserCheck },
    { name: "User Management", path: "/admin/users", icon: Users },
    { name: "Car Listings", path: "/admin/cars", icon: Car },
    { name: "Blog Management", path: "/admin/blogs", icon: FileText },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {/* Sidebar */}
      <aside 
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } transition-all duration-300 bg-gray-900 text-white flex flex-col z-20 shadow-2xl relative`}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
          <Link to="/" className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="text-red-600 font-black text-2xl tracking-tighter">ZEMEN</span>
            {sidebarOpen && <span className="font-bold text-lg text-white">ADMIN</span>}
          </Link>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition"
          >
            {sidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Sidebar User Info (Collapsible) */}
        {sidebarOpen && (
          <div className="p-4 border-b border-gray-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-black text-white shrink-0">
              {user?.full_name?.charAt(0) || "A"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold truncate">{user?.full_name}</p>
              <p className="text-[10px] text-red-400 font-black tracking-widest uppercase">Administrator</p>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    title={item.name}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl transition duration-200 ${
                      isActive 
                        ? "bg-red-600 text-white font-bold shadow-lg shadow-red-600/20" 
                        : "text-gray-400 hover:bg-gray-800 hover:text-white font-medium"
                    }`}
                  >
                    <item.icon className={`w-5 h-5 shrink-0 ${isActive ? "text-white" : "text-gray-400"}`} />
                    {sidebarOpen && <span className="text-sm whitespace-nowrap">{item.name}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={handleLogout}
            title="Logout"
            className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-gray-400 hover:bg-red-600 hover:text-white transition duration-200"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span className="font-bold text-sm whitespace-nowrap">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-black text-gray-900 hidden sm:block">
              {navItems.find(i => i.path === location.pathname)?.name || "Admin Panel"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-600 transition">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full border border-white"></span>
            </button>
            <Link to="/" className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-full transition">
              View Website
            </Link>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50/50 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
