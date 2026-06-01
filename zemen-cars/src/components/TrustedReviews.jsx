import React from 'react';
import rr from '../assets/images/rr.jpg';

const TrustedReviews = () => {
  return (
    <section className="flex flex-col md:flex-row items-center gap-8 px-6 py-12 bg-dark-blue text-black">
      {/* Text Content */}
      <div className="w-full md:w-1/2 text-center md:text-left">
        <h2 className="text-2xl md:text-3xl font-semibold text-red-500 mb-4">
          More than 3.5 million reviews you can trust
        </h2>
        <p className="text-white-600 text-base leading-relaxed">
          Working in partnership with Feefo, we collect thousands of reviews each month to help
          prospective buyers like you hear directly from satisfied customers on how their car
          buying experience really went.
        </p>
      </div>
      {/* Image */}
      <div className="w-full md:w-1/2">
        <img
          src={rr}
          alt="Red Car"
          className="w-full object-contain"
        />
      </div>

    </section>
  );
};

export default TrustedReviews;

