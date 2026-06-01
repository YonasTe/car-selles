import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const exploreLinks = [
  { title: "Browse All Cars", desc: "Explore our wide collection.", path: "/cars" },
  { title: "Blog", desc: "Read our latest news and guides.", path: "/blog" },
  { title: "About Us", desc: "Learn more about Zemen Cars.", path: "/about" },
  { title: "Post Your Car", desc: "List your vehicle for sale.", path: "/post-car" },
];

export default function ExploreSection() {
  return (
    <section className="bg-gray-100 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-black text-center mb-10">Explore More</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {exploreLinks.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2 }}
              className="bg-white border border-gray-300 rounded-xl shadow-md p-6 text-center hover:shadow-lg hover:border-red-500 transition"
            >
              <h3 className="text-xl font-semibold text-red-600">{item.title}</h3>
              <p className="text-gray-600 mt-2">{item.desc}</p>
              <Link
                to={item.path}
                className="mt-4 inline-block px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Go →
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
