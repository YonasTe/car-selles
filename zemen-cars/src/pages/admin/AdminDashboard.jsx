import React, { useState, useEffect } from "react";
import { useAuth } from "../../components/AuthContext";
import { useTranslation } from "../../components/LanguageContext";
import { Car, Users, ShieldAlert, Sparkles, BarChart3 } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function AdminDashboard() {
  const { authFetch } = useAuth();
  const { t } = useTranslation();

  const [stats, setStats] = useState({
    totalCars: 0,
    totalUsers: 0,
    pendingCars: 0,
    pendingSellers: 0,
    featuredCars: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [carsRes, usersRes] = await Promise.all([
          fetch(`${API}/api/cars?isApproved=all&limit=1000`),
          authFetch(`${API}/api/users`)
        ]);

        if (!carsRes.ok || !usersRes.ok) throw new Error("Failed to fetch dashboard data");

        const carsData = await carsRes.json();
        const usersData = await usersRes.json();

        const cars = carsData.cars || [];
        const users = usersData || [];

        setStats({
          totalCars: cars.length,
          totalUsers: users.length,
          pendingCars: cars.filter(c => !c.is_approved).length,
          pendingSellers: users.filter(u => u.role === "SELLER" && !u.is_approved).length,
          featuredCars: cars.filter(c => c.is_featured).length
        });
      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const totalPending = stats.pendingCars + stats.pendingSellers;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm mt-1">System wide statistics and quick insights.</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm font-medium">
          ?? {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm transition hover:shadow-md">
          <div className="bg-red-50 text-red-600 p-3 rounded-2xl w-fit mb-4">
            <Car className="w-6 h-6" />
          </div>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Total Listings</p>
          <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">{stats.totalCars}</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm transition hover:shadow-md">
          <div className="bg-green-50 text-green-600 p-3 rounded-2xl w-fit mb-4">
            <Users className="w-6 h-6" />
          </div>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Total Users</p>
          <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">{stats.totalUsers}</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm transition hover:shadow-md">
          <div className="bg-orange-50 text-orange-600 p-3 rounded-2xl w-fit mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Pending Approvals</p>
          <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
            {totalPending} <span className="text-xs font-medium text-gray-400">({stats.pendingCars} cars / {stats.pendingSellers} sellers)</span>
          </p>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm transition hover:shadow-md">
          <div className="bg-yellow-50 text-yellow-600 p-3 rounded-2xl w-fit mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Featured Cars</p>
          <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">{stats.featuredCars}</p>
        </div>
      </div>
      
      {/* Chart Placeholders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm min-h-[300px] flex flex-col items-center justify-center">
           <BarChart3 className="w-12 h-12 text-gray-200 mb-2" />
           <p className="text-gray-400 font-bold text-sm">Monthly Listings Chart</p>
           <p className="text-xs text-gray-400 mt-1">Data visualization area</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm min-h-[300px] flex flex-col items-center justify-center">
           <BarChart3 className="w-12 h-12 text-gray-200 mb-2" />
           <p className="text-gray-400 font-bold text-sm">User Growth Chart</p>
           <p className="text-xs text-gray-400 mt-1">Data visualization area</p>
        </div>
      </div>
    </div>
  );
}

