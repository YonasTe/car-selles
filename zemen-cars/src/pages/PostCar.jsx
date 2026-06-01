import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useTranslation } from "../components/LanguageContext";
import { Upload, X, AlertCircle, CheckCircle, Image as ImageIcon } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const BRANDS = [
  "Toyota", "Hyundai", "Volkswagen", "Mercedes-Benz", "BMW", "Nissan", 
  "Suzuki", "Kia", "Ford", "Mitsubishi", "Honda", "Audi", "Land Rover", "Lexus", "Other"
];

const BODY_TYPES = [
  { value: "SUV", label: "SUV" },
  { value: "Sedan", label: "Sedan" },
  { value: "Hatchback", label: "Hatchback" },
  { value: "Pickup", label: "Pickup" },
  { value: "Van", label: "Van" },
  { value: "Truck", label: "Truck" },
  { value: "Other", label: "Other" }
];

const LOCATIONS = [
  "Addis Ababa", "Bahir Dar", "Hawassa", "Adama", "Mekelle", "Dire Dawa", "Gondar", "Dessie", "Jimma"
];

export default function PostCar() {
  const { user, token, isApprovedSeller } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    brand: "Toyota",
    model: "",
    year: new Date().getFullYear(),
    price: "",
    condition: "Used",
    transmission: "Automatic",
    fuel_type: "Petrol",
    body_type: "Sedan",
    location: "Addis Ababa",
    description: ""
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (filesList) => {
    // Limit to 10 files max
    const newFiles = [...images];
    const newPreviews = [...previews];
    
    for (const file of filesList) {
      if (newFiles.length >= 10) {
        setError("You can upload up to 10 images.");
        break;
      }
      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed.");
        continue;
      }
      newFiles.push(file);
      newPreviews.push(URL.createObjectURL(file));
    }
    
    setImages(newFiles);
    setPreviews(newPreviews);
  };

  const removeImage = (index) => {
    const newFiles = [...images];
    const newPreviews = [...previews];
    
    // Revoke the object URL to avoid memory leak
    URL.revokeObjectURL(newPreviews[index]);
    
    newFiles.splice(index, 1);
    newPreviews.splice(index, 1);
    
    setImages(newFiles);
    setPreviews(newPreviews);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (images.length === 0) {
      setError("Please upload at least one image of your car.");
      setLoading(false);
      return;
    }

    try {
      const data = new FormData();
      
      // Append all form inputs
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });
      
      // Append files
      images.forEach((image) => {
        data.append("images", image);
      });

      const res = await fetch(`${API}/api/car-listings`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.error || "Failed to post listing");
      }

      setSuccess(true);
      setTimeout(() => {
        navigate("/seller/dashboard");
      }, 2000);

    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong while posting your car.");
    } finally {
      setLoading(false);
    }
  };

  // Sellers can now post cars immediately without admin approval for their account.
  // The car listing itself will still be pending admin approval.

  return (
    <div className="bg-gray-50/50 min-h-screen pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white border border-gray-100 rounded-3xl p-8 sm:p-10 shadow-xl">
          
          <div className="border-b border-gray-100 pb-6 mb-8">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              {t.postYourCar}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Provide complete details and photos of your vehicle to attract buyers.
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl text-sm font-medium flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 bg-orange-50 border border-orange-200 text-orange-800 p-5 rounded-2xl text-sm font-medium flex items-start gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-orange-600" />
              <div>
                <p className="font-extrabold text-base text-orange-900">Listing Submitted for Review! 🎉</p>
                <p className="mt-1 leading-relaxed">Your car listing has been sent to the administrator for review. It will appear publicly on ZemenCars once approved. You will see it as <strong>Pending</strong> in your dashboard. Redirecting...</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Section 1: Core Details */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-50 pb-2">1. Vehicle Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Car Title / Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Toyota RAV4 Limited 2021"
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Brand
                  </label>
                  <select
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300 font-medium text-gray-700"
                  >
                    {BRANDS.map((brand) => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Model
                  </label>
                  <input
                    type="text"
                    name="model"
                    required
                    value={formData.model}
                    onChange={handleInputChange}
                    placeholder="e.g. RAV4"
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Year
                  </label>
                  <input
                    type="number"
                    name="year"
                    required
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    value={formData.year}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Price (ETB)
                  </label>
                  <input
                    type="number"
                    name="price"
                    required
                    min="1000"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="e.g. 3200000"
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Location
                  </label>
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300 font-medium text-gray-700"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Section 2: Specifications */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-50 pb-2">2. Technical Specifications</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Condition
                  </label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300 font-medium text-gray-700"
                  >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Used">Used</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Transmission
                  </label>
                  <select
                    name="transmission"
                    value={formData.transmission}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300 font-medium text-gray-700"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Fuel Type
                  </label>
                  <select
                    name="fuel_type"
                    value={formData.fuel_type}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300 font-medium text-gray-700"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Body Type
                  </label>
                  <select
                    name="body_type"
                    value={formData.body_type}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300 font-medium text-gray-700"
                  >
                    {BODY_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Section 3: Description & Images */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b border-gray-50 pb-2">3. Media & Description</h2>
              <div className="space-y-6">
                
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows="5"
                    required
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe the condition, key features, modifications, or issues of your car..."
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-3 outline-none focus:border-red-500 focus:bg-white transition duration-300 resize-none"
                  ></textarea>
                </div>

                {/* Drag and Drop Upload Zone */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Upload Car Photos (Minimum 1, Maximum 10)
                  </label>
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer ${
                      isDragging
                        ? "border-red-500 bg-red-50/30"
                        : "border-gray-300 hover:border-red-400 bg-gray-50/30 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="file"
                      id="car-images-input"
                      multiple
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label htmlFor="car-images-input" className="cursor-pointer flex flex-col items-center">
                      <div className="bg-red-50 p-4 rounded-full text-red-600 mb-3">
                        <Upload className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-bold text-gray-800">
                        {t.dragAndDrop}
                      </span>
                      <span className="text-xs text-gray-400 mt-1">
                        PNG, JPG, JPEG up to 10MB (First image will be the primary cover image)
                      </span>
                    </label>
                  </div>
                </div>

                {/* Previews Grid */}
                {previews.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {previews.map((preview, idx) => (
                      <div key={idx} className="relative group rounded-2xl overflow-hidden aspect-video border bg-gray-50">
                        <img
                          src={preview}
                          alt={`Uploaded preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 transition"
                          title="Remove image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        {idx === 0 && (
                          <div className="absolute bottom-0 inset-x-0 bg-red-600 text-[10px] text-white font-bold text-center py-0.5">
                            COVER IMAGE
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => navigate("/seller/dashboard")}
                className="flex-1 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3.5 px-6 rounded-2xl transition duration-300 text-center"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 px-6 rounded-2xl transition duration-300 shadow-lg shadow-red-200 flex items-center justify-center"
              >
                {loading ? "Posting Listing..." : "Post Car Listing"}
              </button>
            </div>

          </form>

        </div>
      </div>
    </div>
  );
}
