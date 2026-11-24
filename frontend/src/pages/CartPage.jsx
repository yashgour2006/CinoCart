import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Tag,
  CheckCircle2,
  ChevronLeft
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatters';

const CartPage = () => {
  const {
    cartItems,
    cartCount,
    subtotal,
    totalMrp,
    totalSavings,
    shippingCharge,
    totalAmount,
    removeFromCart,
    updateQuantity,
    clearCart
  } = useCart();

  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    const code = couponCode.trim().toUpperCase();

    if (code === 'FIRST10' || code === 'SAVE10') {
      const discount = Math.round(subtotal * 0.1);
      setDiscountAmount(discount);
      setCouponApplied(true);
    } else if (code === 'FIRST100') {
      setDiscountAmount(Math.min(100, subtotal));
      setCouponApplied(true);
    } else {
      setCouponError('Invalid coupon code. Try FIRST10 for 10% off.');
    }
  };

  const finalPayable = Math.max(0, totalAmount - discountAmount);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-violet-50 dark:bg-violet-950/40 text-violet-500 rounded-full flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold font-heading text-gray-900 dark:text-white">
          Your Shopping Cart is Empty
        </h2>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Explore our trending collection and enjoy the best prices with Cash on Delivery!
        </p>
        <div className="pt-2">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-violet-600/20 transition-all"
          >
            <span>Start Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
            Shopping Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})
          </h1>
          <p className="text-xs text-gray-500">Review your products before entering delivery address</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-gray-400 hover:text-violet-600 font-medium transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item, idx) => (
            <div
              key={`${item.product}-${item.size}-${item.color}`}
              className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-xl border border-gray-100 dark:border-gray-700 flex-shrink-0"
                />
                <div className="space-y-1">
                  <Link
                    to={`/product/${item.slug || item.product}`}
                    className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white hover:text-violet-600 line-clamp-1"
                  >
                    {item.name}
                  </Link>

                  <div className="flex items-center gap-2 text-[11px] text-gray-500">
                    <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-medium">
                      Size: {item.size}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-medium">
                      Color: {item.color}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                      {formatINR(item.price)}
                    </span>
                    {item.mrp && item.mrp > item.price && (
                      <span className="text-[11px] text-gray-400 line-through">
                        {formatINR(item.mrp)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quantity Counter & Delete Button */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700">
                <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900">
                  <button
                    onClick={() => updateQuantity(item.product, item.size, item.color, item.qty - 1)}
                    className="px-3 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-xs font-bold text-gray-900 dark:text-white">
                    {item.qty}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.product, item.size, item.color, item.qty + 1)}
                    className="px-3 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold"
                  >
                    +
                  </button>
                </div>

                <span className="text-sm font-extrabold text-gray-900 dark:text-white min-w-[70px] text-right">
                  {formatINR(item.price * item.qty)}
                </span>

                <button
                  onClick={() => removeFromCart(item.product, item.size, item.color)}
                  className="p-2 text-gray-400 hover:text-violet-600 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-950/40 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 hover:underline pt-2"
          >
            <ChevronLeft className="w-4 h-4" /> Continue Browsing Store
          </Link>
        </div>

        {/* Right: Order Summary Box */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
              Price Details
            </h3>

            {/* Price Calculations */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Total MRP</span>
                <span>{formatINR(totalMrp)}</span>
              </div>

              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                <span>Discount on MRP</span>
                <span>- {formatINR(totalSavings)}</span>
              </div>

              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Items Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>

              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery Fee</span>
                <span>
                  {shippingCharge === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE</span>
                  ) : (
                    formatINR(shippingCharge)
                  )}
                </span>
              </div>

              {couponApplied && (
                <div className="flex justify-between text-violet-600 font-bold">
                  <span>Coupon Discount</span>
                  <span>- {formatINR(discountAmount)}</span>
                </div>
              )}

              <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex justify-between text-sm font-extrabold text-gray-900 dark:text-white">
                <span>Total Payable Amount</span>
                <span>{formatINR(finalPayable)}</span>
              </div>
            </div>

            {/* Savings Callout */}
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>You are saving {formatINR(totalSavings + discountAmount)} on this order!</span>
            </div>

            {/* Coupon Code Form */}
            <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700">
              <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-violet-500" /> Have a Coupon Code?
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="e.g. FIRST10"
                  className="flex-1 px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 uppercase focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-gray-900 hover:bg-black text-white dark:bg-gray-700 rounded-xl text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
              {couponError && <p className="text-[10px] text-violet-600">{couponError}</p>}
              {couponApplied && <p className="text-[10px] text-emerald-600 font-semibold">✓ Coupon applied successfully!</p>}
            </form>

            {/* Checkout Action */}
            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md shadow-violet-600/30 flex items-center justify-center gap-2 transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Cash on Delivery Available at Checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
