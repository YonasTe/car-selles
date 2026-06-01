import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useFavourites } from "./FavouritesContext";
import { useTranslation } from "./LanguageContext";
import { Heart, MapPin, Calendar, Gauge } from "lucide-react";

export default function CarCard({ car, apiBase = "http://localhost:5000" }) {
  const { favourites, addFavourite, removeFavourite } = useFavourites();
  const { t } = useTranslation();
  const isFav = favourites.some((fav) => fav.id === car.id);

  const toggleFavourite = () => {
    if (isFav) {
      removeFavourite(car.id);
    } else {
      addFavourite(car);
    }
  };

  // Determine image URL
  const imageUrl = car.image_url?.startsWith("http")
    ? car.image_url
    : `${apiBase}${car.image_url}`;

  // Localized Seller Type string
  const getSellerTypeLabel = (type) => {
    if (!type) return "";
    switch (type.toUpperCase()) {
      case "PRIVATE": return t.private;
      case "BROKER": return t.broker;
      case "DEALER": return t.dealer;
      default: return type;
    }
  };

  // Localized Condition badge color
  const getConditionStyles = (condition) => {
    switch (condition?.toLowerCase()) {
      case "new": return "bg-green-100 text-green-800 border-green-200";
      case "like new": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-amber-100 text-amber-800 border-amber-200";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, boxShadow: "0px 15px 35px rgba(0,0,0,0.15)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="w-full bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-md flex flex-col justify-between group relative"
    >
      {/* Badges container */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
        {car.seller_type && (
          <span className="bg-red-600/90 backdrop-blur-sm text-white text-[10px] tracking-wide font-black px-2.5 py-1 rounded-full shadow-sm">
            {getSellerTypeLabel(car.seller_type)}
          </span>
        )}
        {car.condition && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getConditionStyles(car.condition)}`}>
            {car.condition === "New" ? t.new : car.condition === "Like New" ? t.likeNew : t.used}
          </span>
        )}
      </div>

      {/* Favourite button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          toggleFavourite();
        }}
        aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
        className="absolute top-3 right-3 bg-white/80 backdrop-blur-md rounded-full p-2.5 shadow-md hover:bg-white text-red-500 transition-all duration-300 z-20 hover:scale-110 active:scale-95"
      >
        <Heart className={`w-4.5 h-4.5 transition-all duration-300 ${isFav ? "fill-red-500 stroke-red-500" : "stroke-gray-600 hover:stroke-red-500"}`} />
      </button>

      {/* clickable card content */}
      <Link to={`/cars/${car.id}`} className="flex-grow flex flex-col">
        {/* Image */}
        <div className="overflow-hidden h-48 sm:h-56 relative bg-gray-100">
          <motion.img
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4 }}
            className="object-cover w-full h-full"
            src={imageUrl}
            alt={car.name}
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600";
            }}
          />
          {car.is_featured && (
            <div className="absolute bottom-3 left-3 bg-yellow-500 text-black text-[10px] font-extrabold uppercase px-2 py-0.5 rounded shadow">
              🔥 {t.featured}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="px-5 py-4 flex-grow flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-red-600 tracking-widest uppercase">
              {car.brand}
            </span>
            <h5 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-red-600 transition duration-300 mt-1 line-clamp-1">
              {car.name}
            </h5>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-2 gap-y-2 gap-x-1 mt-3.5 mb-2.5 text-[11px] font-medium text-gray-500 border-b border-gray-50 pb-3">
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                <span>{car.year}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Gauge className="w-3.5 h-3.5 text-gray-400" />
                <span>{car.transmission === "Automatic" ? t.automatic : t.manual}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span className="truncate max-w-[80px]">{car.location}</span>
              </div>
              <div className="flex items-center space-x-1.5 font-semibold text-gray-600">
                <span>⚡ {car.fuel_type === "Electric" ? t.electric : car.fuel_type === "Hybrid" ? t.hybrid : car.fuel_type === "Diesel" ? t.diesel : t.petrol}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2 pt-1">
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">{t.price}</span>
              <span className="text-xl font-extrabold text-red-600 tracking-tight">
                {car.price.toLocaleString()} <span className="text-[11px] font-bold">ETB</span>
              </span>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              className="text-white bg-gray-950 group-hover:bg-red-600 hover:bg-red-700 
                         font-bold rounded-xl text-xs px-4 py-2.5
                         transition-all duration-300 shadow shadow-gray-100 flex items-center space-x-1"
            >
              <span>{t.viewDetails}</span>
            </motion.button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
