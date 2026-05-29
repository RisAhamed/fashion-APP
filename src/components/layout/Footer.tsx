import React from 'react';
import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
} from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gradient-to-b from-maroon-900 to-maroon-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 py-16">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-gold-400 to-gold-600 rounded-full flex items-center justify-center">
                <span className="text-maroon-900 font-playfair font-bold text-2xl">R</span>
              </div>
              <div>
                <h3 className="font-playfair text-2xl font-bold">Royal Saree</h3>
                <p className="text-gold-400 text-sm">Boutique</p>
              </div>
            </div>
            <p className="text-gray-300 mb-6 font-montserrat leading-relaxed">
              Discover the finest handwoven sarees crafted by master artisans.
              Each piece tells a story of tradition, elegance, and timeless beauty.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold-500 transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold-500 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold-500 transition-colors"
              >
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-playfair text-xl font-semibold mb-6 text-gold-400">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {['About Us', 'Our Story', 'Artisan Partners', 'Sustainability', 'Careers', 'Blog'].map(
                (item) => (
                  <li key={item}>
                    <Link
                      to="#"
                      className="text-gray-300 hover:text-gold-400 transition-colors flex items-center gap-2 group"
                    >
                      <ChevronRight className="w-4 h-4 text-gold-500 group-hover:translate-x-1 transition-transform" />
                      {item}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-playfair text-xl font-semibold mb-6 text-gold-400">
              Customer Support
            </h4>
            <ul className="space-y-3">
              {[
                'Track Order',
                'Returns & Exchanges',
                'Shipping Info',
                'Care Guide',
                'Size Guide',
                'FAQs',
              ].map((item) => (
                <li key={item}>
                  <Link
                    to="#"
                    className="text-gray-300 hover:text-gold-400 transition-colors flex items-center gap-2 group"
                  >
                    <ChevronRight className="w-4 h-4 text-gold-500 group-hover:translate-x-1 transition-transform" />
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-playfair text-xl font-semibold mb-6 text-gold-400">
              Contact Us
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-500 mt-1 flex-shrink-0" />
                <span className="text-gray-300">
                  123 Royal Street, Textile Hub,
                  <br />
                  Mumbai, Maharashtra 400001
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gold-500 flex-shrink-0" />
                <span className="text-gray-300">+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gold-500 flex-shrink-0" />
                <span className="text-gray-300">support@royalsaree.com</span>
              </li>
            </ul>

            <div className="mt-8">
              <h5 className="font-semibold mb-3 text-gold-400">Newsletter</h5>
              <p className="text-gray-300 text-sm mb-3">
                Subscribe for exclusive offers and new arrivals
              </p>
              <form className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-gold-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-gold-500 text-maroon-900 rounded-lg font-semibold hover:bg-gold-400 transition-colors"
                >
                  <Mail className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-400 text-sm">
              © 2024 Royal Saree Boutique. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <Link
                to="#"
                className="text-gray-400 hover:text-gold-400 transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="#"
                className="text-gray-400 hover:text-gold-400 transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                to="#"
                className="text-gray-400 hover:text-gold-400 transition-colors"
              >
                Cookie Policy
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/100px-Visa_Inc._logo.svg.png"
                alt="Visa"
                className="h-6 opacity-70"
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/100px-Mastercard-logo.svg.png"
                alt="Mastercard"
                className="h-6 opacity-70"
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo.svg/100px-UPI-Logo.svg.png"
                alt="UPI"
                className="h-6 opacity-70"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
