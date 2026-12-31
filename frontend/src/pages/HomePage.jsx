import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Sparkles,
  Award,
  Clock,
  ShieldCheck,
  Star,
  ArrowRight,
  Flame,
  CheckCircle2,
  Rocket,
  Truck,
  Headphones
} from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import CategoryPills from '../components/CategoryPills';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import api from '../services/api';

const HomePage = () => {
  const [curated, setCurated] = useState({
    trending: [],
    bestSellers: [],
    newArrivals: [],
    featured: []
  });
  const [loading, setLoading] = useState(true);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cinocart_recently_viewed') || '[]');
      if (Array.isArray(saved)) setRecentlyViewed(saved);
    } catch (e) { /* ignore */ }
  }, []);

  useEffect(() => {
    const fetchCurated = async () => {
      try {
        const res = await api.get('/products/curated/sections');
        if (res.data?.success) {
          setCurated(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching curated products:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCurated();
  }, []);

  const heroProducts = Array.from(
    new Map(
      [...curated.featured, ...curated.trending, ...curated.bestSellers, ...curated.newArrivals]
        .filter((p) => p && p._id)
        .map((p) => [p._id, p])
    ).values()
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-8 sm:space-y-12 overflow-x-hidden">
      {/* Hero Banner Carousel (Actual Store Products) */}
      <HeroBanner products={heroProducts} />

      {/* Explore Gadgets CTA Button */}
      <div className="flex justify-center">
        <Link
          to="/products?category=Electronics%20%26%20Gadgets"
          className="w-full sm:w-auto min-w-[280px] flex items-center justify-between gap-4 px-6 py-3.5 bg-white dark:bg-gray-900 border-2 border-gray-950 dark:border-yellow-400 rounded-2xl shadow-md shadow-black/10 hover:shadow-lg hover:bg-yellow-50/70 dark:hover:bg-gray-800 transition-all group"
        >
          <div className="flex items-center gap-3">
            <Rocket className="w-5 h-5 text-yellow-500 group-hover:translate-x-0.5 transition-transform" />
            <span className="text-sm sm:text-base font-extrabold text-gray-950 dark:text-white">
              Explore Gadgets
            </span>
          </div>
          <span className="w-8 h-8 rounded-full bg-gray-950 text-yellow-400 flex items-center justify-center group-hover:translate-x-1 transition-transform">
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>

      {/* Trust & Benefits Glassmorphism Bar */}
      <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-gray-900/15 dark:border-yellow-400/30 rounded-2xl p-4 shadow-sm">
        <div className="grid grid-cols-3 divide-x divide-gray-200 dark:divide-gray-700 text-center">
          <div className="px-2 flex flex-col sm:flex-row items-center justify-center gap-2">
            <ShieldCheck className="w-5 h-5 text-yellow-500 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-gray-950 dark:text-gray-200">100% Trusted</span>
          </div>
          <div className="px-2 flex flex-col sm:flex-row items-center justify-center gap-2">
            <Truck className="w-5 h-5 text-gray-950 dark:text-yellow-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-gray-950 dark:text-gray-200">Fast Delivery</span>
          </div>
          <div className="px-2 flex flex-col sm:flex-row items-center justify-center gap-2">
            <Headphones className="w-5 h-5 text-yellow-500 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-gray-950 dark:text-gray-200">24/7 Support</span>
          </div>
        </div>
      </div>

      {/* Category Pills Navigation */}
      <CategoryPills />

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
                  Recently Viewed
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Pick up right where you left off
                </p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {recentlyViewed.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Trending Deals */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 rounded-xl">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
                Trending Deals
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Most popular items sourced directly from verified manufacturers
              </p>
            </div>
          </div>
          <Link
            to="/products?trending=true"
            className="text-xs sm:text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : curated.trending?.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {curated.trending.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-500">Products are loading</p>
          </div>
        )}
      </section>

      {/* Promotional Mid-Page Banner */}
      <section className="bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-600 rounded-3xl p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider">
            Special Launch Offer
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold font-heading">
            Extra ₹100 Flat OFF on Your First Order!
          </h3>
          <p className="text-xs sm:text-sm text-white/90 max-w-lg">
            Use code <span className="font-mono font-bold bg-white/20 px-2 py-0.5 rounded">FIRST100</span> at checkout. Valid on all Cash on Delivery & Online prepaid orders.
          </p>
        </div>
        <Link
          to="/products"
          className="px-6 py-3 bg-white text-gray-900 hover:bg-cyan-50 rounded-2xl text-xs sm:text-sm font-bold shadow-lg transition-transform hover:scale-105 flex-shrink-0"
        >
          Explore Collection
        </Link>
      </section>

      {/* Best Sellers Section */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 dark:bg-amber-950/60 text-amber-600 rounded-xl">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
                Best-Selling Products
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Top rated customer favorites with verified 5-star ratings
              </p>
            </div>
          </div>
          <Link
            to="/products?bestSeller=true"
            className="text-xs sm:text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : curated.bestSellers?.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {curated.bestSellers.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-500">Products are loading</p>
          </div>
        )}
      </section>

      {/* New Arrivals Section */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-teal-100 dark:bg-teal-950/60 text-teal-600 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
                Newly Added Arrivals
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Fresh additions directly sourced this week
              </p>
            </div>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : curated.newArrivals?.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {curated.newArrivals.slice(0, 8).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
};

export default HomePage;
