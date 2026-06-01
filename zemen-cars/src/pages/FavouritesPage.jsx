import React from "react";
import { useFavourites } from "../components/FavouritesContext";
import CarCard from "../components/CarCard";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

export default function FavouritesPage() {
  const { favourites } = useFavourites();

  return (
    <div className="mt-24 px-6">
      <h1 className="text-3xl font-bold mb-6">My Favourite Cars</h1>
      {favourites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {favourites.map((car) => (
            <CarCard key={car.id} car={car} apiBase={API} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">You haven’t saved any favourite cars yet.</p>
      )}
    </div>
  );
}
