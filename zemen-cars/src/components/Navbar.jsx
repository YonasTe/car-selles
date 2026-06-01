import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, Menu, X, LogOut, User, Globe } from "lucide-react";
import { useState } from "react";
import { useAuth } from "./AuthContext";
import { useTranslation } from "./LanguageContext";

export default function Navbar() {
  const { user, logout, isSeller, isAdmin } = useAuth();
  const { lang, toggleLanguage, t } = useTranslation();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim() !== "") {
      navigate(`/cars?search=${encodeURIComponent(query)}`);
      setMenuOpen(false); // close menu after search
    }
  };

  // Define navigation links based on user status
  const getLinks = () => {
    const list = [
      { name: t.home, path: "/" },
      { name: t.cars, path: "/cars" },
      { name: "Blog", path: "/blog" },
      { name: t.aboutUs || "About Us", path: "/about" },
    ];

    if (user) {
      if (isAdmin) {
        list.push({ name: t.adminDashboard, path: "/admin" });
      } else if (isSeller) {
        list.push({ name: t.sellerDashboard, path: "/seller/dashboard" });
      }
    }

    return list;
  };

  const navLinks = getLinks();

  return (
    <nav className="fixed top-4 left-1/2 transform -translate-x-1/2 
                    bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl 
                    z-50 w-[95%] md:w-[90%] shadow-lg transition-all duration-300">
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <span className="text-xl md:text-2xl font-black tracking-wider text-red-600">
            ZEMEN<span className="text-gray-900 font-light">CARS</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden lg:flex flex-1 justify-center space-x-2 xl:space-x-4">
          {navLinks.map((link) => (
            <li key={link.path}>
              <Link
                to={link.path}
                className={`px-3 py-2 rounded-xl transition-all duration-300 font-semibold text-sm
                  ${
                    location.pathname === link.path
                      ? "bg-red-600 text-white shadow-md shadow-red-200"
                      : "text-gray-700 hover:bg-red-50 hover:text-red-600"
                  }`}
              >
                {link.name}
              </Link>
            </li>
          ))}
          {/* Post Car link - sellers only */}
          {user && isSeller && (
            <li>
              <Link
                to="/post-car"
                className={`px-3 py-2 rounded-xl transition-all duration-300 font-semibold text-sm
                  ${
                    location.pathname === "/post-car"
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`}
              >
                + {t.postYourCar}
              </Link>
            </li>
          )}
        </ul>

        {/* Right Section: Search & Auth & Lang */}
        <div className="hidden lg:flex items-center space-x-4">
          {/* Search box (Desktop) */}
          <form
            onSubmit={handleSearch}
            className="flex items-center border border-gray-300 bg-gray-50 rounded-full px-3 py-1.5 focus-within:border-red-500 transition-all duration-300"
          >
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-transparent outline-none px-1 text-sm text-gray-800 w-36 xl:w-48 placeholder-gray-400"
            />
            <button type="submit" aria-label="Search">
              <Search className="w-4 h-4 text-gray-500 hover:text-red-600 transition" />
            </button>
          </form>

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center space-x-1 px-3 py-1.5 text-xs font-bold border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === "en" ? "AM" : "EN"}</span>
          </button>

          {/* User Auth Buttons */}
          {user ? (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1.5 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl">
                <User className="w-4 h-4 text-red-600" />
                <span className="text-xs font-semibold text-gray-700 truncate max-w-[100px]">
                  {user.full_name}
                </span>
              </div>
              <button
                onClick={logout}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                title={t.logout}
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-red-600 transition"
              >
                {t.login}
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md shadow-red-200 transition"
              >
                {t.register}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Actions (Menu Open, Lang, User Icon) */}
        <div className="flex items-center space-x-2 lg:hidden">
          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center space-x-1 px-2.5 py-1.5 text-xs font-bold border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === "en" ? "AM" : "EN"}</span>
          </button>

          {user && (
            <button
              onClick={logout}
              className="p-2 text-gray-500 hover:text-red-600 rounded-xl transition"
              title={t.logout}
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="lg:hidden border-t border-gray-100 px-4 py-4 space-y-4 bg-white rounded-b-2xl shadow-inner">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl font-semibold text-sm transition
                  ${
                    location.pathname === link.path
                      ? "bg-red-600 text-white"
                      : "text-gray-700 hover:bg-red-50 hover:text-red-600"
                  }`}
              >
                {link.name}
              </Link>
            ))}
            {user && isSeller && (
              <Link
                to="/post-car"
                onClick={() => setMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl font-semibold text-sm transition
                  ${
                    location.pathname === "/post-car"
                      ? "bg-gray-900 text-white"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  }`}
              >
                + {t.postYourCar}
              </Link>
            )}
          </div>

          {/* Mobile Search */}
          <form
            onSubmit={handleSearch}
            className="flex items-center border border-gray-300 bg-gray-50 rounded-full px-3 py-2"
          >
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="bg-transparent outline-none px-2 text-sm text-gray-800 flex-1"
            />
            <button type="submit">
              <Search className="w-5 h-5 text-gray-500" />
            </button>
          </form>

          {/* Auth status (Mobile) */}
          {!user && (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="w-full text-center py-2.5 text-sm font-semibold border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition"
              >
                {t.login}
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="w-full text-center py-2.5 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md transition"
              >
                {t.register}
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
