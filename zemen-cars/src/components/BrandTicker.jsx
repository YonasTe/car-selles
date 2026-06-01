import React from "react";

import brand2 from "../assets/images/brand2.jpg";
import brand3 from "../assets/images/brand3.jpg";
import brand4 from "../assets/images/brand4.jpg";
import brand5 from "../assets/images/brand5.jpg";
import brand6 from "../assets/images/brand6.png";

// IMPORTANT: Please verify these links exactly match the respective logo images.
// Since I can't view the images directly, I've added placeholder links to popular car brands.
// Update the 'link' property to perfectly match the logo in brand2-brand6.
const brandsData = [
  { src: brand2, link: "https://www.porsche.com", name: "Porsche" },
  { src: brand3, link: "https://www.mercedes-benz.com", name: "Mercedes" },
  { src: brand4, link: "https://www.audi.com", name: "Audi" },
  { src: brand5, link: "https://www.bmw.com", name: "BMW" },
  { src: brand6, link: "https://www.toyota.com", name: "Toyota" },
];

const BrandTicker = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 mt-2">
      <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-[2rem] py-5 px-8 shadow-sm flex flex-wrap items-center justify-center gap-8 sm:gap-12 md:gap-20 transition-all hover:shadow-md">
        {brandsData.map((brand, index) => (
          <a
            key={index}
            href={brand.link}
            target="_blank"
            rel="noopener noreferrer"
            title={brand.name}
            className="group flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 hover:scale-110"
          >
            <img
              src={brand.src}
              alt={brand.name}
              className="h-8 sm:h-10 md:h-12 w-auto object-contain filter grayscale opacity-60 transition-all duration-300 group-hover:grayscale-0 group-hover:opacity-100 drop-shadow-sm"
            />
          </a>
        ))}
      </div>
    </div>
  );
};

export default BrandTicker;
