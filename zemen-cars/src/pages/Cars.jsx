import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CarCard from "../components/CarCard";
import { useTranslation } from "../components/LanguageContext";
import { SlidersHorizontal, X, Search, ChevronDown, RefreshCw } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const BRANDS = ["Toyota", "Hyundai", "Volkswagen", "Mercedes-Benz", "BMW", "Nissan", "Suzuki", "Kia", "Ford", "Mitsubishi", "Honda", "Audi", "Land Rover", "Lexus"];
const CONDITIONS = ["New", "Used", "Like New"];
const TRANSMISSIONS = ["Automatic", "Manual"];
const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"];
const BODY_TYPES = ["SUV", "Sedan", "Hatchback", "Pickup", "Van", "Truck"];
const LOCATIONS = ["Addis Ababa", "Bahir Dar", "Hawassa", "Adama", "Mekelle", "Dire Dawa", "Gondar", "Dessie", "Jimma"];
const SELLER_TYPES = ["PRIVATE", "BROKER", "DEALER"];

export default function Cars() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  // Cars & Pagination State
  const [cars, setCars] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const limit = 12;

  // Sorting
  const [sortBy, setSortBy] = useState("newest"); // "newest", "price_asc", "price_desc", "year_desc"

  // Filter Drawer State (Mobile)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filters State
  const [filters, setFilters] = useState({
    search: "",
    brand: "",
    model: "",
    minPrice: "",
    maxPrice: "",
    minYear: "",
    maxYear: "",
    condition: "",
    transmission: "",
    fuelType: "",
    bodyType: "",
    location: "",
    sellerType: ""
  });

  // Watch URL params (e.g. if arriving from hero search, category link, or ticker click)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchVal = params.get("search") || "";
    const brandVal = params.get("brand") || "";
    const bodyTypeVal = params.get("bodyType") || params.get("type") || "";
    const locationVal = params.get("location") || "";
    const conditionVal = params.get("condition") || "";
    const sellerTypeVal = params.get("sellerType") || "";

    setFilters((prev) => ({
      ...prev,
      search: searchVal,
      brand: brandVal,
      bodyType: bodyTypeVal,
      location: locationVal,
      condition: conditionVal,
      sellerType: sellerTypeVal
    }));
    setPage(1);
  }, [location.search]);

  // Fetch cars matching filters
  const fetchCars = async () => {
    setLoading(true);
    setErr("");

    const qs = new URLSearchParams();
    if (filters.search) qs.append("search", filters.search);
    if (filters.brand) qs.append("brand", filters.brand);
    if (filters.model) qs.append("model", filters.model);
    if (filters.minPrice) qs.append("minPrice", filters.minPrice);
    if (filters.maxPrice) qs.append("maxPrice", filters.maxPrice);
    if (filters.minYear) qs.append("minYear", filters.minYear);
    if (filters.maxYear) qs.append("maxYear", filters.maxYear);
    if (filters.condition) qs.append("condition", filters.condition);
    if (filters.transmission) qs.append("transmission", filters.transmission);
    if (filters.fuelType) qs.append("fuelType", filters.fuelType);
    if (filters.bodyType) qs.append("bodyType", filters.bodyType);
    if (filters.location) qs.append("location", filters.location);
    if (filters.sellerType) qs.append("sellerType", filters.sellerType);

    qs.append("page", page);
    qs.append("limit", limit);
    qs.append("sortBy", sortBy);

    try {
      const res = await fetch(`${API}/api/cars?${qs.toString()}`);
      if (!res.ok) throw new Error("Failed to retrieve listings");
      const data = await res.json();
      setCars(data.cars || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
      setErr("Failed to load cars list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, [filters, page, sortBy]);

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const clearFilter = (name) => {
    setFilters((prev) => ({ ...prev, [name]: "" }));
    setPage(1);
  };

  const clearAllFilters = () => {
    setFilters({
      search: "",
      brand: "",
      model: "",
      minPrice: "",
      maxPrice: "",
      minYear: "",
      maxYear: "",
      condition: "",
      transmission: "",
      fuelType: "",
      bodyType: "",
      location: "",
      sellerType: ""
    });
    setPage(1);
    navigate("/cars");
  };

  // Get count of active filters (excluding search)
  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) => key !== "search" && value !== ""
  ).length;

  const totalPages = Math.ceil(total / limit);

  // Render Filter Form Content
  const renderFilterControls = () => (
    <div className="space-y-6">

      {/* Brand */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.brand}</label>
        <select
          value={filters.brand}
          onChange={(e) => handleFilterChange("brand", e.target.value)}
          className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500 font-medium text-gray-700"
        >
          <option value="">All Brands</option>
          {BRANDS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      {/* Model */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.model}</label>
        <input
          type="text"
          value={filters.model}
          onChange={(e) => handleFilterChange("model", e.target.value)}
          placeholder="e.g. Corolla"
          className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500 font-medium text-gray-700"
        />
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Price Range (ETB)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min Price"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange("minPrice", e.target.value)}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-red-500"
          />
          <input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-red-500"
          />
        </div>
      </div>

      {/* Year Range */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Year Range</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min Year"
            min="1990"
            max="2026"
            value={filters.minYear}
            onChange={(e) => handleFilterChange("minYear", e.target.value)}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-red-500"
          />
          <input
            type="number"
            placeholder="Max Year"
            min="1990"
            max="2026"
            value={filters.maxYear}
            onChange={(e) => handleFilterChange("maxYear", e.target.value)}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-red-500"
          />
        </div>
      </div>

      {/* Condition */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.condition}</label>
        <select
          value={filters.condition}
          onChange={(e) => handleFilterChange("condition", e.target.value)}
          className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500 text-gray-700"
        >
          <option value="">Any Condition</option>
          {CONDITIONS.map((c) => (
            <option key={c} value={c}>
              {c === "New" ? t.new : c === "Like New" ? t.likeNew : t.used}
            </option>
          ))}
        </select>
      </div>

      {/* Transmission */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.transmission}</label>
        <div className="flex gap-2">
          {TRANSMISSIONS.map((tVal) => (
            <button
              key={tVal}
              type="button"
              onClick={() => handleFilterChange("transmission", filters.transmission === tVal ? "" : tVal)}
              className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl border transition-all duration-300 ${filters.transmission === tVal
                ? "bg-red-600 text-white border-transparent"
                : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
            >
              {tVal === "Automatic" ? t.automatic : t.manual}
            </button>
          ))}
        </div>
      </div>

      {/* Fuel Type */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.fuelType}</label>
        <select
          value={filters.fuelType}
          onChange={(e) => handleFilterChange("fuelType", e.target.value)}
          className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500 text-gray-700"
        >
          <option value="">Any Fuel Type</option>
          {FUEL_TYPES.map((f) => (
            <option key={f} value={f}>
              {f === "Petrol" ? t.petrol : f === "Diesel" ? t.diesel : f === "Hybrid" ? t.hybrid : t.electric}
            </option>
          ))}
        </select>
      </div>

      {/* Body Type */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.bodyType}</label>
        <select
          value={filters.bodyType}
          onChange={(e) => handleFilterChange("bodyType", e.target.value)}
          className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500 text-gray-700"
        >
          <option value="">Any Body Type</option>
          {BODY_TYPES.map((b) => (
            <option key={b} value={b}>
              {b === "SUV" ? t.suv : b === "Sedan" ? t.sedan : b === "Hatchback" ? t.hatchback : b === "Pickup" ? t.pickup : b === "Van" ? t.van : t.truck}
            </option>
          ))}
        </select>
      </div>

      {/* Location */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.location}</label>
        <select
          value={filters.location}
          onChange={(e) => handleFilterChange("location", e.target.value)}
          className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500 text-gray-700"
        >
          <option value="">Any Location</option>
          {LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      {/* Seller Type */}
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{t.sellerType}</label>
        <select
          value={filters.sellerType}
          onChange={(e) => handleFilterChange("sellerType", e.target.value)}
          className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500 text-gray-700"
        >
          <option value="">Any Seller Type</option>
          {SELLER_TYPES.map((st) => (
            <option key={st} value={st}>
              {st === "PRIVATE" ? t.private : st === "BROKER" ? t.broker : t.dealer}
            </option>
          ))}
        </select>
      </div>

      {/* Reset button */}
      <button
        type="button"
        onClick={clearAllFilters}
        className="w-full border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5"
      >
        <RefreshCw className="w-3.5 h-3.5" /> Clear All Filters
      </button>

    </div>
  );

  return (
    <div className="bg-gray-50/50 min-h-screen pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col lg:flex-row gap-8">

          {/* LEFT SIDEBAR: FILTERS (DESKTOP ONLY) */}
          <div className="hidden lg:block w-72 bg-white border border-gray-100 p-6 rounded-3xl shadow-sm h-fit sticky top-28">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <h3 className="font-black text-gray-900 text-lg flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-red-600" /> Filters
              </h3>
              {activeFiltersCount > 0 && (
                <span className="bg-red-50 text-red-600 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {activeFiltersCount} active
                </span>
              )}
            </div>
            {renderFilterControls()}
          </div>

          {/* RIGHT SIDE: RESULTS */}
          <div className="flex-1">

            {/* Top Toolbar */}
            <div className="bg-white border border-gray-100 p-4 sm:p-5 rounded-3xl shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">

              {/* Search input field */}
              <div className="relative flex-1 max-w-md">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <Search className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-200 bg-gray-50/50 rounded-2xl outline-none focus:border-red-500 focus:bg-white transition text-sm"
                />
                {filters.search && (
                  <button
                    onClick={() => clearFilter("search")}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sort & Mobile filter trigger */}
              <div className="flex items-center gap-3 justify-between sm:justify-start">

                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center gap-1.5 border border-gray-200 px-4 py-2.5 rounded-2xl text-xs font-bold hover:bg-gray-50 text-gray-700"
                >
                  <SlidersHorizontal className="w-4 h-4 text-red-600" /> Filters
                  {activeFiltersCount > 0 && (
                    <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400 hidden sm:inline">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="border border-gray-200 bg-white rounded-2xl px-3 py-2.5 text-xs font-bold text-gray-700 outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="newest">Newest Listed</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="year_desc">Year: Newest First</option>
                  </select>
                </div>

              </div>
            </div>

            {/* Active Filters Pills (only visible if there are filter settings) */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <span className="text-xs font-bold text-gray-400">Active Filters:</span>
                {Object.entries(filters).map(([key, value]) => {
                  if (key === "search" || !value) return null;
                  return (
                    <span
                      key={key}
                      className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5"
                    >
                      <span className="capitalize">{key}:</span> {value}
                      <button onClick={() => clearFilter(key)} className="hover:text-red-800 transition">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-gray-400 hover:text-red-600 underline ml-2 transition"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Count Info */}
            <div className="mb-4 text-xs font-bold text-gray-400">
              {loading ? "Searching..." : `Showing ${cars.length} of ${total} vehicles match your search`}
            </div>

            {/* ERROR MESSAGE */}
            {err && (
              <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl text-sm font-medium mb-6">
                ⚠️ {err}
              </div>
            )}

            {/* GRID OF LISTINGS */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white border border-gray-100 rounded-3xl h-80 animate-pulse shadow-sm">
                    <div className="bg-gray-100 h-48 rounded-t-3xl"></div>
                    <div className="p-5 space-y-3">
                      <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                      <div className="h-6 bg-gray-100 rounded w-2/3"></div>
                      <div className="h-4 bg-gray-100 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : cars.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-sm">
                <SlidersHorizontal className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-800">{t.noCarsFound}</h3>
                <p className="text-gray-500 text-sm mt-1 mb-6">Try adjusting your filters, searching for something else, or clearing all tags.</p>
                <button
                  onClick={clearAllFilters}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-xl shadow-md transition"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {cars.map((car) => (
                  <CarCard key={car.id} car={car} apiBase={API} />
                ))}
              </div>
            )}

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={`px-4 py-2 text-xs font-bold rounded-xl border transition duration-300 ${page === 1
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    }`}
                >
                  Previous
                </button>

                <span className="text-xs font-bold text-gray-500">
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={`px-4 py-2 text-xs font-bold rounded-xl border transition duration-300 ${page === totalPages
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    }`}
                >
                  Next
                </button>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* MOBILE FILTERS DRAWER / SLIDE-OVER */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="bg-white w-full max-w-xs h-full overflow-y-auto p-6 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">

            <div>
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
                <h3 className="font-black text-gray-900 text-lg flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-red-600" /> Filters
                </h3>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1 rounded-full text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderFilterControls()}
            </div>

            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-8 w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl shadow-md shadow-red-200 transition"
            >
              Apply Filters
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
