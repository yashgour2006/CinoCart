import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Truck, Zap } from 'lucide-react';
import { formatINR } from '../utils/formatters';

const HeroBanner = ({ products = [] }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slideProducts = products.filter((p) => p?.images?.length > 0).slice(0, 5);

  useEffect(() => {
    if (slideProducts.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideProducts.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slideProducts.length]);

  const activeProduct = slideProducts[currentSlide % Math.max(1, slideProducts.length)];

  return (
    <div className="relative overflow-hidden rounded-3xl my-4 sm:my-6 shadow-2xl shadow-blue-950/30 border border-cyan-400/20 bg-gradient-to-br from-slate-950 via-blue-950 to-cyan-900 text-white">
      {/* Subtle Cyan Ambient Glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12 lg:py-14 flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left Content */}
        <div className="flex-1 space-y-4 text-center md:text-left z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 backdrop-blur-md text-[11px] font-bold tracking-wider uppercase text-cyan-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{activeProduct?.category || 'FEATURED STORE PICK'}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-heading leading-tight tracking-tight">
            {activeProduct ? activeProduct.name : 'Discover Trending Deals'}
          </h1>

          <p className="text-xs sm:text-sm text-blue-100/85 max-w-xl font-medium line-clamp-2">
            {activeProduct?.description || 'Handpicked quality products at unbeatable direct prices with free delivery across India.'}
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
            {activeProduct ? (
              <span className="px-4 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg shadow-amber-400/25">
                Only {formatINR(activeProduct.sellingPrice)}
              </span>
            ) : (
              <span className="px-4 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow-lg">
                Starting at ₹99
              </span>
            )}
            <span className="text-xs text-cyan-100/90 font-semibold flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-cyan-300" /> Free Delivery Across India
            </span>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <Link
              to={activeProduct ? `/product/${activeProduct.slug || activeProduct._id}` : '/products'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-slate-950 hover:bg-cyan-50 text-xs sm:text-sm font-bold shadow-lg shadow-black/20 hover:scale-[1.02] transition-all"
            >
              <Zap className="w-4 h-4 text-blue-600 fill-blue-600" />
              <span>{activeProduct ? 'Shop Now' : 'Browse Products'}</span>
              <ArrowRight className="w-4 h-4 text-cyan-600" />
            </Link>
            <span className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> {activeProduct?.returnPolicy || '7 Days Return'}
            </span>
          </div>
        </div>

        {/* Right: Actual Product Image */}
        <div className="w-full max-w-[260px] sm:max-w-[300px] md:max-w-[320px] shrink-0 z-10">
          {activeProduct ? (
            <Link
              to={`/product/${activeProduct.slug || activeProduct._id}`}
              className="block relative aspect-square rounded-3xl overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 p-3 shadow-2xl shadow-cyan-500/10 group"
            >
              <img
                key={activeProduct._id}
                src={activeProduct.images[0]}
                alt={activeProduct.name}
                crossOrigin="anonymous"
                className="w-full h-full object-contain rounded-2xl bg-white/95 p-2 group-hover:scale-105 transition-transform duration-500"
              />
              {activeProduct.discountPercentage > 0 && (
                <span className="absolute top-5 left-5 px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 text-[10px] font-black shadow-md">
                  {activeProduct.discountPercentage}% OFF
                </span>
              )}
            </Link>
          ) : (
            <div className="aspect-square rounded-3xl bg-white/10 border border-white/15 animate-pulse" />
          )}
        </div>
      </div>

      {/* Carousel Indicators */}
      {slideProducts.length > 1 && (
        <div className="pb-4 flex items-center justify-center gap-2">
          {slideProducts.map((p, idx) => (
            <button
              key={p._id}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentSlide ? 'w-7 bg-cyan-400' : 'w-2 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroBanner;
