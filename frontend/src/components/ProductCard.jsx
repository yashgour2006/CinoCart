import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, ShoppingBag, Eye, TrendingUp } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';

const ProductCard = ({ product }) => {
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAdmin } = useAuth();

  const isWishlisted = isInWishlist(product._id);
  const image = (product.images && product.images[0]) || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultSize = product.sizes && product.sizes.length ? product.sizes[0] : 'Free Size';
    const defaultColor = product.colors && product.colors.length ? product.colors[0] : 'Standard';
    addToCart(product, 1, defaultSize, defaultColor);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product._id);
  };

  return (
    <div className="group relative bg-white dark:bg-gray-800/90 rounded-2xl border border-gray-100 dark:border-gray-700/60 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      {/* Product Image Area */}
      <div className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-900">
        <Link to={`/product/${product.slug || product._id}`}>
          <img
            src={image}
            alt={product.name}
            crossOrigin="anonymous"
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Discount Badge */}
        {product.discountPercentage > 0 && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-violet-600 text-white text-[11px] font-bold rounded-lg shadow-sm">
            {product.discountPercentage}% OFF
          </span>
        )}

        {/* Trending / BestSeller Badge */}
        {product.isTrending && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-md shadow-sm flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Trending
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          aria-label="Wishlist"
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-md flex items-center justify-center text-gray-500 hover:text-violet-600 transition-colors"
        >
          <Heart
            className={`w-4 h-4 transition-transform active:scale-125 ${
              isWishlisted ? 'fill-violet-600 text-violet-600' : ''
            }`}
          />
        </button>
      </div>

      {/* Product Details */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          {/* Category */}
          <p className="text-[11px] font-medium text-violet-600 dark:text-violet-400 uppercase tracking-wide">
            {product.category}
          </p>

          {/* Title */}
          <Link to={`/product/${product.slug || product._id}`}>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 line-clamp-2 mt-1 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Rating (only shown when real verified reviews exist) */}
          {product.numReviews > 0 ? (
            <div className="flex items-center gap-1 mt-1.5">
              <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-[11px] font-bold">
                <span>{Number(product.rating || 0).toFixed(1)}</span>
                <Star className="w-3 h-3 fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400" />
              </div>
              <span className="text-[11px] text-gray-400">({product.numReviews})</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 mt-1.5">
              <span className="text-[10px] text-gray-400 italic">No reviews yet</span>
            </div>
          )}
        </div>

        {/* Pricing & Admin Margin stats */}
        <div className="mt-3 pt-2.5 border-t border-gray-100 dark:border-gray-700/60">
          <div className="flex items-baseline gap-2">
            <span className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
              {formatINR(product.sellingPrice)}
            </span>
            {product.mrp && product.mrp > product.sellingPrice && (
              <span className="text-xs text-gray-400 line-through">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
            Free Delivery • Cash on Delivery
          </p>

          {/* Admin Profit Margin Insight (Visible only to Admin) */}
          {isAdmin && (
            <div className="mt-2 p-1.5 bg-purple-50 dark:bg-purple-950/40 rounded-lg text-[10px] text-purple-700 dark:text-purple-300 font-medium flex items-center justify-between">
              <span>Cost: {formatINR(product.supplierPrice || 0)}</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                Margin: +{formatINR(product.estimatedProfit || product.sellingPrice - (product.supplierPrice || 0))}
              </span>
            </div>
          )}

          {/* Quick Add Button */}
          <button
            onClick={handleQuickAdd}
            className="w-full mt-3 py-2 px-3 bg-violet-50 hover:bg-violet-600 text-violet-600 hover:text-white dark:bg-violet-950/40 dark:text-violet-300 dark:hover:bg-violet-600 dark:hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm group-hover:bg-violet-600 group-hover:text-white"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
