import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  ExternalLink,
  Truck
} from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import MeeshoImportModal from '../components/MeeshoImportModal';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/formatters';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showImportModal, setShowImportModal] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        api.get('/admin/dashboard/stats'),
        api.get('/admin/analytics')
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.data);
      if (analyticsRes.data?.success) setAnalytics(analyticsRes.data.data);
    } catch (err) {
      console.error('Error fetching admin stats:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      {/* Sidebar Navigation */}
      <AdminSidebar />

      {/* Main Dashboard Workspace */}
      <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
        
        {/* Top Header & Quick Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-black font-heading text-gray-900 dark:text-white">
              CinoCart Operations Dashboard
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Monitor revenue, profit margins, costs, and manage order fulfillment
            </p>
          </div>

          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-violet-600/30 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add / Import Product</span>
          </button>
        </div>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Total Revenue */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Gross Revenue</span>
              <div className="p-2 bg-blue-50 dark:bg-blue-950/50 text-blue-600 rounded-xl">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {formatINR(stats?.totalRevenue || 0)}
            </p>
            <p className="text-[11px] text-gray-400">Total customer orders placed</p>
          </div>

          {/* Total Net Profit */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estimated Profit</span>
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 rounded-xl">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
              +{formatINR(stats?.totalProfit || 0)}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold">
              {stats?.profitMarginPercentage || 0}% Average Net Margin
            </p>
          </div>

          {/* Supplier Costs */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Supplier Cost</span>
              <div className="p-2 bg-purple-50 dark:bg-purple-950/50 text-purple-600 rounded-xl">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-purple-700 dark:text-purple-300">
              {formatINR(stats?.totalSupplierCost || 0)}
            </p>
            <p className="text-[11px] text-gray-400">Total manufacturer cost</p>
          </div>

          {/* Total Orders */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Orders</span>
              <div className="p-2 bg-violet-50 dark:bg-violet-950/50 text-violet-600 rounded-xl">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {stats?.totalOrders || 0}
            </p>
            <p className="text-[11px] text-amber-600 font-semibold">
              {stats?.pendingOrders || 0} Awaiting Supplier Order
            </p>
          </div>
        </div>

        {/* Operational Status Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200/60 dark:border-amber-900/40">
            <p className="text-xs font-bold text-amber-800 dark:text-amber-200">Pending Orders</p>
            <p className="text-2xl font-black text-amber-600 mt-1">{stats?.pendingOrders || 0}</p>
            <Link to="/admin/orders?status=Pending" className="text-[10px] text-amber-700 font-semibold hover:underline">
              Process Now &rarr;
            </Link>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl border border-blue-200/60 dark:border-blue-900/40">
            <p className="text-xs font-bold text-blue-800 dark:text-blue-200">In Transit (Shipped)</p>
            <p className="text-2xl font-black text-blue-600 mt-1">{stats?.shippedOrders || 0}</p>
            <Link to="/admin/orders?status=Shipped" className="text-[10px] text-blue-700 font-semibold hover:underline">
              Track Courier &rarr;
            </Link>
          </div>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200/60 dark:border-emerald-900/40">
            <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">Delivered Orders</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{stats?.deliveredOrders || 0}</p>
            <span className="text-[10px] text-emerald-700 font-semibold">Cash Collected</span>
          </div>

          <div className="p-4 bg-purple-50 dark:bg-purple-950/30 rounded-2xl border border-purple-200/60 dark:border-purple-900/40">
            <p className="text-xs font-bold text-purple-800 dark:text-purple-200">Total Products</p>
            <p className="text-2xl font-black text-purple-600 mt-1">{stats?.totalProducts || 0}</p>
            <Link to="/admin/products" className="text-[10px] text-purple-700 font-semibold hover:underline">
              Manage Catalog &rarr;
            </Link>
          </div>
        </div>

        {/* Order Fulfillment Workflow Guide */}
        <div className="p-6 bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Order Fulfillment Guide
            </span>
            <span className="text-xs text-purple-300 font-medium">Standard Dispatch Workflow</span>
          </div>
          <h3 className="text-lg font-bold font-heading">
            How to Fulfill Customer Orders:
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-white/10 rounded-2xl space-y-1">
              <span className="font-bold text-amber-300">Step 1: Check Order</span>
              <p className="text-gray-300 text-[11px]">
                Open the customer order to review the item, quantities, and customer shipping address.
              </p>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl space-y-1">
              <span className="font-bold text-amber-300">Step 2: Dispatch / Supplier Order</span>
              <p className="text-gray-300 text-[11px]">
                Use 1-click address copy to book dispatch or purchase the item for the customer.
              </p>
            </div>
            <div className="p-3 bg-white/10 rounded-2xl space-y-1">
              <span className="font-bold text-amber-300">Step 3: Update Tracking</span>
              <p className="text-gray-300 text-[11px]">
                Save the courier AWB tracking number so the customer can track the delivery live.
              </p>
            </div>
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700/60 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                Recent Customer Orders
              </h3>
              <p className="text-xs text-gray-500">Live orders requiring fulfillment and tracking updates</p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-violet-600 hover:underline flex items-center gap-1"
            >
              <span>View All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-900/60 text-gray-500 font-semibold border-y border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="py-3 px-3">Order ID</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Amount</th>
                  <th className="py-3 px-3">Est. Profit</th>
                  <th className="py-3 px-3">Payment</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {stats?.recentOrders?.length > 0 ? (
                  stats.recentOrders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="py-3 px-3 font-mono font-bold text-gray-900 dark:text-white">
                        {ord.orderId || ord._id}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                          {ord.shippingAddress?.name || ord.user?.name}
                        </p>
                        <p className="text-[10px] text-gray-400">{ord.shippingAddress?.city}</p>
                      </td>
                      <td className="py-3 px-3 font-bold text-gray-900 dark:text-white">
                        {formatINR(ord.totalPrice)}
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-600">
                        +{formatINR(ord.estimatedProfit)}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-medium text-[10px]">
                          {ord.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            ord.orderStatus === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.orderStatus === 'Cancelled'
                              ? 'bg-violet-100 text-violet-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          to="/admin/orders"
                          className="px-3 py-1 bg-violet-50 hover:bg-violet-100 text-violet-600 rounded-lg font-bold text-[11px]"
                        >
                          Fulfill &rarr;
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-6 text-gray-400">
                      No customer orders placed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Meesho Import Modal */}
      <MeeshoImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onProductCreated={fetchDashboardData}
      />
    </div>
  );
};

export default AdminDashboardPage;
