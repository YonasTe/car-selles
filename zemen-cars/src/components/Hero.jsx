import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Fuel, Gauge, Settings2, Calendar, ChevronRight } from "lucide-react";
import { useTranslation } from "./LanguageContext";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const FEATURED_CAR = {
  brand: "HYUNDAI",
  model: "TUCSON",
  tagline: "A Masterpiece of Design and Innovation",
  specs: [
    { icon: Fuel, label: "Fuel Type", value: "Hybrid / Electric" },
    { icon: Gauge, label: "Mileage", value: "28,000 km" },
    { icon: Settings2, label: "Transmission", value: "Automatic 8-Speed" },
    { icon: Calendar, label: "Year", value: "2024" },
  ],
  image: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=90&w=1920",
};

export default function Hero() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [featuredCar, setFeaturedCar] = useState(FEATURED_CAR);

  useEffect(() => {
    const fetchHeroBanner = async () => {
      try {
        const res = await fetch(`${API}/api/settings/hero_banner`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.value) {
            setFeaturedCar({
              brand: data.value.brand || FEATURED_CAR.brand,
              model: data.value.model || FEATURED_CAR.model,
              tagline: data.value.tagline || FEATURED_CAR.tagline,
              image: data.value.image || FEATURED_CAR.image,
              specs: [
                { icon: Fuel, label: "Fuel Type", value: data.value.fuel_type || "Hybrid / Electric" },
                { icon: Gauge, label: "Mileage", value: data.value.mileage || "28,000 km" },
                { icon: Settings2, label: "Transmission", value: data.value.transmission || "Automatic 8-Speed" },
                { icon: Calendar, label: "Year", value: data.value.year || "2024" },
              ]
            });
          }
        }
      } catch (err) {
        console.error("Failed to load hero banner settings", err);
      }
    };
    fetchHeroBanner();
  }, []);

  return (
    <section className="relative w-full overflow-hidden flex items-center" style={{ minHeight: "90vh" }}>
      {/* ── Background Image ── */}
      <div className="absolute inset-0">
        <img
          src={featuredCar.image}
          alt={`${featuredCar.brand} ${featuredCar.model}`}
          className="w-full h-full object-cover object-center"
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
      </div>

      {/* ── Content Grid ── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-20 flex flex-col gap-8">

        {/* Top: Brand label */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3"
        >
          <span className="h-px w-10 bg-red-600 block" />
          <span className="text-red-500 text-xs font-black tracking-[0.3em] uppercase">
            ZemenCars — Premium Selection
          </span>
        </motion.div>

        {/* Middle: Two-column layout */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">

          {/* ── Left: Title block ── */}
          <div className="flex-1 max-w-2xl">
            <motion.p
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-red-500 text-sm font-black tracking-widest uppercase mb-2"
            >
              {featuredCar.brand}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-white font-black leading-none tracking-tight mb-4"
              style={{ fontSize: "clamp(3rem, 8vw, 6rem)" }}
            >
              {featuredCar.model}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="text-gray-300 text-base sm:text-lg font-light max-w-md mb-10 leading-relaxed"
            >
              {featuredCar.tagline}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="flex flex-wrap gap-4"
            >
              <button
                onClick={() => navigate("/cars")}
                className="bg-red-600 hover:bg-red-700 text-white font-black px-8 py-3.5 rounded-xl 
                           shadow-lg shadow-red-900/40 transition duration-300 flex items-center gap-2 group text-sm tracking-wide"
              >
                View Details
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </div>

          {/* ── Right: Specs Panel ── */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="w-full lg:w-72 xl:w-80 backdrop-blur-md bg-black/50 border border-white/10 
                       rounded-2xl p-6 space-y-5 shadow-2xl"
          >
            <div className="border-b border-white/10 pb-4 mb-2">
              <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-1">
                Vehicle Specifications
              </p>
              <h3 className="text-white font-bold text-lg leading-tight">
                {featuredCar.brand} {featuredCar.model}
              </h3>
            </div>

            {featuredCar.specs.map((spec, i) => (
              <motion.div
                key={spec.label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.4 }}
                className="flex items-center gap-4"
              >
                <div className="bg-red-600/20 border border-red-600/30 rounded-xl p-2.5 flex-shrink-0">
                  <spec.icon className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                    {spec.label}
                  </p>
                  <p className="text-white text-sm font-bold mt-0.5">{spec.value}</p>
                </div>
              </motion.div>
            ))}

            <div className="pt-3 border-t border-white/10">
              <button
                onClick={() => navigate("/cars")}
                className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-black 
                           py-2.5 rounded-xl transition duration-300 tracking-wider uppercase"
              >
                Explore All Premium Cars
              </button>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
