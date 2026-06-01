import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "./LanguageContext";
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, MessageSquare } from "lucide-react";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-gray-950 text-white py-16 mt-20 border-t border-gray-900">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 px-6 sm:px-8 lg:px-12">

        {/* Info Section */}
        <div className="space-y-4">
          <h3 className="text-3xl font-black text-red-600 tracking-tight">Zemen Cars</h3>
          <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
            Your trusted car dealership in Ethiopia. Quality cars, affordable
            prices, and unmatched service. Connect with private sellers, brokers, and dealers.
          </p>
          <div className="flex gap-4 pt-2">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-red-500 transition">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-red-500 transition">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="https://t.me" target="_blank" rel="noreferrer" className="text-gray-400 hover:text-red-500 transition">
              <MessageSquare className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Quick Links Section */}
        <div className="space-y-4">
          <h4 className="text-lg font-bold text-gray-100 tracking-tight border-l-4 border-red-600 pl-3">
            Quick Links
          </h4>
          <ul className="grid grid-cols-2 gap-2 text-sm text-gray-400 font-medium">
            <li>
              <Link to="/" className="hover:text-red-500 transition">
                {t.home || "Home"}
              </Link>
            </li>
            <li>
              <Link to="/cars" className="hover:text-red-500 transition">
                {t.cars || "Cars"}
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-red-500 transition">
                Blog
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-red-500 transition">
                About Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info Section */}
        <div className="space-y-4">
          <h4 className="text-lg font-bold text-gray-100 tracking-tight border-l-4 border-red-600 pl-3">
            Contact Information
          </h4>
          <ul className="space-y-3 text-sm text-gray-400 font-medium">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span>Ethiopia Bahirdar</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-red-600 flex-shrink-0" />
              <a href="tel:+251900123456" className="hover:text-red-500 transition">+251 900 123 456</a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-red-600 flex-shrink-0" />
              <a href="mailto:support@zemencars.com" className="hover:text-red-500 transition">support@zemencars.com</a>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span>Mon - Sat: 8:00 AM - 6:00 PM</span>
            </li>
            <li className="flex items-center gap-3 pt-2">
              <a href="https://wa.me/251900123456" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-green-500 transition">
                <MessageSquare className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span>WhatsApp</span>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-pink-500 transition ml-4">
                <Instagram className="w-5 h-5 text-pink-500 flex-shrink-0" />
                <span>Instagram</span>
              </a>
            </li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto border-t border-gray-900 mt-12 pt-8 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Zemen Cars. All rights reserved.
      </div>
    </footer>
  );
}