import React, { createContext, useState, useContext, useEffect } from "react";

export const FavouritesContext = createContext();

export function FavouritesProvider({ children }) {
  // Load favourites from localStorage on mount
  const [favourites, setFavourites] = useState(() => {
    const stored = localStorage.getItem("favourites");
    return stored ? JSON.parse(stored) : [];
  });

  // Save favourites to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("favourites", JSON.stringify(favourites));
  }, [favourites]);

  const addFavourite = (car) => {
    setFavourites((prev) => {
      if (prev.some((fav) => fav.id === car.id)) {
        return prev; // already in favourites, don't add again
      }
      return [...prev, car];
    });
  };  
  const removeFavourite = (id) => setFavourites((prev) => prev.filter((car) => car.id !== id));

  return (
    <FavouritesContext.Provider value={{ favourites, addFavourite, removeFavourite }}>
      {children}
    </FavouritesContext.Provider>
  );
}

// Fix: Add this hook for usage in other components
export function useFavourites() {
  return useContext(FavouritesContext);
}