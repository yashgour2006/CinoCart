import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Truck, ArrowRight, Clock, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/formatters';

const MyOrdersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=my-orders');
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/myorders');
        if (res.data?.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching my orders:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/4" />
        <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="pb-4 border-b border-gray-100 dark:border-gray-800">
        <h1 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white flex items-center gap-2">
          <Package className="w-6 h-6 text-violet-600" />
          My Orders & Order History
        </h1>
        <p className="text-xs text-gray-500">Track current packages and view past deliveries</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-12 text-center border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
          <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
          <h2 className="text-base font-bold text-gray-900 dark:text-white">You have not placed any orders yet</h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Discover wholesale fashion, electronics, and home essentials with free Cash on Delivery!
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white rounded-xl text-xs font-bold shadow-md shadow-violet-600/20"
          >
            <span>Explore Trending Deals</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord._id}
              className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700/60 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold font-mono text-gray-900 dark:text-white">
                    {ord.orderId || ord._id}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      ord.orderStatus === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : ord.orderStatus === 'Cancelled'
                        ? 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {ord.orderStatus}
                  </span>
                  {ord.coinsEarned > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                      🪙 +{ord.coinsEarned} CC Coins Earned
                    </span>
                  )}
                  {ord.coinsUsed > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300">
                      🪙 {ord.coinsUsed} CC Coins Redeemed
                    </span>
                  )}
                  <span className="text-[11px] text-gray-400">
                    • Placed {formatDate(ord.createdAt)}
                  </span>
                </div>

                {/* Items Mini Thumbnails */}
                <div className="flex items-center gap-2">
                  {ord.orderItems?.slice(0, 3).map((item, idx) => (
                    <img
                      key={idx}
                      src={item.image}
                      alt={item.name}
                      title={item.name}
                      className="w-10 h-10 object-cover rounded-lg border border-gray-100 dark:border-gray-700"
                    />
                  ))}
                  {ord.orderItems?.length > 3 && (
                    <span className="text-[11px] text-gray-400 font-semibold">
                      +{ord.orderItems.length - 3} more
                    </span>
                  )}
                  <span className="text-xs text-gray-700 dark:text-gray-300 font-medium ml-2">
                    {ord.orderItems?.[0]?.name} {ord.orderItems?.length > 1 ? `& ${ord.orderItems.length - 1} other items` : ''}
                  </span>
                </div>

                <p className="text-xs text-gray-500">
                  Payment: <strong>{ord.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Paid Online'}</strong>
                </p>
              </div>

              {/* Price & Action */}
              <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700">
                <span className="text-base font-extrabold text-gray-900 dark:text-white">
                  {formatINR(ord.totalPrice)}
                </span>
                <Link
                  to={`/orders/${ord.orderId || ord._id}`}
                  className="px-4 py-2 bg-violet-50 hover:bg-violet-100 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Track Status</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
