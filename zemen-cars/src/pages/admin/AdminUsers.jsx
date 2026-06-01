import React, { useState, useEffect } from "react";
import { useAuth } from "../../components/AuthContext";
import { Search, Shield, ShieldAlert, User, Trash2 } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function AdminUsers() {
  const { authFetch, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await authFetch(`${API}/api/users`);
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load user data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;
    try {
      const res = await authFetch(`${API}/api/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole })
      });
      if (!res.ok) throw new Error("Failed to change user role");

      setUsers((prev) => 
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to change role.");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to completely delete this user and all their listings?")) return;
    try {
      const res = await authFetch(`${API}/api/users/${userId}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Failed to delete user");

      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete user.");
    }
  };

  const filteredUsers = users.filter((u) =>
    (u.full_name?.toLowerCase() || "").includes(filter.toLowerCase()) ||
    (u.email?.toLowerCase() || "").includes(filter.toLowerCase()) ||
    (u.username?.toLowerCase() || "").includes(filter.toLowerCase())
  );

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
          <h1 className="text-2xl font-black text-gray-900">User Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage platform accounts, roles, and access.</p>
        </div>
        
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search by name, username, email..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-red-500 transition shadow-sm"
          />
        </div>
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
                <th className="px-6 py-3.5">User Info</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Location / Phone</th>
                <th className="px-6 py-3.5">Member Since</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-6 py-4">
                    <h4 className="font-extrabold text-gray-900 text-sm">{u.full_name || "Unknown User"}</h4>
                    <p className="text-gray-400 text-xs mt-0.5">@{u.username} | {u.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      disabled={u.id === currentUser?.id}
                      className={`border border-gray-200 rounded-lg text-xs font-bold py-2 px-3 outline-none focus:border-red-500 ${
                        u.role === "ADMIN" ? "bg-red-50 text-red-700 border-red-200" : "bg-gray-50 text-gray-700"
                      } ${u.id === currentUser?.id ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      <option value="BUYER">Buyer</option>
                      <option value="SELLER">Seller</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-800 text-xs">{u.location || "N/A"}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{u.phone || "N/A"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-500 text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {u.id !== currentUser?.id ? (
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-2 bg-red-50 hover:bg-red-600 hover:text-white rounded-lg text-red-600 transition"
                        title="Delete Account"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-bold tracking-wider">CURRENT USER</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-400">
                    No users found matching your search.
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
