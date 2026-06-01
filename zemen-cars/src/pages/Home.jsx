import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Hero from "../components/Hero";
import BrandTicker from "../components/BrandTicker";
import CarCard from "../components/CarCard";
import { useTranslation } from "../components/LanguageContext";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, SlidersHorizontal } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function Home() {
  const { t } = useTranslation();
  const [cars, setCars] = useState([]);
  const [featuredCars, setFeaturedCars] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [featuredLoading, setFeaturedLoading] = useState(false);
  const [err, setErr] = useState("");

  const limit = 12;
  const location = useLocation();
  const navigate = useNavigate();

  // Fetch Featured Cars
  useEffect(() => {
    const fetchFeatured = async () => {
      setFeaturedLoading(true);
      try {
        const res = await fetch(`${API}/api/cars?isFeatured=true&limit=4`);
        if (res.ok) {
          const data = await res.json();
          setFeaturedCars(data.cars || []);
        }
      } catch (err) {
        console.error("Failed to load featured cars", err);
      } finally {
        setFeaturedLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  // Fetch Recent Cars
  useEffect(() => {
    const fetchCars = async () => {
      setLoading(true);
      setErr("");

      const qs = new URLSearchParams();
      qs.append("page", page);
      qs.append("limit", limit);

      const urlParams = new URLSearchParams(location.search);
      const search = urlParams.get("search");
      if (search) qs.append("search", search);

      try {
        const res = await fetch(`${API}/api/cars?${qs.toString()}`);
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const data = await res.json();
        setCars(data.cars || []);
        setTotal(data.total || 0);
      } catch (e) {
        console.error(e);
        setErr("Failed to load cars.");
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, [page, location.search]);

  const totalPages = Math.ceil(total / limit);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.07 } },
  };

  const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  };

  return (
    <div className="bg-gray-50/50 min-h-screen pb-12">
      <Hero />

      {/* Popular Brands */}
      <div className="text-center font-black text-3xl sm:text-4xl text-gray-900 mt-20 mb-4 tracking-tight">
        {t.popularBrands}
      </div>
      <BrandTicker />

      {/* FEATURED CARS */}
      {featuredCars.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <div className="flex flex-col items-center text-center mb-10">
            <span className="bg-yellow-100 text-yellow-800 text-xs font-black px-3.5 py-1 rounded-full flex items-center gap-1 uppercase tracking-wider shadow-sm mb-3">
              <Sparkles className="w-3.5 h-3.5 fill-current" /> Spotlight
            </span>
            <h2 className="font-black text-3xl sm:text-4xl text-gray-900 tracking-tight">
              Featured Vehicles
            </h2>
            <p className="text-gray-500 text-sm max-w-md mt-2">
              Handpicked top-tier listings promoted by ZemenCars.
            </p>
          </div>

          {featuredLoading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 xl:gap-8">
              {featuredCars.map((car) => (
                <CarCard key={car.id} car={car} apiBase={API} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ALL / RECENT LISTINGS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-10 gap-4">
          <div>
            <h2 className="font-black text-3xl sm:text-4xl text-gray-900 tracking-tight">
              {t.recentFeaturedListings}
            </h2>
            <p className="text-gray-500 text-sm mt-2 max-w-md">
              Browse verified listings from trusted private sellers and dealers across Ethiopia.
            </p>
          </div>
          <button
            onClick={() => navigate("/cars")}
            className="flex items-center gap-2 border border-gray-200 bg-white hover:bg-red-50 hover:border-red-300 hover:text-red-600 text-gray-700 font-bold px-5 py-2.5 rounded-2xl transition duration-300 text-sm self-start sm:self-auto shadow-sm"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Advanced Filters
          </button>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center my-12 py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600" />
            <p className="text-gray-500 text-sm mt-4">{t.loadingCars}</p>
          </div>
        )}

        {err && (
          <div className="max-w-md mx-auto my-12 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-center text-sm">
            {err}
          </div>
        )}

        {!loading && !err && (
          <>
            {/* Results count */}
            {total > 0 && (
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-6">
                Showing {cars.length} of {total} listings
              </p>
            )}

            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 xl:gap-8"
            >
              {cars.length > 0 ? (
                cars.map((car) => (
                  <motion.div key={car.id} variants={item}>
                    <CarCard car={car} apiBase={API} />
                  </motion.div>
                ))
              ) : (
                <div className="col-span-4 text-center py-24 bg-white border border-gray-100 rounded-3xl">
                  <p className="text-gray-400 text-lg font-semibold">{t.noCarsFound}</p>
                  <p className="text-gray-400 text-sm mt-1">
                    {(() => {
                      const q = new URLSearchParams(location.search).get("search");
                      return q
                        ? `No matches for "${q}". Try another query.`
                        : "There are currently no listings available.";
                    })()}
                  </p>
                </div>
              )}
            </motion.div>

            {/* CTA + Pagination */}
            <div className="flex flex-col items-center gap-8 mt-12">
              <button
                onClick={() => navigate("/cars")}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-10 py-3.5 rounded-2xl shadow-lg shadow-red-200 hover:shadow-xl transition duration-300 flex items-center gap-2 group text-sm"
              >
                Browse All Listings{" "}
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </button>

              {totalPages > 1 && (
                <div className="flex items-center gap-4">
                  <button
                    disabled={page === 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 700, behavior: "smooth" });
                    }}
                    className={`px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-300 ${page === 1
                      ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-white border-gray-200 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      }`}
                  >
                    Previous
                  </button>

                  <span className="text-sm font-bold text-gray-500">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    disabled={page === totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 700, behavior: "smooth" });
                    }}
                    className={`px-5 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-300 ${page === totalPages
                      ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-white border-gray-200 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      }`}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
