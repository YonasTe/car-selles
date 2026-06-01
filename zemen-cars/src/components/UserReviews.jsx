import { motion } from "framer-motion";

const reviews = [
  { name: "Abel M.", text: "Zemen Cars helped me find the perfect ride. Excellent service!" },
  { name: "Sara T.", text: "Affordable prices and trustworthy dealership. Highly recommend." },
  { name: "Kebede L.", text: "Smooth process and friendly staff. Love my new car!" },
];

export default function UserReviews() {
  return (
    <section className="max-w-6xl mx-auto py-16 px-6 text-center">
      <h2 className="text-4xl font-bold text-black mb-8">What Our Customers Say</h2>
      <div className="grid md:grid-cols-3 gap-6">
        {reviews.map((review, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
            className="bg-white border border-red-600 rounded-2xl shadow-md p-6"
          >
            <p className="text-gray-700 italic">“{review.text}”</p>
            <h4 className="mt-4 font-bold text-red-600">{review.name}</h4>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
