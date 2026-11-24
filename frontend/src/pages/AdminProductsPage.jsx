import React, { useState, useEffect } from 'react';
import {
  Package,
  PlusCircle,
  Search,
  ExternalLink,
  Trash2,
  DollarSign,
  TrendingUp,
  RotateCcw
} from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import MeeshoImportModal from '../components/MeeshoImportModal';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = '/products?limit=50';
      if (search) url += `&keyword=${encodeURIComponent(search)}`;
      const res = await api.get(url);
      if (res.data?.success) {
        setProducts(res.data.data.products);
      }
    } catch (err) {
      console.error('Error fetching admin products:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from your store?`)) {
      return;
    }

    try {
      const res = await api.delete(`/products/${id}`);
      if (res.data?.success) {
        setStatusMsg({ type: 'success', text: 'Product deleted from store' });
        setProducts(products.filter((p) => p._id !== id));
        setTimeout(() => setStatusMsg(null), 3000);
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Error deleting product' });
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors">
      <AdminSidebar />

      <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-black font-heading text-gray-900 dark:text-white flex items-center gap-2">
              <Package className="w-6 h-6 text-violet-600" />
              Product Catalog Management
            </h1>
            <p className="text-xs text-gray-500">
              Manage your live products, supplier costs, profit margins, and list new items
            </p>
          </div>

          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-violet-600/30 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>

        {statusMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold ${
              statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-50 text-violet-700'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* Filter and Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by title or category..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-violet-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <span className="text-xs font-semibold text-gray-500">
            Total Listed: {products.length} products
          </span>
        </div>

        {/* Products Table */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-900/60 text-gray-500 font-semibold border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Supplier Cost</th>
                  <th className="py-3 px-3">Selling Price</th>
                  <th className="py-3 px-3">Profit Margin</th>
                  <th className="py-3 px-3">Stock</th>
                  <th className="py-3 px-3">Supplier Link</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                {products.length > 0 ? (
                  products.map((prod) => {
                    const profit = prod.sellingPrice - (prod.supplierPrice || 0);
                    const marginPercent = prod.sellingPrice > 0 ? Math.round((profit / prod.sellingPrice) * 100) : 0;

                    return (
                      <tr key={prod._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={(prod.images && prod.images[0]) || 'https://via.placeholder.com/60'}
                              alt=""
                              className="w-10 h-10 object-cover rounded-lg border border-gray-100 dark:border-gray-700 flex-shrink-0"
                            />
                            <div className="min-w-0 max-w-xs">
                              <p className="font-bold text-gray-900 dark:text-white truncate">{prod.name}</p>
                              <p className="text-[10px] text-gray-400 font-mono">SKU: {prod.sku || 'N/A'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-gray-600 dark:text-gray-300">
                          {prod.category}
                        </td>
                        <td className="py-3 px-3 font-semibold text-purple-700 dark:text-purple-300">
                          {formatINR(prod.supplierPrice || 0)}
                        </td>
                        <td className="py-3 px-3 font-bold text-gray-900 dark:text-white">
                          {formatINR(prod.sellingPrice)}
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-bold text-emerald-600">
                            +{formatINR(profit)}
                          </span>
                          <span className="text-[10px] text-gray-400 block">
                            ({marginPercent}%)
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            prod.stock > 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-50 text-violet-700'
                          }`}>
                            {prod.stock} in stock
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {prod.meeshoUrl ? (
                            <a
                              href={prod.meeshoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-purple-600 hover:underline"
                            >
                              <span>Source</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-gray-400 text-[11px]">Direct</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDelete(prod._id, prod.name)}
                            className="p-1.5 text-violet-500 hover:text-violet-700 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-950/40"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center py-8 text-gray-400">
                      No products found. Click "Add New Product" above.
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
        onProductCreated={fetchProducts}
      />
    </div>
  );
};

export default AdminProductsPage;
