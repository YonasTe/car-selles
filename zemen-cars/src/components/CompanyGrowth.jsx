import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const stats = [
  { label: "Cars Sold", value: 1500 },
  { label: "Happy Customers", value: 1200 },
  { label: "Years in Business", value: 10 },
  { label: "Brands Available", value: 25 },
];

export default function CompanyGrowth() {
  const [counts, setCounts] = useState(stats.map(() => 0));

  useEffect(() => {
    const interval = setInterval(() => {
      setCounts((prev) =>
        prev.map((c, i) => (c < stats[i].value ? c + Math.ceil(stats[i].value / 50) : c))
      );
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="bg-red-600 py-16 text-white">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
          >
            <h3 className="text-4xl font-extrabold">{counts[i]}+</h3>
            <p className="mt-2 text-lg">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
