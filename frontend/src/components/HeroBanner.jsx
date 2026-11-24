import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Tag, ShieldCheck, Flame } from 'lucide-react';

const slides = [
  {
    tag: 'FESTIVAL MEGA SALE',
    title: 'Trending Ethnic Sarees & Kurtis',
    subtitle: 'Direct from Surat wholesale looms. Pure Banarasi silk & rayon sets at unmatched factory prices.',
    discount: 'UP TO 70% OFF',
    buttonText: 'Shop Ethnic Wear',
    link: '/products?category=Ethnic%20Wear',
    bgGradient: 'from-violet-600 via-purple-500 to-indigo-600',
    badge: 'Cash on Delivery Available',
    img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'
  },
  {
    tag: 'NEW TECH DROPS',
    title: 'Smartwatches & TWS Earbuds',
    subtitle: 'Ultra Bluetooth calling smartwatches & bass-boosted wireless pods starting from just ₹499.',
    discount: 'STARTING AT ₹499',
    buttonText: 'Explore Gadgets',
    link: '/products?category=Electronics%20%26%20Gadgets',
    bgGradient: 'from-indigo-700 via-violet-600 to-purple-500',
    badge: 'Free Delivery Across India',
    img: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80'
  },
  {
    tag: 'HOT PICKS OF THE WEEK',
    title: 'Everyday Footwear & Jewelry',
    subtitle: 'Lightweight running shoes and 24K gold plated Kundan choker sets at unbeatable direct prices.',
    discount: 'MINIMUM 50% SAVINGS',
    buttonText: 'View All Deals',
    link: '/products?trending=true',
    bgGradient: 'from-orange-600 via-purple-600 to-indigo-800',
    badge: '7-Day Easy Replacement',
    img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
  }
];

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[currentSlide];

  return (
    <div className="relative overflow-hidden rounded-3xl my-4 sm:my-6 shadow-xl border border-white/20">
      <div className={`w-full bg-gradient-to-r ${slide.bgGradient} transition-colors duration-700 text-white`}>
        <div className="max-w-7xl mx-auto px-6 py-10 sm:py-16 lg:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
          
          {/* Content */}
          <div className="flex-1 space-y-4 text-center md:text-left z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold tracking-wider uppercase">
              <Flame className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
              <span>{slide.tag}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-heading leading-tight tracking-tight">
              {slide.title}
            </h1>

            <p className="text-sm sm:text-base text-white/90 max-w-xl font-medium">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
              <span className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-gray-900 text-xs sm:text-sm font-extrabold shadow-md">
                {slide.discount}
              </span>
              <span className="text-xs text-white/80 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-300" /> {slide.badge}
              </span>
            </div>

            <div className="pt-2">
              <Link
                to={slide.link}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-gray-900 hover:bg-violet-50 text-sm font-bold shadow-lg shadow-black/10 hover:scale-105 transition-all"
              >
                <span>{slide.buttonText}</span>
                <ArrowRight className="w-4 h-4 text-violet-600" />
              </Link>
            </div>
          </div>

          {/* Image Showcase */}
          <div className="relative flex-shrink-0 w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/30 transform md:rotate-2 hover:rotate-0 transition-transform duration-500">
            <img
              src={slide.img}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
              <div className="text-white text-xs font-semibold">
                Verified Manufacturer Quality • 100% Inspected
              </div>
            </div>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentSlide === idx ? 'w-8 bg-white' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
