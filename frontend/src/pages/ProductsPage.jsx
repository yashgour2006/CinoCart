import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, ArrowUpDown, X, Search, RotateCcw } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/SkeletonLoader';
import { useWishlist } from '../context/WishlistContext';
import api from '../services/api';

const ProductsPage = () => {
  const [categoriesList, setCategoriesList] = useState(['All Categories']);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data?.success && res.data.data?.length > 0) {
          const baseCats = res.data.data.map(c => c.name).filter(n => n !== 'Books & Stationery');
          const bookCats = [
            'Books - Fiction',
            'Books - Science',
            'Books - Philosophy',
            'Books - Self-Help & Business',
            'Books - Academic & Exam Prep',
            'Books - Biography & History',
            'Stationery'
          ];
          setCategoriesList(['All Categories', ...new Set([...baseCats, ...bookCats])]);
        }
      } catch (err) {
        console.error('Error fetching categories in products page:', err);
      }
    };
    fetchCats();
  }, []);

  const [searchParams, setSearchParams] = useSearchParams();
  const { wishlist } = useWishlist();

  // Filters state
  const keyword = searchParams.get('keyword') || '';
  const initialCategory = searchParams.get('category') || 'All Categories';
  const trending = searchParams.get('trending') === 'true';
  const bestSeller = searchParams.get('bestSeller') === 'true';
  const wishlistOnly = searchParams.get('wishlist') === 'true';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync category param with state
  useEffect(() => {
    if (searchParams.get('category')) {
      setSelectedCategory(searchParams.get('category'));
    }
  }, [searchParams]);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let url = `/products?page=${page}&limit=12&sortBy=${sortBy}`;
        if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
        if (selectedCategory && selectedCategory !== 'All Categories') {
          url += `&category=${encodeURIComponent(selectedCategory)}`;
        }
        if (minPrice) url += `&minPrice=${minPrice}`;
        if (maxPrice) url += `&maxPrice=${maxPrice}`;
        if (trending) url += `&trending=true`;
        if (bestSeller) url += `&bestSeller=true`;

        const res = await api.get(url);
        if (res.data?.success) {
          let fetched = res.data.data.products || [];
          if (wishlistOnly) {
            fetched = fetched.filter((p) => wishlist.includes(p._id));
            setProducts(fetched);
            setTotalPages(1);
            setTotalProducts(fetched.length);
          } else {
            setProducts(fetched);
            setTotalPages(res.data.data.pages);
            setTotalProducts(res.data.data.totalProducts);
          }
        }
      } catch (err) {
        console.error('Error fetching products:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page, sortBy, selectedCategory, keyword, minPrice, maxPrice, trending, bestSeller, wishlistOnly, wishlist]);

  const handleResetFilters = () => {
    setSelectedCategory('All Categories');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
    setSearchParams({});
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
            {keyword ? `Search Results for "${keyword}"` : selectedCategory !== 'All Categories' ? selectedCategory : 'All Products'}
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Showing {totalProducts} verified products sourced at factory prices
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="md:hidden flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-200"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 hidden sm:inline">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-800 dark:text-gray-200 font-medium focus:outline-none focus:border-cyan-500"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Customer Ratings</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-8 mt-6">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block w-64 flex-shrink-0 space-y-6">
          <div className="bg-white dark:bg-gray-800/80 p-5 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
              <span className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-cyan-600" /> Filters
              </span>
              <button
                onClick={handleResetFilters}
                className="text-[11px] text-cyan-600 dark:text-cyan-400 font-semibold hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">Category</h4>
              <div className="space-y-1">
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setPage(1);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedCategory === cat
                        ? 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-300 font-bold'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-3 pt-3 border-t border-gray-100 dark:border-gray-700">
              <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">Price Range (₹)</h4>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-800 dark:text-gray-200"
                />
                <span className="text-gray-400 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-800 dark:text-gray-200"
                />
              </div>
            </div>

            {/* Quick Badges */}
            <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-gray-700">
              <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300">Features</h4>
              <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={trending}
                  onChange={(e) => setSearchParams({ trending: e.target.checked ? 'true' : '' })}
                  className="rounded text-cyan-600 focus:ring-cyan-500"
                />
                Trending Top Picks
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bestSeller}
                  onChange={(e) => setSearchParams({ bestSeller: e.target.checked ? 'true' : '' })}
                  className="rounded text-cyan-600 focus:ring-cyan-500"
                />
                Best Sellers Only
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="flex-1">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : products.length > 0 ? (
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-medium text-gray-500 px-2">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-8 space-y-4">
              <Search className="w-12 h-12 text-gray-300 mx-auto" />
              <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">No Products Matched Your Filter</h3>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Try clearing search terms or selecting a different category to view available wholesale items.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2 bg-cyan-600 text-white rounded-xl text-xs font-semibold hover:bg-cyan-700 shadow-sm"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
