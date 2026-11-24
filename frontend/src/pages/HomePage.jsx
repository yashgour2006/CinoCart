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
  CheckCircle2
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-10 sm:space-y-14">
      {/* Hero Banner Carousel */}
      <HeroBanner />

      {/* Category Pills Navigation */}
      <CategoryPills />

      {/* Trending Deals */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-violet-100 dark:bg-violet-950/60 text-violet-600 rounded-xl">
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
            className="text-xs sm:text-sm font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1"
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
            <p className="text-sm text-gray-500">Products are loading from database...</p>
          </div>
        )}
      </section>

      {/* Promotional Mid-Page Banner */}
      <section className="bg-gradient-to-r from-orange-500 via-violet-500 to-purple-600 rounded-3xl p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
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
          className="px-6 py-3 bg-white text-gray-900 hover:bg-violet-50 rounded-2xl text-xs sm:text-sm font-bold shadow-lg transition-transform hover:scale-105 flex-shrink-0"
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
            className="text-xs sm:text-sm font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1"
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
            <p className="text-sm text-gray-500">Products are loading from database...</p>
          </div>
        )}
      </section>

      {/* New Arrivals Section */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-100 dark:bg-purple-950/60 text-purple-600 rounded-xl">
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
            className="text-xs sm:text-sm font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1"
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

      {/* Customer Reviews & Trust Showcase */}
      <section className="bg-white dark:bg-gray-800/80 rounded-3xl p-6 sm:p-10 border border-gray-100 dark:border-gray-700/60 shadow-card">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-8">
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
            Loved by Over 50,000+ Happy Shoppers Across India
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Real feedback from verified buyers who enjoy wholesale prices with free cash on delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 space-y-3">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed italic">
              "Ordered the Banarasi silk saree for my mother's birthday. The fabric and golden zari work were even better than local retail stores that charge double! Arrived in 4 days with Cash on Delivery."
            </p>
            <div className="flex items-center gap-2 pt-2 border-t border-gray-200/60 dark:border-gray-800">
              <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center text-xs">
                P
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white">Pooja Verma</p>
                <p className="text-[10px] text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Verified Buyer • Jaipur
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 space-y-3">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed italic">
              "The Ultra calling smartwatch is top notch! Battery lasts 4 full days, calls are crisp, and the screen is super bright. Excellent value for ₹1,199. Will buy another for my brother."
            </p>
            <div className="flex items-center gap-2 pt-2 border-t border-gray-200/60 dark:border-gray-800">
              <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-xs">
                A
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white">Amit Patel</p>
                <p className="text-[10px] text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Verified Buyer • Ahmedabad
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 space-y-3">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed italic">
              "Rayon Anarkali kurti fitting is fabulous. True to size, soft material, and the dupatta is full length. I usually don't buy clothes online, but DesiDeals earned my trust!"
            </p>
            <div className="flex items-center gap-2 pt-2 border-t border-gray-200/60 dark:border-gray-800">
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-xs">
                S
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white">Sunita Reddy</p>
                <p className="text-[10px] text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Verified Buyer • Hyderabad
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
