import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, ArrowRight, Tag, FileText } from "lucide-react";

const API = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const tagColors = {
  Tips: "bg-blue-50 text-blue-700",
  Market: "bg-purple-50 text-purple-700",
  Selling: "bg-orange-50 text-orange-700",
  Electric: "bg-green-50 text-green-700",
  Maintenance: "bg-yellow-50 text-yellow-700",
  Finance: "bg-red-50 text-red-700",
  General: "bg-gray-50 text-gray-700"
};

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedPosts, setExpandedPosts] = useState({});

  const toggleReadMore = (id) => {
    setExpandedPosts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${API}/api/blogs`);
        if (!res.ok) throw new Error("Failed to fetch blogs");
        const data = await res.json();
        setPosts(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load blog posts.");
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const estimateReadTime = (content) => {
    const words = content.split(" ").length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  return (
    <div className="bg-gray-50/50 min-h-screen pt-28 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14">
          <span className="bg-red-50 text-red-600 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-red-100">
            ZemenCars Blog
          </span>
          <h1 className="font-black text-4xl sm:text-5xl text-gray-900 tracking-tight mt-4">
            News & Guides
          </h1>
          <p className="text-gray-500 text-sm max-w-lg mx-auto mt-3">
            Expert advice, market insights, and guides to help you buy, sell, and maintain your vehicle in Ethiopia.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-red-600"></div>
          </div>
        ) : error ? (
          <div className="text-center text-red-600 font-bold p-8 bg-red-50 rounded-3xl">{error}</div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 flex flex-col items-center">
            <FileText className="w-16 h-16 text-gray-200 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Articles Yet</h2>
            <p className="text-gray-500">Check back soon for the latest automotive news.</p>
          </div>
        ) : (
          <>
            {/* Featured Post (First item in the array) */}
            {posts.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition duration-300 mb-10 flex flex-col lg:flex-row"
              >
                <div className="lg:w-1/2 h-64 lg:h-auto overflow-hidden bg-gray-100">
                  <img
                    src={posts[0].image_url ? `${API}${posts[0].image_url}` : "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800"}
                    alt={posts[0].title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800"; }}
                  />
                </div>
                <div className="lg:w-1/2 p-8 sm:p-10 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                      Featured
                    </span>
                  </div>
                  <h2 className="font-black text-2xl sm:text-3xl text-gray-900 leading-tight mb-4 group-hover:text-red-600 transition">
                    {posts[0].title}
                  </h2>
                  <p className={`text-gray-500 text-sm leading-relaxed mb-6 transition-all ${expandedPosts[posts[0].id] ? '' : 'line-clamp-3'}`}>
                    {posts[0].content}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-xs text-gray-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {new Date(posts[0].created_at).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {estimateReadTime(posts[0].content)}
                      </span>
                    </div>
                    <button 
                      onClick={() => toggleReadMore(posts[0].id)}
                      className="flex items-center gap-1.5 text-red-600 font-bold text-sm hover:gap-2.5 transition-all duration-200"
                    >
                      {expandedPosts[posts[0].id] ? "Show Less" : "Read More"} <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Grid Posts */}
            {posts.length > 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {posts.slice(1).map((post, i) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.4 }}
                    className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition duration-300 flex flex-col"
                  >
                    <div className="h-48 overflow-hidden bg-gray-100">
                      <img
                        src={post.image_url ? `${API}${post.image_url}` : "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800"}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800"; }}
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-black text-gray-900 text-base leading-snug mb-2 group-hover:text-red-600 transition flex-1 mt-2">
                        {post.title}
                      </h3>
                      <p className={`text-gray-500 text-xs leading-relaxed mb-4 transition-all ${expandedPosts[post.id] ? '' : 'line-clamp-3'}`}>
                        {post.content}
                      </p>
                      <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-auto">
                        <div className="flex items-center gap-3 text-[10px] text-gray-400 font-semibold">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {new Date(post.created_at).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {estimateReadTime(post.content)}
                          </span>
                        </div>
                        <button 
                          onClick={() => toggleReadMore(post.id)}
                          className="text-red-600 font-black text-xs hover:underline flex items-center gap-1 group-hover:gap-2 transition-all"
                        >
                          {expandedPosts[post.id] ? "Less" : "Read"} <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
