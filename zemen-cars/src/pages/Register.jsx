import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useTranslation } from "../components/LanguageContext";
import { User, Mail, Lock, Phone, MapPin, Briefcase } from "lucide-react";

export default function Register() {
  const { register } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "SELLER", // Only sellers can register
    fullName: "",
    sellerType: "PRIVATE", // 'PRIVATE', 'BROKER', 'DEALER'
    location: "Addis Ababa",
    phone: ""
  });

  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const locationsList = [
    "Addis Ababa",
    "Bahir Dar",
    "Hawassa",
    "Adama",
    "Mekelle",
    "Dire Dawa",
    "Gondar",
    "Dessie",
    "Jimma"
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      await register(formData);
      navigate("/seller/dashboard", { replace: true });
    } catch (e) {
      setErr(e.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8 mt-12">
      <div className="bg-white border border-gray-100 p-8 sm:p-10 rounded-3xl shadow-xl w-full max-w-lg transition duration-300">
        <h2 className="text-3xl font-black text-center text-gray-900 tracking-tight">
          {t.register}
        </h2>
        <p className="text-center text-gray-500 text-sm mt-2 mb-8">
          Register a Seller Account on ZemenCars to list vehicles and manage inquiries.
        </p>

        {err && (
          <div className="mb-6 text-red-700 bg-red-50 border border-red-100 rounded-2xl p-4 text-sm font-medium">
            ⚠️ {err}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="fullName">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <User className="w-5 h-5" />
              </span>
              <input
                className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-gray-50/50 rounded-2xl outline-none focus:border-red-500 focus:bg-white transition duration-300"
                type="text"
                id="fullName"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="username">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <User className="w-5 h-5" />
              </span>
              <input
                className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-gray-50/50 rounded-2xl outline-none focus:border-red-500 focus:bg-white transition duration-300"
                type="text"
                id="username"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="johndoe"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Mail className="w-5 h-5" />
              </span>
              <input
                className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-gray-50/50 rounded-2xl outline-none focus:border-red-500 focus:bg-white transition duration-300"
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Lock className="w-5 h-5" />
              </span>
              <input
                className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-gray-50/50 rounded-2xl outline-none focus:border-red-500 focus:bg-white transition duration-300"
                type="password"
                id="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* SELLER SPECIFIC FIELDS */}
          <div className="space-y-5 p-4 border border-gray-100 bg-gray-50/30 rounded-3xl mt-4">
            <h3 className="text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">
              Seller Information
            </h3>

            {/* Seller Type */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="sellerType">
                Seller Type
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <Briefcase className="w-5 h-5" />
                </span>
                <select
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-white rounded-2xl outline-none focus:border-red-500 transition duration-300 appearance-none font-medium text-gray-700"
                  id="sellerType"
                  name="sellerType"
                  value={formData.sellerType}
                  onChange={handleChange}
                >
                  <option value="PRIVATE">{t.private}</option>
                  <option value="BROKER">{t.broker}</option>
                  <option value="DEALER">{t.dealer}</option>
                </select>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="location">
                Location
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <MapPin className="w-5 h-5" />
                </span>
                <select
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-white rounded-2xl outline-none focus:border-red-500 transition duration-300 appearance-none font-medium text-gray-700"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                >
                  {locationsList.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="phone">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <Phone className="w-5 h-5" />
                </span>
                <input
                  className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-white rounded-2xl outline-none focus:border-red-500 transition duration-300 font-medium"
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+251 911 000 000"
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-1 pl-1">
                * Note: Sellers require registration approval by Admin before posting listings.
              </p>
            </div>
          </div>

          <button
            className="w-full py-3.5 rounded-2xl font-bold text-white transition-all duration-300 shadow-md bg-gray-900 hover:bg-gray-800 shadow-gray-200"
            type="submit"
            disabled={loading}
          >
            {loading ? "Registering..." : t.register}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-red-600 font-bold hover:underline">
            {t.login}
          </Link>
        </p>
      </div>
    </div>
  );
}
