import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  Menu,
  X,
  Sun,
  Moon,
  ShieldCheck,
  Package,
  LogOut,
  ChevronDown,
  Sparkles,
  Atom
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, subtotal } = useCart();
  const { wishlistCount } = useWishlist();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch search suggestions with debounce
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const delayDebounce = setTimeout(async () => {
        try {
          const res = await api.get(`/products?keyword=${encodeURIComponent(searchQuery)}&limit=5`);
          if (res.data?.data?.products) {
            setSuggestions(res.data.data.products);
            setShowSuggestions(true);
          }
        } catch (e) {
          // ignore error
        }
      }, 300);
      return () => clearTimeout(delayDebounce);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm transition-colors duration-200">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-[100] bg-cyan-600 text-white px-4 py-2 rounded-lg font-semibold outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
      >
        Skip to main content
      </a>
      {/* Top Promotional Announcement Strip */}
      <div className="bg-gradient-to-r from-slate-900 via-cyan-800 to-teal-700 text-white text-xs py-1.5 px-4 font-medium text-center flex items-center justify-center gap-3">
        <span>🚚 FREE Delivery on every order</span>
        <span className="hidden sm:inline">•</span>
        <span className="hidden sm:inline">💸 Cash on Delivery Available Across India</span>
        <span className="hidden md:inline">•</span>
        <span className="hidden md:inline">⚡ Extra 10% Off on First Order</span>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-6">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <span className="text-2xl font-bold font-heading bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
                CinoCart
              </span>
              <span className="hidden sm:block text-[10px] tracking-widest uppercase font-semibold text-gray-400 dark:text-gray-500 -mt-1">
                Quantum Lab Store
              </span>
            </div>
          </Link>

          {/* Search Bar - Desktop */}
          <div ref={searchRef} className="hidden md:flex flex-1 max-w-xl relative">
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Sarees, Kurtis, Smartwatches, Earbuds..."
                className="w-full pl-11 pr-24 py-2.5 bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-full text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition-all"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-full text-xs font-semibold shadow-sm transition-colors"
              >
                Search
              </button>
            </form>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-in fade-in duration-150">
                <div className="p-2 text-xs font-medium text-gray-400 dark:text-gray-500 border-b border-gray-100 dark:border-gray-700">
                  Quick Product Matches
                </div>
                {suggestions.map((p) => (
                  <Link
                    key={p._id}
                    to={`/product/${p.slug}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center gap-3 p-2.5 hover:bg-cyan-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-10 h-10 object-cover rounded-lg border border-gray-100 dark:border-gray-700"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">{p.name}</p>
                      <p className="text-xs font-bold text-cyan-600 dark:text-cyan-400">{formatINR(p.sellingPrice)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              title={darkMode ? 'Switch to Bright Mode (Neutron Star)' : 'Switch to Dark Mode (Black Hole)'}
              className="p-2 text-gray-500 hover:text-cyan-600 dark:text-gray-400 dark:hover:text-cyan-300 rounded-full hover:bg-cyan-50 dark:hover:bg-gray-800 transition-all"
            >
              {darkMode ? (
                /* Neutron Star (Bright Mode) */
                <svg className="w-5 h-5 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="3.5" fill="currentColor" />
                  <path d="M12 2v5M12 17v5" strokeLinecap="round" />
                  <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(-30 12 12)" strokeDasharray="2 2" />
                  <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(30 12 12)" strokeDasharray="2 2" />
                </svg>
              ) : (
                /* Black Hole (Dark Mode) */
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  {/* Outer glowing accretion disk (back) */}
                  <ellipse cx="12" cy="12" rx="10" ry="3.2" transform="rotate(-20 12 12)" stroke="#f59e0b" strokeWidth="1.6" strokeOpacity="0.85" />
                  {/* Photon ring */}
                  <circle cx="12" cy="12" r="5" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.4" />
                  {/* Event horizon core */}
                  <circle cx="12" cy="12" r="4" fill="#020617" />
                  {/* Front accretion arc */}
                  <path d="M3.2 14.8c2.8 1.6 14.8-1.6 17.6-5.6" stroke="#f97316" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              )}
            </button>

            {/* Wishlist (Customers only) */}
            {!isAdmin && (
              <Link
                to="/products?wishlist=true"
                className="p-2 text-gray-600 hover:text-cyan-600 dark:text-gray-300 dark:hover:text-cyan-400 rounded-full hover:bg-cyan-50 dark:hover:bg-gray-800 transition-colors relative"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>
            )}

            {/* Shopping Cart (Customers only) */}
            {!isAdmin && (
              <Link
                to="/cart"
                className="flex items-center gap-2 px-3 py-2 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 rounded-full hover:bg-cyan-100 dark:hover:bg-cyan-950/70 transition-colors relative group"
              >
                <div className="relative">
                  <Atom className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-cyan-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="hidden lg:inline text-xs font-bold text-gray-800 dark:text-gray-200">
                  {subtotal > 0 ? formatINR(subtotal) : 'Cart'}
                </span>
              </Link>
            )}

            {/* User Account / Admin Menu */}
            <div ref={userMenuRef} className="relative">
              {user ? (
                <div>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 border border-gray-200 dark:border-gray-700 rounded-full hover:border-cyan-400 dark:hover:border-cyan-500 transition-all text-xs font-medium text-gray-700 dark:text-gray-300"
                  >
                    <div className="w-6 h-6 rounded-full bg-cyan-100 dark:bg-cyan-900/60 text-cyan-600 dark:text-cyan-300 flex items-center justify-center font-bold">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:inline max-w-[90px] truncate">{user.name}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-50 animate-in fade-in duration-100">
                      <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                        {!isAdmin && (
                          <div className="mt-2 flex items-center justify-between p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/60">
                            <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1">
                              🪙 CC Coins
                            </span>
                            <span className="text-xs font-black text-amber-600 dark:text-amber-400">
                              {user.ccCoins || 0} (₹{user.ccCoins || 0})
                            </span>
                          </div>
                        )}
                        {isAdmin && (
                          <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">
                            <ShieldCheck className="w-3 h-3" /> Store Administrator
                          </span>
                        )}
                      </div>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/30 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4" /> Admin Dashboard
                        </Link>
                      )}

                      {!isAdmin && (
                        <>
                          <Link
                            to="/my-orders"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                          >
                            <Package className="w-4 h-4 text-gray-400" /> My Orders & Tracking
                          </Link>

                          <Link
                            to="/profile"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                          >
                            <User className="w-4 h-4 text-gray-400" /> Profile & Addresses
                          </Link>
                        </>
                      )}

                      <div className="border-t border-gray-100 dark:border-gray-700 my-1" />

                      <button
                        onClick={() => {
                          logout();
                          setUserDropdownOpen(false);
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-950/30 transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="hidden sm:inline-flex px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-full text-xs font-semibold shadow-sm transition-all"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search input */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sarees, gadgets, shoes..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </form>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-3 space-y-2 animate-in slide-in-from-top duration-200">
          <Link
            to="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-cyan-600"
          >
            All Products & Categories
          </Link>
          <Link
            to="/products?trending=true"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-cyan-600"
          >
            🔥 Trending Deals
          </Link>
          <Link
            to="/products?bestSeller=true"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-cyan-600"
          >
            ⭐ Best Sellers
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-bold text-teal-600 hover:text-teal-700"
            >
              🛡️ Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
