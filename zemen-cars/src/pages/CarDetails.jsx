import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "../components/LanguageContext";
import { useAuth } from "../components/AuthContext";
import CarCard from "../components/CarCard";
import { MapPin, Calendar, Gauge, User, Phone, Mail, ChevronLeft, ChevronRight } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function CarDetails() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();

  const [car, setCar] = useState(null);
  const [similarCars, setSimilarCars] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Inquiry Form state
  const [inquiryData, setInquiryData] = useState({
    name: user?.full_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    message: ""
  });
  const [inquirySending, setInquirySending] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState("");

  // Sync user info if loaded later
  useEffect(() => {
    if (user) {
      setInquiryData((prev) => ({
        ...prev,
        name: user.full_name,
        email: user.email,
        phone: user.phone || ""
      }));
    }
  }, [user]);

  useEffect(() => {
    const fetchCarAndSimilar = async () => {
      setLoading(true);
      setErr("");
      try {
        // 1. Fetch car detail
        const res = await fetch(`${API}/api/cars/${id}`);
        if (!res.ok) throw new Error("Listing not found");
        const data = await res.json();
        setCar(data);
        setActiveImageIndex(0);

        // 2. Fetch similar cars matching either brand or bodyType
        const similarRes = await fetch(`${API}/api/cars?brand=${data.brand}&limit=4`);
        if (similarRes.ok) {
          const similarData = await similarRes.json();
          // Filter out the current car
          const filtered = (similarData.cars || []).filter(c => c.id !== data.id);
          setSimilarCars(filtered);
        }
      } catch (err) {
        console.error(err);
        setErr("Could not retrieve car information.");
      } finally {
        setLoading(false);
      }
    };

    fetchCarAndSimilar();
  }, [id]);

  const handleInquiryChange = (e) => {
    setInquiryData({ ...inquiryData, [e.target.name]: e.target.value });
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquirySending(true);
    setInquiryStatus("");

    try {
      const token = localStorage.getItem("token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API}/api/inquiries`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          car_id: car.id,
          ...inquiryData
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit inquiry");

      setInquiryStatus("success");
      setInquiryData((prev) => ({ ...prev, message: "" }));
    } catch (e) {
      console.error(e);
      setInquiryStatus("error");
    } finally {
      setInquirySending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        <p className="text-gray-500 mt-4 text-sm">Retrieving car specs...</p>
      </div>
    );
  }

  if (err || !car) {
    return (
      <div className="max-w-md mx-auto my-28 bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-3xl text-center shadow">
        <p className="font-semibold text-lg">{err || "Car details not found."}</p>
        <Link to="/cars" className="mt-4 inline-block bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow hover:bg-red-700 transition">
          Back to Listings
        </Link>
      </div>
    );
  }

  // Multi images logic
  const allImages = [];
  if (car.image_url) {
    // Make sure main image is first
    allImages.push(car.image_url.startsWith("http") ? car.image_url : `${API}${car.image_url}`);
  }
  if (car.images && car.images.length > 0) {
    car.images.forEach((img) => {
      const formattedUrl = img.url.startsWith("http") ? img.url : `${API}${img.url}`;
      // Avoid duplication of main image url
      if (img.url !== car.image_url) {
        allImages.push(formattedUrl);
      }
    });
  }

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="bg-gray-50/50 min-h-screen pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Back Link */}
        <Link to="/cars" className="inline-flex items-center text-sm font-bold text-gray-600 hover:text-red-600 mb-6 transition">
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to all listings
        </Link>

        {/* Title and Price Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-100 gap-4">
          <div>
            <span className="text-xs font-black tracking-widest text-red-600 uppercase">
              {car.brand}
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mt-1">
              {car.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mt-2 font-medium">
              <span className="flex items-center"><MapPin className="w-4 h-4 mr-1.5 text-gray-400" /> {car.location}</span>
              <span className="h-4 w-px bg-gray-200"></span>
              <span className="flex items-center"><Calendar className="w-4 h-4 mr-1.5 text-gray-400" /> {car.year}</span>
              <span className="h-4 w-px bg-gray-200"></span>
              <span className="flex items-center"><Gauge className="w-4 h-4 mr-1.5 text-gray-400" /> {car.transmission === "Automatic" ? t.automatic : t.manual}</span>
            </div>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-3xl p-5 md:text-right min-w-[200px]">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-wider mb-1">{t.price}</p>
            <p className="text-3xl font-black text-red-600 tracking-tight">
              {car.price.toLocaleString()} <span className="text-base font-bold">ETB</span>
            </p>
          </div>
        </div>

        {/* Grid Body */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

          {/* Images Section (Left 2 Columns) */}
          <div className="lg:col-span-2 space-y-4">

            {/* Active Image Slider */}
            <div className="relative h-96 sm:h-[480px] bg-gray-900 rounded-3xl overflow-hidden shadow-lg group">
              <img
                src={allImages[activeImageIndex]}
                alt={`${car.name} - View ${activeImageIndex + 1}`}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1200";
                }}
              />

              {allImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2.5 backdrop-blur-sm transition-all duration-300 opacity-0 group-hover:opacity-100"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2.5 backdrop-blur-sm transition-all duration-300 opacity-0 group-hover:opacity-100"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>

                  {/* Indicators */}
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/40 px-3 py-1.5 rounded-full text-xs font-bold text-white backdrop-blur-sm">
                    {activeImageIndex + 1} / {allImages.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail previews */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto py-2 pr-2">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`flex-shrink-0 w-24 h-16 rounded-2xl overflow-hidden border-2 transition-all duration-300 bg-white ${activeImageIndex === idx ? "border-red-600 scale-95" : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                  >
                    <img src={img} alt="Thumbnail preview" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Description Card */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">{t.description}</h2>
              <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">
                {car.description || "No description provided for this listing."}
              </p>
            </div>

            {/* Specifications Details Table */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Specifications</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.brand}</span>
                  <span className="text-sm text-gray-800 font-bold">{car.brand}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.model}</span>
                  <span className="text-sm text-gray-800 font-bold">{car.model}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.year}</span>
                  <span className="text-sm text-gray-800 font-bold">{car.year}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.condition}</span>
                  <span className="text-sm text-gray-800 font-bold">
                    {car.condition === "New" ? t.new : car.condition === "Like New" ? t.likeNew : t.used}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.transmission}</span>
                  <span className="text-sm text-gray-800 font-bold">
                    {car.transmission === "Automatic" ? t.automatic : t.manual}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.fuelType}</span>
                  <span className="text-sm text-gray-800 font-bold">
                    {car.fuel_type === "Electric" ? t.electric : car.fuel_type === "Hybrid" ? t.hybrid : car.fuel_type === "Diesel" ? t.diesel : t.petrol}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.bodyType}</span>
                  <span className="text-sm text-gray-800 font-bold">
                    {car.body_type === "SUV" ? t.suv : car.body_type === "Sedan" ? t.sedan : car.body_type === "Hatchback" ? t.hatchback : car.body_type === "Pickup" ? t.pickup : car.body_type === "Van" ? t.van : car.body_type === "Truck" ? t.truck : t.other}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-50 py-2.5 px-1">
                  <span className="text-sm text-gray-400 font-semibold">{t.location}</span>
                  <span className="text-sm text-gray-800 font-bold">{car.location}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact and Seller Card (Right Column) */}
          <div className="space-y-6">

            {/* Seller Info Card */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{t.sellerType} Info</h2>
              <div className="flex items-center space-x-3 mb-4 pb-4 border-b border-gray-100">
                <div className="bg-red-50 p-3 rounded-full">
                  <User className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h4 className="font-extrabold text-gray-900">{car.seller_name || "Zemen Vendor"}</h4>
                  <p className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full inline-block mt-0.5 uppercase">
                    {car.seller_type === "PRIVATE" ? t.private : car.seller_type === "BROKER" ? t.broker : t.dealer}
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 text-sm text-gray-600 font-medium">
                {car.seller_phone && (
                  <div className="flex items-center">
                    <Phone className="w-4 h-4 mr-3 text-gray-400" />
                    <a href={`tel:${car.seller_phone}`} className="hover:text-red-600 transition">
                      {car.seller_phone}
                    </a>
                  </div>
                )}
                {car.seller_email && (
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 mr-3 text-gray-400" />
                    <a href={`mailto:${car.seller_email}`} className="hover:text-red-600 transition truncate">
                      {car.seller_email}
                    </a>
                  </div>
                )}
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                  <span>{car.seller_location || car.location}</span>
                </div>
              </div>
            </div>

            {/* Contact Seller Inquiry Form */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{t.contactSeller}</h2>

              {inquiryStatus === "success" && (
                <div className="mb-4 bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl text-xs font-semibold">
                  {t.inquirySuccess}
                </div>
              )}

              {inquiryStatus === "error" && (
                <div className="mb-4 bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl text-xs font-semibold">
                  Something went wrong. Please try again later.
                </div>
              )}

              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div>
                  <input
                    type="text"
                    name="name"
                    placeholder={t.name}
                    required
                    value={inquiryData.name}
                    onChange={handleInquiryChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white transition duration-300"
                  />
                </div>
                <div>
                  <input
                    type="email"
                    name="email"
                    placeholder={t.email}
                    required
                    value={inquiryData.email}
                    onChange={handleInquiryChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white transition duration-300"
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    name="phone"
                    placeholder={t.phone}
                    value={inquiryData.phone}
                    onChange={handleInquiryChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white transition duration-300"
                  />
                </div>
                <div>
                  <textarea
                    name="message"
                    rows="4"
                    placeholder="Enter your message or questions about the car..."
                    required
                    value={inquiryData.message}
                    onChange={handleInquiryChange}
                    className="w-full border border-gray-200 bg-gray-50/50 rounded-2xl px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white transition duration-300 resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={inquirySending}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-2xl shadow-md shadow-red-200 hover:shadow-lg transition duration-300 text-sm"
                >
                  {inquirySending ? "Sending..." : t.sendInquiry}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Similar Listings Section */}
        {similarCars.length > 0 && (
          <div className="mt-16 border-t border-gray-100 pt-16">
            <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">
              {t.similarCars}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
              {similarCars.map((similarCar) => (
                <CarCard key={similarCar.id} car={similarCar} apiBase={API} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
