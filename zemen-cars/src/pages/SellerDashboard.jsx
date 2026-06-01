import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import { useTranslation as useTrans } from "../components/LanguageContext";
import {
  Car, Eye, Edit2, Trash2, CheckCircle2, MessageSquare,
  MapPin, Calendar, Clock, Sparkles, Filter, Check, X, AlertCircle, FileText
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const BRANDS = [
  "Toyota", "Hyundai", "Volkswagen", "Mercedes-Benz", "BMW", "Nissan",
  "Suzuki", "Kia", "Ford", "Mitsubishi", "Honda", "Audi", "Land Rover", "Lexus", "Other"
];

const BODY_TYPES = ["SUV", "Sedan", "Hatchback", "Pickup", "Van", "Truck", "Other"];
const LOCATIONS = ["Addis Ababa", "Bahir Dar", "Hawassa", "Adama", "Mekelle", "Dire Dawa", "Gondar", "Dessie", "Jimma"];

export default function SellerDashboard() {
  const { user, token, authFetch } = useAuth();
  const { t } = useTrans();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("listings"); // "listings", "inquiries"
  const [error, setError] = useState("");

  // Edit listing state
  const [editingCar, setEditingCar] = useState(null); // car object or null
  const [editFormData, setEditFormData] = useState({});
  const [editFiles, setEditFiles] = useState([]);
  const [editPreviews, setEditPreviews] = useState([]);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      // 1. Fetch seller listings (protected endpoint)
      const carsRes = await authFetch(`${API}/api/car-listings/my`);
      if (!carsRes.ok) throw new Error("Failed to fetch listings");
      const carsData = await carsRes.json();
      setListings(carsData.cars || []);

      // 2. Fetch inquiries
      const inqRes = await authFetch(`${API}/api/inquiries/seller`);
      if (!inqRes.ok) throw new Error("Failed to fetch inquiries");
      const inqData = await inqRes.json();
      setInquiries(inqData || []);

    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Handle Mark as Sold
  const handleToggleSold = async (carId, currentSold) => {
    try {
      const res = await authFetch(`${API}/api/car-listings/${carId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_sold: !currentSold })
      });

      if (!res.ok) throw new Error("Failed to update status");

      // Update local state
      setListings((prev) =>
        prev.map((c) => (c.id === carId ? { ...c, is_sold: !currentSold } : c))
      );
    } catch (e) {
      console.error(e);
      alert("Failed to update sold status.");
    }
  };

  // Handle Delete listing
  const handleDeleteListing = async (carId) => {
    if (!window.confirm(t.confirmDelete || "Are you sure you want to delete this listing?")) return;

    try {
      const res = await authFetch(`${API}/api/car-listings/${carId}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Failed to delete listing");

      // Update state
      setListings((prev) => prev.filter((c) => c.id !== carId));
    } catch (e) {
      console.error(e);
      alert("Failed to delete listing.");
    }
  };

  // Handle Inquiry status toggle (Handled / Unhandled)
  const handleToggleInquiryHandled = async (inqId, currentHandled) => {
    try {
      const res = await authFetch(`${API}/api/inquiries/${inqId}/handle`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          handled: !currentHandled
        })
      });

      if (!res.ok) throw new Error("Failed to update inquiry status");

      // Update local state
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === inqId ? { ...inq, handled: !currentHandled } : inq))
      );
    } catch (e) {
      console.error(e);
      alert("Failed to update inquiry status.");
    }
  };

  // Edit Modal controls
  const openEditModal = (car) => {
    setEditingCar(car);
    setEditFormData({
      name: car.name,
      brand: car.brand,
      model: car.model,
      year: car.year,
      price: car.price,
      condition: car.condition || "Used",
      transmission: car.transmission || "Automatic",
      fuel_type: car.fuel_type || "Petrol",
      body_type: car.body_type || "Sedan",
      location: car.location || "Addis Ababa",
      description: car.description || "",
      is_sold: car.is_sold || false
    });
    setEditFiles([]);
    setEditPreviews([]);
    setEditError("");
  };

  const closeEditModal = () => {
    setEditingCar(null);
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditFiles = (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newFiles = [...editFiles];
      const newPreviews = [...editPreviews];

      for (const file of files) {
        newFiles.push(file);
        newPreviews.push(URL.createObjectURL(file));
      }
      setEditFiles(newFiles);
      setEditPreviews(newPreviews);
    }
  };

  const removeEditPreview = (index) => {
    const newFiles = [...editFiles];
    const newPreviews = [...editPreviews];

    URL.revokeObjectURL(newPreviews[index]);
    newFiles.splice(index, 1);
    newPreviews.splice(index, 1);

    setEditFiles(newFiles);
    setEditPreviews(newPreviews);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError("");

    try {
      const data = new FormData();
      Object.keys(editFormData).forEach((key) => {
        data.append(key, editFormData[key]);
      });

      editFiles.forEach((file) => {
        data.append("images", file);
      });

      const res = await fetch(`${API}/api/car-listings/${editingCar.id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      const responseData = await res.json();
      if (!res.ok) throw new Error(responseData.error || "Failed to update listing");

      // Update state
      setListings((prev) =>
        prev.map((c) => (c.id === editingCar.id ? { ...c, ...responseData } : c))
      );

      closeEditModal();
      fetchData(); // reload to get new image paths correctly parsed

    } catch (err) {
      console.error(err);
      setEditError(err.message || "Failed to update car.");
    } finally {
      setEditLoading(false);
    }
  };

  // Stats calculation
  const totalListings = listings.length;
  const activeListings = listings.filter((c) => !c.is_sold && c.is_approved).length;
  const pendingApproval = listings.filter((c) => !c.is_approved).length;
  const soldCars = listings.filter((c) => c.is_sold).length;
  const totalInquiries = inquiries.length;
  const pendingInquiries = inquiries.filter((i) => !i.handled).length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        <p className="text-gray-500 mt-4 text-sm">Loading seller dashboard...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/50 min-h-screen pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Pending Approval Banner */}
        {!user?.is_approved && (
          <div className="mb-8 bg-orange-50 border border-orange-200 text-orange-800 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 transition duration-300">
            <div className="bg-orange-100 text-orange-600 p-3 rounded-2xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-orange-950">Account Approval Pending</h3>
              <p className="text-sm text-orange-700 mt-1 leading-relaxed">
                Your seller account is currently pending administrator approval. You won't be able to post new vehicles or receive inquiries until approved.
              </p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4 border-b border-gray-100 pb-6">
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              {t.sellerDashboard}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Welcome back, <span className="font-bold text-gray-800">{user?.full_name}</span>. Manage your inventory and inquiries here.
            </p>
          </div>
          {user?.is_approved ? (
            <button
              onClick={() => navigate("/post-car")}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-2xl shadow-md shadow-red-200 transition duration-300 self-start sm:self-center"
            >
              + {t.postYourCar}
            </button>
          ) : (
            <button
              disabled
              title="Account approval pending"
              className="bg-gray-200 text-gray-400 font-bold px-6 py-3 rounded-2xl cursor-not-allowed self-start sm:self-center"
            >
              + {t.postYourCar}
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">

          <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
            <div className="bg-red-50 text-red-600 p-3 rounded-2xl w-fit mb-4">
              <Car className="w-6 h-6" />
            </div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Total Listings</p>
            <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">{totalListings}</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
            <div className="bg-green-50 text-green-600 p-3 rounded-2xl w-fit mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Active Listings</p>
            <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">{activeListings}</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
            <div className="bg-orange-50 text-orange-600 p-3 rounded-2xl w-fit mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Pending Approval</p>
            <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">{pendingApproval}</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm">
            <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl w-fit mb-4">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">New Inquiries</p>
            <p className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
              {pendingInquiries} <span className="text-xs font-bold text-gray-400">/ {totalInquiries}</span>
            </p>
          </div>

        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 mb-6 gap-2">
          <button
            onClick={() => setActiveTab("listings")}
            className={`pb-4 px-4 font-bold text-sm border-b-2 transition-all duration-300 ${activeTab === "listings"
                ? "border-red-600 text-red-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
          >
            📂 {t.myListings} ({listings.length})
          </button>
          <button
            onClick={() => setActiveTab("inquiries")}
            className={`pb-4 px-4 font-bold text-sm border-b-2 transition-all duration-300 ${activeTab === "inquiries"
                ? "border-red-600 text-red-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
          >
            💬 {t.inquiriesReceived} ({inquiries.length})
          </button>
        </div>

        {/* Listings Tab Content */}
        {activeTab === "listings" && (
          <div>
            {listings.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-sm">
                <Car className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-800">No Listings Yet</h3>
                <p className="text-gray-500 text-sm mt-1 mb-6">Start posting your vehicle on ZemenCars to reach buyers.</p>
                {user?.is_approved ? (
                  <button
                    onClick={() => navigate("/post-car")}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition"
                  >
                    Create Your First Listing
                  </button>
                ) : (
                  <p className="text-sm font-bold text-orange-600 bg-orange-50 px-4 py-2.5 rounded-xl inline-block">
                    ⏳ Waiting for Admin Approval to post listings
                  </p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((car) => {
                  const imageSrc = car.image_url.startsWith("http") ? car.image_url : `${API}${car.image_url}`;
                  return (
                    <div key={car.id} className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
                      <div className="relative h-48 bg-gray-100">
                        <img
                          src={imageSrc}
                          alt={car.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600";
                          }}
                        />
                        {/* Sold Badge */}
                        {car.is_sold && (
                          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                            <span className="bg-red-600 text-white font-black px-4 py-1.5 rounded-full text-xs uppercase tracking-wider">
                              {t.sold}
                            </span>
                          </div>
                        )}
                        {/* Approval Status Badges */}
                        {!car.is_sold && (
                          <div className="absolute top-3 left-3 flex gap-2">
                            {car.is_approved ? (
                              <span className="bg-green-600 text-white font-bold px-3 py-1 rounded-full text-[10px] uppercase">
                                {t.approved}
                              </span>
                            ) : (
                              <span className="bg-orange-500 text-white font-bold px-3 py-1 rounded-full text-[10px] uppercase">
                                {t.pending}
                              </span>
                            )}
                            {car.is_featured && (
                              <span className="bg-yellow-500 text-gray-900 font-bold px-3 py-1 rounded-full text-[10px] uppercase flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5" /> Featured
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">{car.brand}</span>
                          <h3 className="text-lg font-bold text-gray-900 leading-tight mt-0.5 truncate">{car.name}</h3>
                          <p className="text-xl font-black text-red-600 mt-2">
                            {car.price.toLocaleString()} <span className="text-xs font-bold">ETB</span>
                          </p>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-4">
                            <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1" /> {car.location}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                            <span className="flex items-center"><Calendar className="w-3.5 h-3.5 mr-1" /> {car.year}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-2 mt-6 pt-4 border-t border-gray-50">
                          {/* Toggle Sold */}
                          <button
                            onClick={() => handleToggleSold(car.id, car.is_sold)}
                            className={`col-span-2 text-center py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${car.is_sold
                                ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                : "bg-red-50 hover:bg-red-100 text-red-600"
                              }`}
                          >
                            {car.is_sold ? "↩️ Mark as Unsold" : "🤝 Mark as Sold"}
                          </button>

                          <button
                            onClick={() => openEditModal(car)}
                            className="flex items-center justify-center gap-1 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-2 rounded-xl text-xs transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> {t.edit}
                          </button>

                          <button
                            onClick={() => handleDeleteListing(car.id)}
                            className="flex items-center justify-center gap-1 bg-gray-900 hover:bg-red-600 text-white font-bold py-2 rounded-xl text-xs transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> {t.delete}
                          </button>

                          <button
                            onClick={() => navigate(`/cars/${car.id}`)}
                            className="col-span-2 flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl text-xs transition"
                          >
                            <Eye className="w-3.5 h-3.5" /> View Listing
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Inquiries Tab Content */}
        {activeTab === "inquiries" && (
          <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            {inquiries.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-sm font-medium">{t.noInquiries}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => {
                  const carImgSrc = inq.car_image.startsWith("http") ? inq.car_image : `${API}${inq.car_image}`;
                  return (
                    <div
                      key={inq.id}
                      className={`border rounded-2xl p-5 transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${inq.handled
                          ? "bg-gray-50/50 border-gray-100 opacity-75"
                          : "bg-red-50/10 border-red-100 shadow-sm"
                        }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Car thumbnail */}
                        <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 border bg-gray-50">
                          <img src={carImgSrc} alt={inq.car_name} className="w-full h-full object-cover" />
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-extrabold text-gray-900 text-sm">{inq.name}</h4>
                            <span className="text-xs text-gray-400 font-medium">| Inquired about</span>
                            <span
                              onClick={() => navigate(`/cars/${inq.car_id}`)}
                              className="text-xs text-red-600 font-bold hover:underline cursor-pointer"
                            >
                              {inq.car_name}
                            </span>
                          </div>

                          <p className="text-xs text-gray-500 mt-1 font-medium">
                            ✉️ {inq.email} {inq.phone && `| 📞 ${inq.phone}`}
                          </p>

                          <div className="mt-3 bg-white border border-gray-100 p-3.5 rounded-xl text-xs text-gray-700 italic max-w-xl">
                            "{inq.message}"
                          </div>

                          <span className="text-[10px] text-gray-400 block mt-2">
                            🕒 Received: {new Date(inq.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Action handled switch */}
                      <button
                        onClick={() => handleToggleInquiryHandled(inq.id, inq.handled)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 w-fit ${inq.handled
                            ? "bg-gray-100 text-gray-500 hover:bg-gray-200"
                            : "bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-200"
                          }`}
                      >
                        {inq.handled ? (
                          <>
                            <X className="w-3.5 h-3.5" /> Re-open Inquiry
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" /> Mark as Handled
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Edit Listing Modal */}
      {editingCar && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in duration-300">

            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Edit Car Listing</h2>
              <button
                onClick={closeEditModal}
                className="p-1 rounded-full text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {editError && (
              <div className="mb-4 bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Car Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={editFormData.name}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-red-500 focus:bg-white text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Brand</label>
                  <select
                    name="brand"
                    value={editFormData.brand}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-red-500 focus:bg-white text-sm transition text-gray-700 font-medium"
                  >
                    {BRANDS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Model</label>
                  <input
                    type="text"
                    name="model"
                    required
                    value={editFormData.model}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-red-500 focus:bg-white text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Year</label>
                  <input
                    type="number"
                    name="year"
                    required
                    value={editFormData.year}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-red-500 focus:bg-white text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Price (ETB)</label>
                  <input
                    type="number"
                    name="price"
                    required
                    value={editFormData.price}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-red-500 focus:bg-white text-sm transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Location</label>
                  <select
                    name="location"
                    value={editFormData.location}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-red-500 focus:bg-white text-sm transition text-gray-700 font-medium"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Condition</label>
                  <select
                    name="condition"
                    value={editFormData.condition}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm transition text-gray-700"
                  >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Used">Used</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Transmission</label>
                  <select
                    name="transmission"
                    value={editFormData.transmission}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm transition text-gray-700"
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Fuel Type</label>
                  <select
                    name="fuel_type"
                    value={editFormData.fuel_type}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm transition text-gray-700"
                  >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Body Type</label>
                  <select
                    name="body_type"
                    value={editFormData.body_type}
                    onChange={handleEditInputChange}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none text-sm transition text-gray-700"
                  >
                    {BODY_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description</label>
                <textarea
                  name="description"
                  rows="4"
                  required
                  value={editFormData.description}
                  onChange={handleEditInputChange}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 outline-none focus:border-red-500 focus:bg-white text-sm transition resize-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Upload More Photos</label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleEditFiles}
                  className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
                />
              </div>

              {editPreviews.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-2">
                  {editPreviews.map((preview, idx) => (
                    <div key={idx} className="relative rounded-xl overflow-hidden aspect-video border bg-gray-50">
                      <img src={preview} alt="New upload preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeEditPreview(idx)}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 transition hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-4 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3 px-4 rounded-xl transition text-sm text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl transition shadow shadow-red-200 text-sm flex items-center justify-center"
                >
                  {editLoading ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
