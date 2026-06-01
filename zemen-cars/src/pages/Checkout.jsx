import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function Checkout() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [buyer, setBuyer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

 useEffect(() => {
  fetch(`http://localhost:5000/api/cars/${id}`)
    .then((res) => res.json())
    .then((data) => {
      console.log("Fetched car:", data);
      setCar(data);
    })
    .catch((err) => console.error("Error fetching car:", err));
}, [id]);


  const handleChange = (e) => {
    setBuyer({ ...buyer, [e.target.name]: e.target.value });
  };

  const handleCheckout = () => {
    alert(`Checkout successful for ${car.name}!`);
  };

  if (!car) {
    return <p className="text-center mt-20">Loading car details...</p>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>

      {/* Car Summary */}
      <div className="bg-white shadow p-6 rounded space-y-4">
        <h2 className="text-xl font-semibold mb-4">Selected Car</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Image */}
          <img
  src={`http://localhost:5000${car.image_url}`}
  alt={car.name}
  className="rounded-lg object-cover w-full h-64"
/>


          {/* Car Details */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="border-b">
                  <td className="py-2 pr-4 font-semibold">Name</td>
                  <td>{car.name}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 pr-4 font-semibold">Brand</td>
                  <td>{car.brand}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 pr-4 font-semibold">Model</td>
                  <td>{car.model}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 pr-4 font-semibold">Year</td>
                  <td>{car.year}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 pr-4 font-semibold">Type</td>
                  <td>{car.type}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 pr-4 font-semibold">Price</td>
                  <td>${car.price}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-semibold">Description</td>
                  <td>{car.description}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-between font-bold pt-2">
          <span>Total</span>
          <span>${car.price}</span>
        </div>
      </div>

      {/* Buyer Info */}
      <div className="bg-white shadow p-4 rounded space-y-4">
        <h2 className="text-xl font-semibold">Buyer Information</h2>
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={buyer.name}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={buyer.email}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />
        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          value={buyer.phone}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />
        <input
          type="text"
          name="address"
          placeholder="Address"
          value={buyer.address}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />
      </div>

      {/* Payment Section */}
      <div className="bg-white shadow p-4 rounded space-y-4">
        <h2 className="text-xl font-semibold">Payment</h2>
        <p>Payment method: Cash on Delivery (Demo)</p>
        <p className="font-bold">Amount to Pay: ${car.price}</p>
      </div>

      {/* Checkout Button */}
      <button
        onClick={handleCheckout}
        className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700 transition"
      >
        Confirm Purchase
      </button>
    </div>
  );
}
