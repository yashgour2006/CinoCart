import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Package,
  Truck,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCcw,
  Ban,
  MapPin,
  ExternalLink,
  ChevronLeft
} from 'lucide-react';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/formatters';

const statusSteps = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered'
];

const returnSteps = [
  'Return Requested',
  'Return Approved',
  'Pickup Scheduled',
  'In Transit',
  'Delivered to Warehouse',
  'Returned'
];

const OrderTrackingPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Cancel / Return Modal State
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState('');

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      if (res.data?.success) {
        setOrder(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching order:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    try {
      const res = await api.put(`/orders/${order._id}/cancel`, { reason: cancelReason });
      if (res.data?.success) {
        setActionSuccess('Order cancelled successfully');
        setShowCancelModal(false);
        fetchOrder();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not cancel order');
    }
  };

  const handleReturnOrder = async () => {
    try {
      const res = await api.put(`/orders/${order._id}/return`, { reason: returnReason });
      if (res.data?.success) {
        setActionSuccess('Return request submitted for processing');
        setShowReturnModal(false);
        fetchOrder();
      }
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not request return');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
        <div className="h-40 bg-gray-200 dark:bg-gray-800 rounded-3xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Order Not Found</h2>
        <Link to="/my-orders" className="text-xs text-cyan-600 font-semibold underline">
          View My Orders
        </Link>
      </div>
    );
  }

  const isCancelled = order.orderStatus === 'Cancelled';
  const returnStatuses = ['Return Requested', 'Action Required', 'Return Approved', 'Return Rejected', 'Pickup Scheduled', 'In Transit', 'Pickup Failed', 'Delivered to Warehouse', 'Refund Initiated', 'Return Accepted', 'Returned'];
  const isReturnFlow = returnStatuses.includes(order.orderStatus);

  const handlePrintInvoice = () => {
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) return;
    const itemsRows = (order.orderItems || []).map((item) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;">${item.name} (${item.size || 'Free Size'})</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.qty}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right;">₹${item.price}</td>
        <td style="padding:10px;border-bottom:1px solid #e5e7eb;text-align:right;">₹${item.price * item.qty}</td>
      </tr>
    `).join('');

    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head><title>CinoCart Invoice - ${order.orderId || order._id}</title></head>
      <body style="font-family:Arial,sans-serif;padding:32px;color:#111827;max-width:750px;margin:0 auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0891b2;padding-bottom:16px;margin-bottom:24px;">
          <div>
            <h1 style="margin:0;color:#0891b2;font-size:24px;">CinoCart India</h1>
            <p style="margin:4px 0 0;font-size:12px;color:#6b7280;">Quantum Lab Store &bull; cinocart@gmail.com</p>
          </div>
          <div style="text-align:right;">
            <h2 style="margin:0;font-size:18px;">TAX INVOICE</h2>
            <p style="margin:4px 0 0;font-size:12px;color:#6b7280;">Order #${order.orderId || order._id}</p>
            <p style="margin:2px 0 0;font-size:12px;color:#6b7280;">Date: ${formatDate(order.createdAt)}</p>
          </div>
        </div>
        <div style="margin-bottom:24px;font-size:13px;">
          <strong>Billed & Shipped To:</strong><br/>
          ${order.shippingAddress?.name || ''}<br/>
          ${order.shippingAddress?.houseNumber || ''}, ${order.shippingAddress?.street || ''}<br/>
          ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} - ${order.shippingAddress?.pinCode || ''}<br/>
          Phone: ${order.shippingAddress?.phone || ''}
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">
          <thead>
            <tr style="background:#f3f4f6;text-align:left;">
              <th style="padding:10px;">Item</th>
              <th style="padding:10px;text-align:center;">Qty</th>
              <th style="padding:10px;text-align:right;">Price</th>
              <th style="padding:10px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsRows}</tbody>
        </table>
        <div style="text-align:right;font-size:13px;line-height:1.8;">
          <div>Subtotal: <strong>₹${order.itemsPrice || order.totalPrice}</strong></div>
          <div>Shipping: <strong>${order.shippingPrice === 0 ? 'FREE' : '₹' + order.shippingPrice}</strong></div>
          ${order.discountPrice > 0 ? `<div style="color:#059669;">Discount / CC Coins: <strong>-₹${order.discountPrice}</strong></div>` : ''}
          <div style="font-size:16px;margin-top:8px;border-top:1px solid #e5e7eb;padding-top:8px;">
            Grand Total (${order.paymentMethod}): <strong>₹${order.totalPrice}</strong>
          </div>
        </div>
        <p style="margin-top:40px;font-size:11px;color:#9ca3af;text-align:center;">Thank you for shopping with CinoCart! For support, email cinocart@gmail.com.</p>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    win.document.close();
  };
  const activeSteps = isReturnFlow ? returnSteps : statusSteps;
  const currentStepIndex = activeSteps.indexOf(order.orderStatus);
  const canCancel = order.orderStatus === 'Pending' || order.orderStatus === 'Confirmed';
  const deliveredAt = order.deliveredAt || order.updatedAt || order.createdAt;
  const daysSinceDelivery = deliveredAt ? (Date.now() - new Date(deliveredAt).getTime()) / (1000 * 60 * 60 * 24) : 0;
  const isReturnWindowOpen = daysSinceDelivery <= 7;
  const canReturn = order.orderStatus === 'Delivered' && isReturnWindowOpen;
  const isDelivered = order.orderStatus === 'Delivered';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
        <div>
          <Link to="/my-orders" className="text-xs font-semibold text-cyan-600 flex items-center gap-1 mb-1">
            <ChevronLeft className="w-4 h-4" /> All Orders
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 dark:text-white">
            Order Tracking: <span className="font-mono text-cyan-600">{order.orderId || order._id}</span>
          </h1>
          <p className="text-xs text-gray-500">Placed on {formatDate(order.createdAt)}</p>
        </div>

        <div className="text-right">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              isCancelled
                ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300'
                : order.orderStatus === 'Delivered'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
          >
            {order.orderStatus}
          </span>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold">
          {actionSuccess}
        </div>
      )}
      {actionError && (
        <div className="p-3 bg-cyan-50 text-cyan-700 rounded-xl text-xs font-semibold">
          {actionError}
        </div>
      )}

      {/* Visual Tracking Stepper */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-6">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
            <Truck className="w-4 h-4 text-cyan-600" /> {isReturnFlow ? 'Return & Refund Progress' : 'Live Delivery Progress'}
          </h2>
          <button
            type="button"
            onClick={handlePrintInvoice}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950/50 dark:hover:bg-cyan-900/60 text-cyan-700 dark:text-cyan-300 rounded-xl text-xs font-bold transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download Invoice</span>
          </button>
        </div>

        {isReturnFlow && (
          <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold text-cyan-900 dark:text-cyan-200">
                {order.orderStatus === 'Return Approved' || order.orderStatus === 'Pickup Scheduled'
                  ? '📦 Return Approved — Pickup will be completed within 1–2 business days'
                  : `📦 Return Status: ${order.orderStatus}`}
              </p>
              <p className="text-[11px] text-cyan-700 dark:text-cyan-300">
                {order.orderStatus === 'Return Approved' || order.orderStatus === 'Pickup Scheduled'
                  ? 'Please keep the item ready in its original packaging. Our courier partner will pick it up within 1–2 business days.'
                  : order.orderStatus === 'Return Rejected'
                  ? 'Your return request could not be approved. Please contact support for details.'
                  : order.orderStatus === 'Action Required'
                  ? 'More information is needed to process your return. Please check your email or contact support.'
                  : order.orderStatus === 'In Transit'
                  ? 'Your returned item has been picked up and is on its way back to the warehouse.'
                  : order.orderStatus === 'Pickup Failed'
                  ? 'Pickup attempt was unsuccessful. Our courier partner will reschedule the pickup shortly.'
                  : order.orderStatus === 'Delivered to Warehouse'
                  ? 'Your returned item has reached the warehouse and is undergoing a quality check.'
                  : order.orderStatus === 'Refund Initiated'
                  ? 'Your refund or replacement has been initiated and will reflect shortly.'
                  : order.orderStatus === 'Returned'
                  ? 'Your return is completed and closed. Thank you for shopping with CinoCart.'
                  : 'Your return request is under review. We will update you once it is approved.'}
              </p>
            </div>
            <span className="text-[11px] font-mono font-semibold text-cyan-700 dark:text-cyan-300 flex-shrink-0">
              Updated: {formatDate(order.updatedAt || order.createdAt)}
            </span>
          </div>
        )}

        {!isCancelled ? (
          <div className="relative">
            {/* Progress bar background line */}
            <div className="hidden sm:block absolute top-5 left-6 right-6 h-1 bg-gray-200 dark:bg-gray-700 -z-0" />
            
            <div className={`grid ${isReturnFlow ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-6'} gap-4 relative z-10`}>
              {activeSteps.map((step, idx) => {
                const isPassed = currentStepIndex >= idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div key={step} className="flex flex-col items-center text-center space-y-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                        isPassed
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                      } ${isCurrent ? 'ring-4 ring-emerald-500/20 scale-110' : ''}`}
                    >
                      {isPassed ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isCurrent
                          ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                          : isPassed
                          ? 'text-gray-800 dark:text-gray-200'
                          : 'text-gray-400'
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-4 bg-cyan-50 text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300 rounded-2xl flex items-center gap-3">
            <Ban className="w-6 h-6 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold">This order has been cancelled.</p>
              {order.cancellationReason && (
                <p className="text-[11px] text-cyan-600 mt-0.5">Reason: {order.cancellationReason}</p>
              )}
            </div>
          </div>
        )}

        {/* Courier & Tracking Details */}
        {order.trackingNumber && (
          <div className="p-4 bg-gray-50 dark:bg-gray-900/60 rounded-2xl border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-gray-900 dark:text-white">
                Courier Partner: {order.courierPartner || 'Delhivery Express'}
              </p>
              <p className="text-gray-500 font-mono mt-0.5">
                Tracking AWB: {order.trackingNumber}
              </p>
            </div>
            {order.meeshoTrackingUrl && (
              <a
                href={order.meeshoTrackingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-bold"
              >
                <span>Track on Courier Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Order Items & Address Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Items */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">
            Ordered Items ({order.orderItems?.length})
          </h3>
          <div className="space-y-3">
            {order.orderItems?.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 object-cover rounded-lg border border-gray-100 dark:border-gray-700"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 dark:text-gray-200 truncate">{item.name}</p>
                  <p className="text-[11px] text-gray-400">
                    Qty: {item.qty} • Size: {item.size} • Color: {item.color}
                  </p>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex justify-between text-sm font-black text-gray-900 dark:text-white">
            <span>Total Payable Amount</span>
            <span>{formatINR(order.totalPrice)}</span>
          </div>
        </div>

        {/* Delivery Address & Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-2">
              Delivery Address
            </h3>
            <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
              <p className="font-bold text-gray-900 dark:text-white">{order.shippingAddress?.name}</p>
              <p>{order.shippingAddress?.houseNumber}, {order.shippingAddress?.street}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pinCode}</p>
              <p className="font-medium text-gray-800 dark:text-gray-200">Phone: {order.shippingAddress?.phone}</p>
              <p className="text-[11px] text-gray-400 pt-1">
                Payment: {order.paymentMethod === 'COD' ? 'Cash on Delivery (Pending Delivery)' : 'Paid Online'}
              </p>
            </div>
          </div>

          {/* Customer Action Buttons */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex gap-3">
            {canCancel && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="w-full py-2.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-300 rounded-xl text-xs font-bold transition-colors"
              >
                Cancel Order
              </button>
            )}

            {isDelivered && !isReturnWindowOpen && (
              <span className="inline-flex items-center px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-xl text-xs font-semibold">
                7-Day Return Window Closed
              </span>
            )}
            {canReturn && (
              <Link
                to={`/product/${order.orderItems?.[0]?.product?._id || order.orderItems?.[0]?.product}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 rounded-xl text-xs font-bold transition-colors"
              >
                ⭐ Rate & Review Product
              </Link>
            )}
            {isDelivered && !isReturnWindowOpen && (
              <span className="inline-flex items-center px-3 py-2 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-xl text-xs font-semibold">
                7-Day Return Window Closed
              </span>
            )}
            {canReturn && (
              <button
                onClick={() => setShowReturnModal(true)}
                className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-xl text-xs font-bold transition-colors"
              >
                Request 7-Day Return
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Cancel Order?</h3>
            <p className="text-xs text-gray-500">
              Are you sure you want to cancel order {order.orderId}?
            </p>
            <input
              type="text"
              placeholder="Reason for cancellation (optional)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-500"
              >
                Keep Order
              </button>
              <button
                onClick={handleCancelOrder}
                className="px-4 py-2 bg-cyan-600 text-white rounded-xl text-xs font-bold"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Request Return / Exchange</h3>
            <p className="text-xs text-gray-500">
              Please share the reason for return (size issue, defective, or not as described).
            </p>
            <textarea
              rows="3"
              required
              placeholder="Explain reason for return..."
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowReturnModal(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-500"
              >
                Back
              </button>
              <button
                onClick={handleReturnOrder}
                className="px-4 py-2 bg-cyan-600 text-white rounded-xl text-xs font-bold"
              >
                Submit Return Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTrackingPage;
