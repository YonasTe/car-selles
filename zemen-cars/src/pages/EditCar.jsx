import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useTranslation } from "../components/LanguageContext";
import { AlertCircle, CheckCircle, Upload, X, ArrowLeft } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const BRANDS = [
  "Toyota", "Hyundai", "Volkswagen", "Mercedes-Benz", "BMW", "Nissan", 
  "Suzuki", "Kia", "Ford", "Mitsubishi", "Honda", "Audi", "Land Rover", "Lexus", "Other"
];

const BODY_TYPES = ["SUV", "Sedan", "Hatchback", "Pickup", "Van", "Truck", "Other"];
const LOCATIONS = ["Addis Ababa", "Bahir Dar", "Hawassa", "Adama", "Mekelle", "Dire Dawa", "Gondar", "Dessie", "Jimma"];

export default function EditCar() {
  const { id } = useParams();
  const { token, authFetch } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    brand: "Toyota",
    model: "",
    year: "",
    price: "",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "Sedan",
    location: "Addis Ababa",
    description: "",
    is_sold: false
  });

  const [currentImages, setCurrentImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch the car details
  useEffect(() => {
    const fetchCar = async () => {
      try {
        const res = await fetch(`${API}/api/cars/${id}`);
        if (!res.ok) throw new Error("Car not found");
        const data = await res.json();
        
        setFormData({
          name: data.name || "",
          brand: data.brand || "Toyota",
          model: data.model || "",
          year: data.year || "",
          price: data.price || "",
          condition: data.condition || "Used",
          transmission: data.transmission || "Automatic",
          fuel_type: data.fuel_type || "Petrol",
          body_type: data.body_type || "Sedan",
          location: data.location || "Addis Ababa",
          description: data.description || "",
          is_sold: data.is_sold || false
        });

        // Collect images
        const imgs = [];
        if (data.image_url) {
          imgs.push({ id: "main", url: data.image_url });
        }
        if (data.images && data.images.length > 0) {
          data.images.forEach((img) => {
            if (img.url !== data.image_url) {
              imgs.push({ id: img.id, url: img.url });
            }
          });
        }
        setCurrentImages(imgs);

      } catch (err) {
        console.error(err);
        setError("Failed to load car details.");
      } finally {
        setLoading(false);
      }
    };

    fetchCar();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const updatedFiles = [...newFiles];
      const updatedPreviews = [...newPreviews];

      for (const file of files) {
        if (updatedFiles.length + currentImages.length >= 10) {
          setError("Total listing photos cannot exceed 10.");
          break;
        }
        updatedFiles.push(file);
        updatedPreviews.push(URL.createObjectURL(file));
      }

      setNewFiles(updatedFiles);
      setNewPreviews(updatedPreviews);
    }
  };

  const removeNewImage = (index) => {
    const updatedFiles = [...newFiles];
    const updatedPreviews = [...newPreviews];

    URL.revokeObjectURL(updatedPreviews[index]);
    updatedFiles.splice(index, 1);
    updatedPreviews.splice(index, 1);

    setNewFiles(updatedFiles);
    setNewPreviews(updatedPreviews);
  };

  const deleteCurrentImage = async (imgId, index) => {
    if (imgId === "main") {
      alert("You cannot delete the primary cover image. Upload new images first to change it.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this photo permanently?")) return;

    try {
      const res = await authFetch(`${API}/api/cars/${id}/images/${imgId}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Failed to delete image");

      setCurrentImages((prev) => prev.filter((_, idx) => idx !== index));
    } catch (err) {
      console.error(err);
      alert("Failed to delete photo.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      newFiles.forEach((file) => {
        data.append("images", file);
      });

      const res = await fetch(`${API}/api/cars/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Failed to update listing");

      setSuccess(true);
      setTimeout(() => {
        navigate("/admin");
      }, 2000);

    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to save listing changes.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-600"></div>
        <p className="text-gray-500 mt-4 text-sm">Loading listing details...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/50 min-h-screen pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white border border-gray-100 rounded-3xl p-8 sm:p-10 shadow-xl">

          <div className="flex items-center justify-between border-b border-gray-100 pb-6 mb-8">
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Edit Vehicle Listing</h1>
              <p className="text-gray-500 text-sm mt-1">Admin Mode: Modifying listing #{id}</p>
            </div>
            <button
              onClick={() => navigate("/admin")}
              className="flex items-center gap-1.5 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold px-4 py-2 rounded-xl text-xs transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin
            </button>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl text-sm font-medium flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl text-sm font-semibold flex items-start gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>Listing changes saved successfully! Redirecting...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Core Specs */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-50 pb-2">Vehicle Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Car Title / Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Brand</label>
                  <select
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition font-medium text-gray-700"
                  >
                    {BRANDS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Model</label>
                  <input
                    type="text"
                    name="model"
                    required
                    value={formData.model}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Year</label>
                  <input
                    type="number"
                    name="year"
                    required
                    value={formData.year}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Price (ETB)</label>
                  <input
                    type="number"
                    name="price"
                    required
                    value={formData.price}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Location</label>
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 font-medium text-gray-700"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Additional Specs */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-50 pb-2">Technical Specifications</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Condition</label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 text-sm text-gray-700"
                  >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Used">Used</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Transmission</label>
                  <select
                    name="transmission"
                    value={formData.transmission}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 text-sm text-gray-700"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Fuel Type</label>
                  <select
                    name="fuel_type"
                    value={formData.fuel_type}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 text-sm text-gray-700"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Body Type</label>
                  <select
                    name="body_type"
                    value={formData.body_type}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 text-sm text-gray-700"
                  >
                    {BODY_TYPES.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Description</label>
              <textarea
                name="description"
                rows="4"
                required
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 resize-none"
              ></textarea>
            </div>

            {/* Status Options */}
            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-gray-800">
                <input
                  type="checkbox"
                  name="is_sold"
                  checked={formData.is_sold}
                  onChange={handleInputChange}
                  className="rounded border-gray-300 text-red-600 focus:ring-red-500 w-4 h-4"
                />
                Mark as Sold (Unlisted from search)
              </label>
            </div>

            {/* Existing Images */}
            <div>
              <h3 className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">Current Photos</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {currentImages.map((img, idx) => {
                  const src = img.url.startsWith("http") ? img.url : `${API}${img.url}`;
                  return (
                    <div key={idx} className="relative rounded-2xl overflow-hidden aspect-video border bg-gray-50">
                      <img src={src} alt="Current car" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => deleteCurrentImage(img.id, idx)}
                        className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 transition"
                        title="Delete photo permanently"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      {idx === 0 && (
                        <div className="absolute bottom-0 inset-x-0 bg-gray-900/80 text-[10px] text-white font-bold text-center py-0.5">
                          COVER PHOTO
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Add New Images */}
            <div>
              <h3 className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Upload More Photos</h3>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
              />
              
              {newPreviews.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                  {newPreviews.map((preview, idx) => (
                    <div key={idx} className="relative rounded-xl overflow-hidden aspect-video border bg-gray-50">
                      <img src={preview} alt="New upload preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeNewImage(idx)}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 transition hover:bg-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => navigate("/admin")}
                className="flex-1 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3.5 px-6 rounded-2xl transition duration-300 text-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 px-6 rounded-2xl transition duration-300 shadow-lg shadow-red-200 flex items-center justify-center"
              >
                {submitting ? "Saving changes..." : "Save Listing Changes"}
              </button>
            </div>

          </form>

        </div>
      </div>
    </div>
  );
}
