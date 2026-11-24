import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight, Truck, MapPin, Phone, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import { formatINR, getEstimatedDeliveryDate } from '../utils/formatters';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fire confetti celebration
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }

    // Fetch order details
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        if (res.data?.success) {
          setOrder(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching placed order:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-6">
      
      {/* Success Icon */}
      <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20 animate-bounce">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="px-3 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-full text-xs font-bold uppercase tracking-wider">
          Order Confirmed Successfully!
        </span>
        <h1 className="text-2xl sm:text-3xl font-black font-heading text-gray-900 dark:text-white">
          Thank You For Shopping with CinoCart!
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
          Your order has been recorded in our system. Dispatch from our verified warehouse has been initiated.
        </p>
      </div>

      {/* Order Details Card */}
      {order && (
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card text-left space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700 gap-2">
            <div>
              <p className="text-xs text-gray-400 uppercase font-semibold">Order Reference ID</p>
              <p className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white font-mono">
                {order.orderId || order._id}
              </p>
            </div>
            <div className="sm:text-right">
              <span className="px-3 py-1 bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300 rounded-full text-xs font-bold">
                {order.paymentMethod === 'COD' ? '💵 Cash on Delivery' : '✓ Paid Online (Razorpay)'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-violet-500" /> Delivery Address:
              </p>
              <p className="text-gray-600 dark:text-gray-300">
                {order.shippingAddress?.name}
              </p>
              <p className="text-gray-500">
                {order.shippingAddress?.houseNumber}, {order.shippingAddress?.street}
              </p>
              <p className="text-gray-500">
                {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pinCode}
              </p>
              <p className="text-gray-500 flex items-center gap-1">
                <Phone className="w-3 h-3" /> {order.shippingAddress?.phone}
              </p>
            </div>

            <div className="space-y-1 sm:text-right">
              <p className="font-bold text-gray-900 dark:text-white flex sm:justify-end items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-violet-500" /> Delivery Estimate:
              </p>
              <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                By {getEstimatedDeliveryDate(4)}
              </p>
              <p className="text-gray-400 text-[11px]">
                Courier: Delhivery / Shadowfax Express
              </p>
              <p className="text-gray-900 dark:text-white font-extrabold text-sm pt-2">
                Total Payable: {formatINR(order.totalPrice)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
        <Link
          to={`/orders/${id}`}
          className="w-full sm:w-auto px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md shadow-violet-600/30 flex items-center justify-center gap-2"
        >
          <Package className="w-4 h-4" />
          <span>Track Order Status</span>
        </Link>

        <Link
          to="/products"
          className="w-full sm:w-auto px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-2xl text-xs sm:text-sm font-semibold transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
