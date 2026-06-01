import React, { useState, useEffect } from "react";
import { useAuth } from "../../components/AuthContext";
import { Search, Trash2, Edit2, Sparkles, CheckCircle2, X } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function AdminCars() {
  const { authFetch } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [activeTab, setActiveTab] = useState("pending");

  const fetchCars = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/cars?isApproved=all&limit=500`);
      if (!res.ok) throw new Error("Failed to fetch cars");
      const data = await res.json();
      setCars(data.cars || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load car listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const handleApproveCar = async (carId, currentStatus) => {
    try {
      const res = await authFetch(`${API}/api/cars/${carId}/approve`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_approved: !currentStatus })
      });
      if (!res.ok) throw new Error("Failed to update status");
      
      setCars((prev) => 
        prev.map((c) => (c.id === carId ? { ...c, is_approved: !currentStatus } : c))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update listing approval.");
    }
  };

  const handleFeatureCar = async (carId, currentStatus) => {
    try {
      const res = await authFetch(`${API}/api/cars/${carId}/feature`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_featured: !currentStatus })
      });
      if (!res.ok) throw new Error("Failed to update status");

      setCars((prev) => 
        prev.map((c) => (c.id === carId ? { ...c, is_featured: !currentStatus } : c))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update featured status.");
    }
  };

  const handleDeleteCar = async (carId) => {
    if (!window.confirm("Are you sure you want to completely delete this car listing?")) return;
    try {
      const res = await authFetch(`${API}/api/cars/${carId}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Failed to delete car");

      setCars((prev) => prev.filter((c) => c.id !== carId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete listing.");
    }
  };

  const filteredCars = cars.filter((car) => {
    const matchesSearch = (car.name?.toLowerCase() || "").includes(filter.toLowerCase()) ||
                          (car.brand?.toLowerCase() || "").includes(filter.toLowerCase()) ||
                          (car.seller_name?.toLowerCase() || "").includes(filter.toLowerCase()) ||
                          (car.location?.toLowerCase() || "").includes(filter.toLowerCase());
    
    if (activeTab === "pending") return matchesSearch && !car.is_approved;
    if (activeTab === "approved") return matchesSearch && car.is_approved;
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-gray-100 pb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Car Listings</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all pending and approved vehicle listings on the platform.</p>
        </div>
        
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search by name, brand, seller..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-red-500 transition shadow-sm"
          />
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("pending")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
            activeTab === "pending" ? "bg-red-600 text-white shadow-md shadow-red-200" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          Pending Approval ({cars.filter(c => !c.is_approved).length})
        </button>
        <button
          onClick={() => setActiveTab("approved")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
            activeTab === "approved" ? "bg-red-600 text-white shadow-md shadow-red-200" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          Approved ({cars.filter(c => c.is_approved).length})
        </button>
        <button
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
            activeTab === "all" ? "bg-gray-800 text-white shadow-md" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          All Listings ({cars.length})
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm font-medium">
          ?? {error}
        </div>
      )}

      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-400 uppercase bg-gray-50 rounded-t-xl">
              <tr>
                <th className="px-6 py-3.5">Vehicle Details</th>
                <th className="px-6 py-3.5">Price & Location</th>
                <th className="px-6 py-3.5">Seller</th>
                <th className="px-6 py-3.5 text-center">Status</th>
                <th className="px-6 py-3.5 text-center">Featured</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCars.map((car) => {
                const imgUrl = car.image_url?.startsWith("http") ? car.image_url : `${API}${car.image_url}`;
                return (
                  <tr key={car.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4 flex items-center gap-4">
                      <img 
                        src={imgUrl} 
                        alt={car.name} 
                        className="w-16 h-12 object-cover rounded-lg border border-gray-200 shadow-sm"
                        onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=300"; }}
                      />
                      <div>
                        <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">{car.brand}</span>
                        <h4 className="font-extrabold text-gray-900 text-sm max-w-[150px] truncate">{car.name}</h4>
                        <p className="text-xs text-gray-400 mt-0.5">{car.year} • {car.transmission}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-black text-red-600">{car.price.toLocaleString()} ETB</p>
                      <p className="font-bold text-gray-600 text-xs mt-0.5">{car.location}</p>
                      {car.is_sold && <span className="bg-red-50 text-red-600 text-[10px] font-black px-1.5 py-0.5 rounded uppercase mt-1 inline-block">SOLD</span>}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-800 text-xs truncate max-w-[120px]">{car.seller_name}</p>
                      <span className="text-[10px] bg-gray-100 text-gray-500 font-bold px-1.5 py-0.5 rounded inline-block mt-1">
                        {car.seller_type || "PRIVATE"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleApproveCar(car.id, car.is_approved)}
                        className={`transition font-bold text-xs py-1.5 px-3 rounded-xl flex items-center gap-1 mx-auto ${
                          car.is_approved 
                            ? "bg-green-50 text-green-700 hover:bg-green-100" 
                            : "bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200"
                        }`}
                        title={car.is_approved ? "Click to Reject/Hide" : "Click to Approve"}
                      >
                        {car.is_approved ? <CheckCircle2 className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        {car.is_approved ? "Approved" : "Pending"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleFeatureCar(car.id, car.is_featured)}
                        className={`transition font-bold text-xs py-1.5 px-3 rounded-xl mx-auto ${
                          car.is_featured 
                            ? "bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200 shadow-sm" 
                            : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                        }`}
                        title="Toggle Homepage Featured Status"
                      >
                        {car.is_featured ? "? Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleDeleteCar(car.id)}
                          className="p-2 bg-red-50 hover:bg-red-600 hover:text-white rounded-lg text-red-600 transition"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredCars.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-400">
                    No listings found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

