import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useTranslation } from "../components/LanguageContext";
import { Mail, Lock } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const loggedUser = await login(email, password);
      // Route based on role
      if (loggedUser.role === "ADMIN") {
        navigate("/admin", { replace: true });
      } else if (loggedUser.role === "SELLER") {
        navigate("/seller/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (e) {
      setErr(e.message || "Invalid credentials. Please check your username/email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8 mt-12">
      <div className="bg-white border border-gray-100 p-8 sm:p-10 rounded-3xl shadow-xl w-full max-w-md transition duration-300">
        <h2 className="text-3xl font-black text-center text-gray-900 tracking-tight">
          {t.login}
        </h2>
        <p className="text-center text-gray-500 text-sm mt-2 mb-8">
          Welcome back! Login to manage your listings and dashboard.
        </p>
        {err && (
          <div className="mb-6 text-red-700 bg-red-50 border border-red-100 rounded-2xl p-4 text-sm font-medium">
            ⚠️ {err}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          {/* Email or Username */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2" htmlFor="email">
              Email or Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Mail className="w-5 h-5" />
              </span>
              <input
                className="w-full pl-11 pr-4 py-3 border border-gray-200 bg-gray-50/50 rounded-2xl outline-none focus:border-red-500 focus:bg-white transition duration-300"
                type="text"
                id="email"
                name="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email or username"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3.5 rounded-2xl font-bold transition-all duration-300 shadow-md shadow-red-200"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : t.login}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-red-600 font-bold hover:underline">
            {t.register}
          </Link>
        </p>
      </div>
    </div>
  );
}
