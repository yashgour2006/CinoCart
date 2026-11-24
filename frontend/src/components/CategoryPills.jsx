import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const CategoryPills = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data?.success && res.data.data?.length > 0) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err.message);
      }
    };
    fetchCategories();
  }, []);

  if (categories.length === 0) {
    return null; // Do not show section if no categories have listed products
  }

  return (
    <div className="my-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-bold font-heading text-gray-900 dark:text-white">
          Shop by Categories
        </h2>
        <Link to="/products" className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline">
          View All &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
        {categories.map((cat, idx) => (
          <Link
            key={cat._id || idx}
            to={`/products?category=${encodeURIComponent(cat.name)}`}
            className="group flex flex-col items-center p-2 sm:p-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:border-violet-400 transition-all text-center"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-violet-50 dark:bg-gray-700 p-0.5 group-hover:scale-110 transition-transform">
              <img
                src={cat.image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=300&q=80'}
                alt={cat.name}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <span className="text-[11px] sm:text-xs font-semibold text-gray-800 dark:text-gray-200 mt-2 line-clamp-1 group-hover:text-violet-600 transition-colors">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoryPills;
