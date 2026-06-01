import React, { useState, useEffect } from "react";
import { useAuth } from "../../components/AuthContext";
import { UserCheck } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function AdminSellers() {
  const { authFetch } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await authFetch(`${API}/api/users`);
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load seller accounts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleApproveUser = async (userId, currentStatus) => {
    try {
      const res = await authFetch(`${API}/api/users/${userId}/approve`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_approved: !currentStatus })
      });
      if (!res.ok) throw new Error("Failed to update status");

      setUsers((prev) => 
        prev.map((u) => (u.id === userId ? { ...u, is_approved: !currentStatus } : u))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update seller approval.");
    }
  };

  const pendingSellers = users.filter((u) => u.role === "SELLER" && !u.is_approved);
  const approvedSellers = users.filter((u) => u.role === "SELLER" && u.is_approved);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 border-b border-gray-100 pb-6">
        <h1 className="text-2xl font-black text-gray-900">Seller Approvals</h1>
        <p className="text-gray-500 text-sm mt-1">Review and manage incoming seller registration requests.</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm font-medium">
          ?? {error}
        </div>
      )}

      {/* Pending Sellers */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-red-600" /> Pending Requests ({pendingSellers.length})
        </h2>
        
        {pendingSellers.length === 0 ? (
          <p className="text-gray-400 text-sm py-4">No seller accounts awaiting approval.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500">
              <thead className="text-xs text-gray-400 uppercase bg-gray-50 rounded-t-xl">
                <tr>
                  <th className="px-6 py-3.5">Seller Name / Shop</th>
                  <th className="px-6 py-3.5">Contact & Location</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Reg. Date</th>
                  <th className="px-6 py-3.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pendingSellers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4">
                      <h4 className="font-extrabold text-gray-900 text-sm">{u.full_name}</h4>
                      <p className="text-gray-400 text-xs mt-0.5">@{u.username} | {u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-800 text-xs">{u.phone}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{u.location}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-red-50 text-red-600 font-extrabold text-[10px] px-2.5 py-1 rounded-lg uppercase tracking-wide">
                        {u.seller_type || "PRIVATE"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-500 text-xs">
                        {new Date(u.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleApproveUser(u.id, u.is_approved)}
                          className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition shadow-sm shadow-red-600/20"
                        >
                          Approve
                        </button>
                        <button
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-2 px-4 rounded-xl transition"
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Already Approved Sellers */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-green-600" /> Approved Sellers ({approvedSellers.length})
        </h2>
        
        {approvedSellers.length === 0 ? (
          <p className="text-gray-400 text-sm py-4">No approved sellers yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500">
              <thead className="text-xs text-gray-400 uppercase bg-gray-50 rounded-t-xl">
                <tr>
                  <th className="px-6 py-3.5">Seller Name / Shop</th>
                  <th className="px-6 py-3.5">Contact & Location</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {approvedSellers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4">
                      <h4 className="font-extrabold text-gray-900 text-sm">{u.full_name}</h4>
                      <p className="text-gray-400 text-xs mt-0.5">@{u.username} | {u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-800 text-xs">{u.phone}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{u.location}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-gray-100 text-gray-600 font-extrabold text-[10px] px-2.5 py-1 rounded-lg uppercase tracking-wide">
                        {u.seller_type || "PRIVATE"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleApproveUser(u.id, u.is_approved)}
                        className="bg-green-50 hover:bg-red-50 text-green-700 hover:text-red-700 font-bold text-xs py-1.5 px-3 rounded-lg transition"
                        title="Click to revoke approval"
                      >
                        Active
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
