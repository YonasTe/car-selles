import React from "react";

// swap with your actual /src/assets/types/ images
import suvImg from "../assets/types/suv.png";
import pickupImg from "../assets/types/pickup.png";
import minibusImg from "../assets/types/minibus.png";
import compactImg from "../assets/types/compact.png";
import truckImg from "../assets/types/truck.png";
import sedanImg from "../assets/types/sedan.png";

const TYPES = [
  { key: "SUV", label: "SUV", src: suvImg },
  { key: "Pickup", label: "Pickup", src: pickupImg },
  { key: "Minibus", label: "Minibus", src: minibusImg },
  { key: "Compact", label: "Compact", src: compactImg },
  { key: "Truck", label: "Truck", src: truckImg },
  { key: "Sedan", label: "Sedan", src: sedanImg },
];

export default function CarTypeFilter({ value, onChange }) {
  return (
    <div className="w-full">
      {/* Heading */}
      <div className="text-center font-bold text-4xl text-black mt-4 mb-8">
        Car Categories
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-center gap-6 py-3">
        {TYPES.map((t) => {
          const active = value === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onChange(active ? "" : t.key)}
              aria-pressed={active}
              className="group flex flex-col items-center focus:outline-none"
              title={t.label}
            >
              <div
                className={`flex items-center justify-center w-24 h-16 md:w-28 md:h-18 rounded-xl transition-all 
                ${
                  active
                    ? "border-2 border-red-500 bg-red-50 scale-105"
                    : "border border-gray-300 hover:border-red-400"
                }`}
              >
                <img
                  src={t.src}
                  alt={t.label}
                  className="object-contain max-h-12 md:max-h-14"
                />
              </div>
              <span
                className={`mt-2 text-sm md:text-base font-medium 
                  ${active ? "text-red-600" : "text-black"}`}
              >
                {t.label}
              </span>
            </button>
          );
        })}

        {/* Clear filter */}
        <button
          type="button"
          onClick={() => onChange("")}
          className="ml-3 text-xs underline text-gray-600 hover:text-red-600"
        >
          Show All
        </button>
      </div>
    </div>
  );
}
