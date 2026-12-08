import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Truck,
  Search,
  ExternalLink,
  Copy,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Package,
  X,
  AlertCircle
} from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/formatters';

const statuses = [
  'all',
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Return Accepted',
  'Returned'
];

const AdminOrdersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get('status') || 'all';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Selected Order for Fulfillment modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Fulfillment update form
  const [fulfillmentData, setFulfillmentData] = useState({
    orderStatus: 'Confirmed',
    meeshoSupplierOrderId: '',
    courierPartner: 'Delhivery',
    trackingNumber: '',
    meeshoTrackingUrl: '',
    adminNotes: '',
    note: ''
  });
  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState(null);
  const [codChargeInput, setCodChargeInput] = useState(0);
  const [savingCod, setSavingCod] = useState(false);
  const [codSavedMsg, setCodSavedMsg] = useState('');

  const handleExportCsv = () => {
    if (!orders || orders.length === 0) return;
    const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'Payment Method', 'Status', 'Total Price', 'Supplier Cost', 'Net Profit'];
    const rows = orders.map((o) => [
      o.orderId || o._id,
      new Date(o.createdAt).toLocaleDateString('en-IN'),
      `"${(o.shippingAddress?.name || '').replace(/"/g, '""')}"`,
      o.shippingAddress?.phone || '',
      o.paymentMethod || 'COD',
      o.orderStatus || '',
      o.totalPrice || 0,
      o.totalSupplierCost || 0,
      o.estimatedProfit || 0
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cinocart-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    api.get('/orders/cod-charge').then((res) => {
      if (res.data?.success) setCodChargeInput(res.data.data.codCharge ?? 0);
    }).catch(() => {});
  }, []);

  const handleSaveCodCharge = async (e) => {
    e.preventDefault();
    setSavingCod(true);
    setCodSavedMsg('');
    try {
      const res = await api.put('/admin/settings/cod-charge', { codCharge: Number(codChargeInput || 0) });
      if (res.data?.success) {
        setCodSavedMsg('Saved!');
        setTimeout(() => setCodSavedMsg(''), 2500);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving COD charge');
    } finally {
      setSavingCod(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      let url = `/admin/orders?page=${page}&limit=20`;
      if (currentStatus !== 'all') url += `&status=${currentStatus}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await api.get(url);
      if (res.data?.success) {
        setOrders(res.data.data.orders);
        setTotalPages(res.data.data.pages);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!orders || orders.length === 0) return;
    const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'Payment Method', 'Status', 'Total Price', 'Supplier Cost', 'Net Profit'];
    const rows = orders.map((o) => [
      o.orderId || o._id,
      new Date(o.createdAt).toLocaleDateString('en-IN'),
      `"${(o.shippingAddress?.name || '').replace(/"/g, '""')}"`,
      o.shippingAddress?.phone || '',
      o.paymentMethod || 'COD',
      o.orderStatus || '',
      o.totalPrice || 0,
      o.totalSupplierCost || 0,
      o.estimatedProfit || 0
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cinocart-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    fetchOrders();
  }, [currentStatus, search, page]);

  // Open modal
  const handleOpenFulfillment = (order) => {
    setSelectedOrder(order);
    setFulfillmentData({
      orderStatus: order.orderStatus,
      meeshoSupplierOrderId: order.meeshoSupplierOrderId || '',
      courierPartner: order.courierPartner || 'Delhivery',
      trackingNumber: order.trackingNumber || '',
      meeshoTrackingUrl: order.meeshoTrackingUrl || '',
      adminNotes: order.adminNotes || '',
      note: ''
    });
    setUpdateMsg(null);
  };

  // Copy address formatted for Meesho order form
  const handleCopyAddress = () => {
    if (!selectedOrder) return;
    const addr = selectedOrder.shippingAddress;
    const text = `${addr.name}\n${addr.phone}\n${addr.houseNumber}, ${addr.street}${addr.landmark ? `, Near ${addr.landmark}` : ''}\n${addr.city}, ${addr.state} - ${addr.pinCode}`;
    navigator.clipboard.writeText(text);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  // Submit status & fulfillment update
  const handleSaveFulfillment = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setUpdateMsg(null);

    try {
      const res = await api.put(`/admin/orders/${selectedOrder._id}/status`, fulfillmentData);
      if (res.data?.success) {
        setUpdateMsg({ type: 'success', text: 'Order status & fulfillment details updated!' });
        fetchOrders();
        setSelectedOrder(res.data.data);
      }
    } catch (err) {
      setUpdateMsg({ type: 'error', text: err.response?.data?.message || 'Error updating order' });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      <AdminSidebar />

      <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
        
        {/* Header */}
        <div className="pb-4 border-b border-gray-200 dark:border-gray-800">
          <h1 className="text-xl sm:text-2xl font-black font-heading text-gray-900 dark:text-white flex items-center gap-2">
            <Truck className="w-6 h-6 text-cyan-600" />
            Order Fulfillment & Dispatch Management
          </h1>
          <p className="text-xs text-gray-500">
            Process orders, copy customer delivery addresses, and assign live courier tracking details
          </p>
          <form onSubmit={handleSaveCodCharge} className="mt-3 inline-flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap">
              COD Extra Fee (₹):
            </label>
            <input
              type="number"
              min="0"
              value={codChargeInput}
              onChange={(e) => setCodChargeInput(e.target.value)}
              className="w-20 px-2 py-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={savingCod}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-bold disabled:opacity-50"
            >
              {savingCod ? '...' : 'Save'}
            </button>
            {codSavedMsg && <span className="text-[11px] font-bold text-emerald-600">{codSavedMsg}</span>}
          </form>
          <button
            type="button"
            onClick={handleExportCsv}
            className="mt-3 ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
          >
            📊 Export Orders CSV
          </button>
        </div>

        {/* Filter Status Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => {
                setSearchParams({ status: st });
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                currentStatus === st
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-700 hover:border-gray-300'
              }`}
            >
              {st === 'all' ? 'All Orders' : st}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, Customer Name, or Phone..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Orders Table */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-900/60 text-gray-500 font-semibold border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="py-3 px-4">Order ID & Date</th>
                  <th className="py-3 px-3">Customer Details</th>
                  <th className="py-3 px-3">Order Items</th>
                  <th className="py-3 px-3">Total Amount</th>
                  <th className="py-3 px-3">Supplier Cost</th>
                  <th className="py-3 px-3">Net Profit</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {orders.length > 0 ? (
                  orders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="py-3 px-4">
                        <p className="font-mono font-bold text-gray-900 dark:text-white">
                          {ord.orderId || ord._id}
                        </p>
                        <p className="text-[10px] text-gray-400">{formatDate(ord.createdAt)}</p>
                      </td>

                      <td className="py-3 px-3">
                        <p className="font-bold text-gray-900 dark:text-white">
                          {ord.shippingAddress?.name}
                        </p>
                        <p className="text-[11px] text-gray-500">{ord.shippingAddress?.phone}</p>
                        <p className="text-[10px] text-gray-400 truncate max-w-[140px]">
                          {ord.shippingAddress?.city}, {ord.shippingAddress?.state}
                        </p>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          {ord.orderItems?.slice(0, 2).map((it, idx) => (
                            <img
                              key={idx}
                              src={it.image}
                              alt=""
                              title={it.name}
                              className="w-8 h-8 object-cover rounded-md border border-gray-100 dark:border-gray-700"
                            />
                          ))}
                          <span className="text-[11px] text-gray-600 dark:text-gray-300 font-medium">
                            {ord.orderItems?.length} items
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-bold text-gray-900 dark:text-white">
                        {formatINR(ord.totalPrice)}
                      </td>

                      <td className="py-3 px-3 font-semibold text-teal-700 dark:text-teal-300">
                        {formatINR(ord.totalSupplierCost)}
                      </td>

                      <td className="py-3 px-3 font-bold text-emerald-600">
                        +{formatINR(ord.estimatedProfit)}
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            ord.orderStatus === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.orderStatus === 'Cancelled'
                              ? 'bg-cyan-100 text-cyan-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.orderStatus}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleOpenFulfillment(ord)}
                          className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-[11px] font-bold shadow-sm transition-colors"
                        >
                          Fulfill Order
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-8 text-gray-400">
                      No orders found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Fulfillment Management Drawer / Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl border border-gray-100 dark:border-gray-800">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h3 className="text-base font-bold font-heading text-gray-900 dark:text-white flex items-center gap-2">
                  <Package className="w-5 h-5 text-cyan-600" />
                  Fulfill Order: {selectedOrder.orderId}
                </h3>
                <p className="text-xs text-gray-500">
                  Total: {formatINR(selectedOrder.totalPrice)} • Supplier Cost: {formatINR(selectedOrder.totalSupplierCost)} • Profit: +{formatINR(selectedOrder.estimatedProfit)}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {updateMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  updateMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-cyan-50 text-cyan-700'
                }`}
              >
                {updateMsg.text}
              </div>
            )}

            {/* Customer Shipping Address & 1-Click Copy */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-cyan-500" /> Customer Delivery Address
                </span>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="px-3 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-cyan-600 flex items-center gap-1.5 transition-colors"
                >
                  {copiedAddress ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAddress ? 'Copied to Clipboard!' : 'Copy Address'}</span>
                </button>
              </div>

              <div className="text-xs text-gray-600 dark:text-gray-300 font-mono bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                <p><strong>{selectedOrder.shippingAddress?.name}</strong> (Ph: {selectedOrder.shippingAddress?.phone})</p>
                <p>{selectedOrder.shippingAddress?.houseNumber}, {selectedOrder.shippingAddress?.street}</p>
                {selectedOrder.shippingAddress?.landmark && <p>Landmark: {selectedOrder.shippingAddress?.landmark}</p>}
                <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pinCode}</p>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Order Items for Fulfillment
              </span>
              <div className="space-y-2">
                {selectedOrder.orderItems?.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img src={it.image} alt="" className="w-12 h-12 object-cover rounded-lg" />
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">{it.name}</p>
                        <p className="text-[11px] text-gray-500">
                          Qty: <strong>{it.qty}</strong> • Size: {it.size} • Color: {it.color}
                        </p>
                        <p className="text-[11px] text-teal-700">
                          Supplier Cost: {formatINR(it.supplierPrice)} | Selling: {formatINR(it.price)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Update Fulfillment Form */}
            <form onSubmit={handleSaveFulfillment} className="space-y-4 pt-3 border-t border-gray-100 dark:border-gray-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Order Status *
                  </label>
                  <select
                    value={fulfillmentData.orderStatus}
                    onChange={(e) => setFulfillmentData({ ...fulfillmentData, orderStatus: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  >
                    {(selectedOrder.orderStatus === 'Return Requested' || selectedOrder.orderStatus === 'Action Required' || selectedOrder.orderStatus === 'Return Approved' || selectedOrder.orderStatus === 'Return Rejected' || selectedOrder.orderStatus === 'Pickup Scheduled' || selectedOrder.orderStatus === 'In Transit' || selectedOrder.orderStatus === 'Pickup Failed' || selectedOrder.orderStatus === 'Delivered to Warehouse' || selectedOrder.orderStatus === 'Refund Initiated' || selectedOrder.orderStatus === 'Return Accepted' || selectedOrder.orderStatus === 'Returned') ? (
                      <>
                        <option value="Return Requested">Return Requested (Pending Review)</option>
                        <option value="Action Required">Action Required (More Info Needed)</option>
                        <option value="Return Approved">Return Approved</option>
                        <option value="Return Rejected">Return Rejected</option>
                        <option value="Pickup Scheduled">Pickup Scheduled</option>
                        <option value="In Transit">In Transit (Picked Up)</option>
                        <option value="Pickup Failed">Pickup Failed / Rescheduled</option>
                        <option value="Delivered to Warehouse">Delivered to Warehouse (Quality Check)</option>
                        <option value="Refund Initiated">Refund / Replacement Initiated</option>
                        <option value="Returned">Return Completed (Closed)</option>
                      </>
                    ) : (
                      <>
                        <option value="Pending">Pending (Awaiting Processing)</option>
                        <option value="Confirmed">Confirmed (Placed with Supplier)</option>
                        <option value="Processing">Processing (Packed at Warehouse)</option>
                        <option value="Shipped">Shipped (Dispatched with Courier)</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered (Completed)</option>
                        <option value="Cancelled">Cancelled</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Supplier / Warehouse Order ID
                  </label>
                  <input
                    type="text"
                    value={fulfillmentData.meeshoSupplierOrderId}
                    onChange={(e) => setFulfillmentData({ ...fulfillmentData, meeshoSupplierOrderId: e.target.value })}
                    placeholder="e.g. WH-ORD-98124"
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Courier Partner
                  </label>
                  <input
                    type="text"
                    value={fulfillmentData.courierPartner}
                    onChange={(e) => setFulfillmentData({ ...fulfillmentData, courierPartner: e.target.value })}
                    placeholder="Delhivery / Shadowfax / BlueDart"
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Tracking AWB Number
                  </label>
                  <input
                    type="text"
                    value={fulfillmentData.trackingNumber}
                    onChange={(e) => setFulfillmentData({ ...fulfillmentData, trackingNumber: e.target.value })}
                    placeholder="e.g. DEL991208492"
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Customer Status Note (Appears in their tracking timeline)
                </label>
                <input
                  type="text"
                  value={fulfillmentData.note}
                  onChange={(e) => setFulfillmentData({ ...fulfillmentData, note: e.target.value })}
                  placeholder="e.g. Sourced from Indore Hub, package handed over to Delhivery"
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md shadow-cyan-600/20 disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save & Notify Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
