import React, { useState, useEffect } from "react";
import { useAuth } from "../../components/AuthContext";
import { Search, Store, Building2, MapPin, Phone, Trash2, CheckCircle2, X } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function AdminDealers() {
  const { authFetch } = useAuth();
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    const fetchDealers = async () => {
      setLoading(true);
      try {
        const res = await authFetch(`${API}/api/users`);
        if (!res.ok) throw new Error("Failed to fetch dealers");
        const data = await res.json();
        
        // Filter users who are SELLERs and either Dealer or Broker
        const filtered = data.filter(u => 
          u.role === "SELLER" && (u.seller_type === "Dealer" || u.seller_type === "Broker")
        );
        setDealers(filtered);
      } catch (err) {
        console.error(err);
        setError("Failed to load dealers.");
      } finally {
        setLoading(false);
      }
    };
    fetchDealers();
  }, []);

  const handleToggleApproval = async (id, currentStatus) => {
    try {
      const res = await authFetch(`${API}/api/users/${id}/approve`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_approved: !currentStatus })
      });
      if (!res.ok) throw new Error("Failed to update status");
      
      setDealers((prev) => 
        prev.map((d) => (d.id === id ? { ...d, is_approved: !currentStatus } : d))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update dealer approval status.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to completely remove this dealer account?")) return;
    try {
      const res = await authFetch(`${API}/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete dealer");
      setDealers((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete dealer.");
    }
  };

  const filteredDealers = dealers.filter((d) =>
    (d.shop_name?.toLowerCase() || "").includes(filter.toLowerCase()) ||
    (d.full_name?.toLowerCase() || "").includes(filter.toLowerCase()) ||
    (d.location?.toLowerCase() || "").includes(filter.toLowerCase()) ||
    (d.email?.toLowerCase() || "").includes(filter.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-gray-100 pb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Dealer & Broker Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage verified dealerships and independent brokers.</p>
        </div>
        
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search by shop, name, location..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-red-500 transition shadow-sm"
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDealers.map((dealer) => (
            <div key={dealer.id} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-2xl ${dealer.seller_type === 'Dealer' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                    {dealer.seller_type === 'Dealer' ? <Building2 className="w-6 h-6" /> : <Store className="w-6 h-6" />}
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{dealer.seller_type}</span>
                    <h3 className="font-extrabold text-gray-900 text-base leading-tight truncate w-32">{dealer.shop_name || dealer.full_name}</h3>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                  dealer.is_approved ? "bg-green-50 text-green-700" : "bg-orange-50 text-orange-700"
                }`}>
                  {dealer.is_approved ? "Active" : "Pending"}
                </span>
              </div>

              <div className="space-y-2 mb-6 flex-1">
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <span className="font-bold text-gray-900">Name:</span> {dealer.full_name}
                </p>
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" /> {dealer.phone || "N/A"}
                </p>
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" /> {dealer.location || "N/A"}
                </p>
                <p className="text-sm text-gray-500 truncate" title={dealer.email}>{dealer.email}</p>
              </div>

              <div className="pt-4 border-t border-gray-100 flex gap-2">
                <button
                  onClick={() => handleToggleApproval(dealer.id, dealer.is_approved)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex justify-center items-center gap-1 ${
                    dealer.is_approved 
                      ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      : "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                  }`}
                >
                  {dealer.is_approved ? <X className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {dealer.is_approved ? "Suspend" : "Approve"}
                </button>
                <button
                  onClick={() => handleDelete(dealer.id)}
                  className="px-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition"
                  title="Delete Dealer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {filteredDealers.length === 0 && (
            <div className="col-span-full py-12 flex flex-col items-center text-center text-gray-400">
              <Store className="w-12 h-12 mb-3 text-gray-200" />
              <p>No dealers or brokers found matching your criteria.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
