import { motion } from "framer-motion";

export default function AboutCompany() {
  return (
    <section className="max-w-6xl mx-auto py-16 px-6 text-center">
      <motion.h2
        initial={{ opacity: 0, y: -40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-bold text-black mb-6"
      >
        About Zemen Cars
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed"
      >
        Zemen Cars is a trusted car dealership in Ethiopia, dedicated to helping
        you find the perfect vehicle for your lifestyle and budget. From
        affordable used cars to the latest luxury models, we combine competitive
        prices with excellent customer service.
      </motion.p>
    </section>
  );
}
