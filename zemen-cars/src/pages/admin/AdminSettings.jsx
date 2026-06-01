import React, { useState, useEffect } from "react";
import { Settings, Save } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function AdminSettings() {
  const [heroBanner, setHeroBanner] = useState({
    brand: "",
    model: "",
    tagline: "",
    image: "",
    fuel_type: "",
    mileage: "",
    transmission: "",
    year: ""
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetchHeroBanner();
  }, []);

  const fetchHeroBanner = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/settings/hero_banner`);
      if (res.ok) {
        const data = await res.json();
        setHeroBanner(data.value);
      }
    } catch (err) {
      console.error("Failed to fetch hero banner settings", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHeroBanner((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch(`${API}/api/settings/hero_banner`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: heroBanner }),
      });
      if (res.ok) {
        setMsg("Hero banner settings saved successfully!");
        setTimeout(() => setMsg(""), 3000);
      } else {
        setMsg("Failed to save settings.");
      }
    } catch (err) {
      console.error("Failed to save", err);
      setMsg("Error saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-8 border-b border-gray-100 pb-6">
        <h1 className="text-2xl font-black text-gray-900">Website Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Configure global application parameters.</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-6 h-6 text-red-600" />
          <h2 className="text-xl font-bold text-gray-900">Hero Banner Configuration</h2>
        </div>

        {msg && (
          <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-bold ${msg.includes("successfully") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            {msg}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Brand</label>
              <input
                type="text"
                name="brand"
                value={heroBanner.brand}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Model</label>
              <input
                type="text"
                name="model"
                value={heroBanner.model}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Tagline</label>
              <input
                type="text"
                name="tagline"
                value={heroBanner.tagline}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Image URL</label>
              <input
                type="url"
                name="image"
                value={heroBanner.image}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Fuel Type</label>
              <input
                type="text"
                name="fuel_type"
                value={heroBanner.fuel_type}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Mileage</label>
              <input
                type="text"
                name="mileage"
                value={heroBanner.mileage}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Transmission</label>
              <input
                type="text"
                name="transmission"
                value={heroBanner.transmission}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Year</label>
              <input
                type="text"
                name="year"
                value={heroBanner.year}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-600 outline-none"
                required
              />
            </div>

            <div className="md:col-span-2 mt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg flex items-center gap-2 transition disabled:opacity-50"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                  <Save className="w-5 h-5" />
                )}
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
