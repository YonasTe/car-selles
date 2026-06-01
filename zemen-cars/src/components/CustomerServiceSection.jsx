import React from 'react'
import customerservice from '../assets/images/customerservice.jpg';

const CustomerServiceSection = () => {
  return (
    <div className="flex flex-col lg:flex-row items-center justify-center px-6 lg:px-20 py-10 bg-dark-blue">
      {/* Left Image */}
      <div className="w-full lg:w-1/2 mb-8 lg:mb-0">
        <img
          src={customerservice}
          alt="Toyota Quality Service"
          className="w-full h-auto rounded-lg object-cover"
        />
      </div>

      {/* Right Text Content */}
      <div className="w-full lg:w-1/2 lg:pl-12">
        <h2 className="text-5xl font-bold text-red-700 -600 mb-6 leading-tight">
          The Best in Customer Service
        </h2>
        <p className="text-gray-600 text-lg mb-8 leading-relaxed">
        Experience the ultimate in automotive care at Zemen Cars, where we prioritize your vehicle's safety, performance, and longevity. 
Our team of skilled technicians provides precise diagnostics and expert maintenance for every model. 
We use only genuine parts and follow strict quality standards to ensure your car runs smoothly and efficiently. 
With reliable service, attention to detail, and affordable maintenance options, we keep your vehicle in top condition while giving you peace of mind.
        </p>

      </div>
    </div>
  );
};

export default CustomerServiceSection
