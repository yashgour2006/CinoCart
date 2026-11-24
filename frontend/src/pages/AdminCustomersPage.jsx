import React, { useState, useEffect } from 'react';
import { Users, Search, Phone, Mail, Calendar, ShoppingBag } from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import api from '../services/api';
import { formatINR, formatDate } from '../utils/formatters';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get('/admin/customers');
        if (res.data?.success) {
          setCustomers(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching customers:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      <AdminSidebar />

      <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
        
        {/* Header */}
        <div className="pb-4 border-b border-gray-200 dark:border-gray-800">
          <h1 className="text-xl sm:text-2xl font-black font-heading text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-violet-600" />
            Registered Customer Database
          </h1>
          <p className="text-xs text-gray-500">
            View customer contact records, order history aggregates, and lifetime spend
          </p>
        </div>

        {/* Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer by name, email, or phone..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-violet-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <span className="text-xs font-semibold text-gray-500">
            Total Customers: {customers.length}
          </span>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-900/60 text-gray-500 font-semibold border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-3">Email Address</th>
                  <th className="py-3 px-3">Phone</th>
                  <th className="py-3 px-3">Registered On</th>
                  <th className="py-3 px-3">Orders Placed</th>
                  <th className="py-3 px-4 text-right">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {filtered.length > 0 ? (
                  filtered.map((c) => (
                    <tr key={c._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="py-3 px-4 font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center text-[11px]">
                          {c.name?.charAt(0).toUpperCase()}
                        </div>
                        <span>{c.name}</span>
                      </td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-300">
                        {c.email}
                      </td>
                      <td className="py-3 px-3 text-gray-500 font-mono">
                        {c.phone || 'N/A'}
                      </td>
                      <td className="py-3 px-3 text-gray-400">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-gray-800 dark:text-gray-200">
                        {c.totalOrders} orders
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-emerald-600">
                        {formatINR(c.totalSpent)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-gray-400">
                      No customer records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminCustomersPage;
