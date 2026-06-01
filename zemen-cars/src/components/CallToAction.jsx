import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function CallToAction() {
  return (
    <section className="relative bg-red-600 text-white py-16 text-center">
      <motion.h2
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-4xl font-bold mb-6"
      >
        Ready to Drive Your Dream Car?
      </motion.h2>
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-lg mb-8 max-w-2xl mx-auto"
      >
        Browse our cars today or get in touch with our sales team to find the
        best option for you.
      </motion.p>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <Link
          to="/cars"
          className="px-6 py-3 bg-white text-red-600 font-bold rounded-lg hover:bg-gray-100 transition"
        >
          Explore Cars
        </Link>
      </motion.div>
    </section>
  );
}
