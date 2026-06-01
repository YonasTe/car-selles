import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const services = [
  { title: "Car Financing", desc: "Flexible payment plans tailored to you.", path: "/financing" },
  { title: "Maintenance", desc: "Keep your car running like new.", path: "/maintenance" },
  { title: "Car Insurance", desc: "Protect your vehicle with affordable insurance.", path: "/insurance" },
  { title: "Trade-In", desc: "Upgrade your car by trading in your old one.", path: "/trade-in" },
];

export default function ServicesSection() {
  return (
    <section className="max-w-6xl mx-auto py-16 px-6">
      <h2 className="text-4xl font-bold text-black text-center mb-10">
        Our Services
      </h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {services.map((service, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
            className="bg-white border border-red-500 rounded-2xl shadow-md p-6 text-center hover:shadow-xl transition"
          >
            <h3 className="text-xl font-semibold text-red-600">{service.title}</h3>
            <p className="text-gray-600 mt-2">{service.desc}</p>
            <Link
              to={service.path}
              className="mt-4 inline-block px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Learn More
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
