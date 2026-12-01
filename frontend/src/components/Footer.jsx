import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  RotateCcw,
  ShieldCheck,
  CreditCard,
  ShoppingBag,
  Mail,
  Phone,
  MapPin,
  CheckCircle2
} from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 transition-colors duration-200">
      {/* Trust Badges Strip */}
      <div className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center flex-shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Free Delivery</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Free delivery on every order</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Cash on Delivery</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Pay at your doorstep</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center flex-shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">7-Day Easy Returns</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Hassle-free replacement</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Lowest Price Guarantee</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Direct from verified suppliers</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Brand Intro */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-md">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-2xl font-bold font-heading bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                CinoCart
              </span>
            </Link>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed max-w-sm">
              India's trusted online shopping destination bringing you trending sarees, kurtis, smartwatches, earbuds, footwear, and home essentials directly from top manufacturers with Cash on Delivery.
            </p>
            <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-violet-500" /> Manufacturer & Logistics Hub: Indore, Madhya Pradesh, India
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-violet-500" /> cinocart@gmail.com
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Shop Categories</h4>
            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <li><Link to="/products?category=Ethnic%20Wear" className="hover:text-violet-600">Sarees & Kurtis</Link></li>
              <li><Link to="/products?category=Electronics%20%26%20Gadgets" className="hover:text-violet-600">Smartwatches & TWS</Link></li>
              <li><Link to="/products?category=Men%27s%20Fashion" className="hover:text-violet-600">Men's Casual Shoes</Link></li>
              <li><Link to="/products?category=Jewellery%20%26%20Accessories" className="hover:text-violet-600">Kundan Jewellery</Link></li>
              <li><Link to="/products?category=Home%20%26%20Kitchen" className="hover:text-violet-600">Kitchen & Home Decor</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Customer Care & Policies</h4>
            <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
              <li><Link to="/my-orders" className="hover:text-violet-600">Track Your Order</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-violet-600">Shipping & Delivery Policy</Link></li>
              <li><Link to="/return-policy" className="hover:text-violet-600">Cancellation & Returns</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-violet-600">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-violet-600">Terms & Conditions</Link></li>
              <li><Link to="/contact" className="hover:text-violet-600 font-medium text-violet-600">Contact Us</Link></li>
              <li><Link to="/admin" className="text-purple-600 hover:text-purple-700 font-semibold">Admin Login</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Get Special Offers</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
              Subscribe to get secret discount codes and notifications of new trending product arrivals.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-1.5 p-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-lg text-xs font-medium">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> Subscribed successfully!
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
                >
                  Join VIP Club
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-100 dark:border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} CinoCart India. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <span>₹0 Zero Infrastructure Monthly Cost Architecture</span>
            <span>•</span>
            <span>100% Free Tier Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
