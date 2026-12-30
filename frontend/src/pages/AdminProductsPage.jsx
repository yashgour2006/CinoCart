import React, { useState, useEffect } from 'react';
import {
  Package,
  PlusCircle,
  Search,
  ExternalLink,
  Trash2,
  DollarSign,
  TrendingUp,
  RotateCcw,
  Edit2,
  X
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
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [uploadingEditImages, setUploadingEditImages] = useState(false);

  const handleEditImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingEditImages(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
      }
      const res = await api.post('/upload/multiple', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.success && res.data.urls?.length > 0) {
        const existing = (editForm.imageUrls || '').trim();
        const combined = existing ? `${existing}\n${res.data.urls.join('\n')}` : res.data.urls.join('\n');
        setEditForm({ ...editForm, imageUrls: combined });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error uploading images');
    } finally {
      setUploadingEditImages(false);
    }
  };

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

  const handleEdit = (prod) => {
    setEditingProduct(prod);
    setEditForm({
      name: prod.name,
      description: prod.description,
      category: prod.category,
      sellingPrice: prod.sellingPrice,
      supplierPrice: prod.supplierPrice,
      mrp: prod.mrp,
      stock: prod.stock,
      sizes: (prod.sizes || []).join(', '),
      colors: (prod.colors || []).join(', '),
      meeshoUrl: prod.meeshoUrl || '',
      meeshoProductId: prod.meeshoProductId || '',
      sku: prod.sku,
      returnPolicy: prod.returnPolicy || '7 Days Return',
      isFeatured: prod.isFeatured,
      isTrending: prod.isTrending,
      isBestSeller: prod.isBestSeller,
      isNewArrival: prod.isNewArrival,
      shippingCharge: prod.shippingCharge || 0,
      imageUrls: (prod.images || []).join('\n'),
      variants: prod.variants || []
    });
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    try {
      const formData = {
        ...editForm,
        images: (editForm.imageUrls || '').split('\n').map(u => u.trim()).filter(Boolean),
        variants: (editForm.variants || []).filter(v => v.label && v.price).map(v => ({ label: v.label.trim(), price: Number(v.price), mrp: Number(v.mrp || 0), image: (v.image || '').trim() })),
        sizes: editForm.sizes.split(',').map(s => s.trim()).filter(Boolean),
        colors: editForm.colors.split(',').map(c => c.trim()).filter(Boolean),
        sellingPrice: Number(editForm.sellingPrice),
        supplierPrice: Number(editForm.supplierPrice),
        mrp: Number(editForm.mrp),
        stock: Number(editForm.stock),
        shippingCharge: Number(editForm.shippingCharge),
        isFeatured: Boolean(editForm.isFeatured),
        isTrending: Boolean(editForm.isTrending),
        isBestSeller: Boolean(editForm.isBestSeller),
        isNewArrival: Boolean(editForm.isNewArrival)
      };
      const res = await api.put(`/products/${editingProduct._id}`, formData);
      if (res.data?.success) {
        setStatusMsg({ type: 'success', text: 'Product updated successfully' });
        setProducts(products.map(p => p._id === editingProduct._id ? { ...p, ...res.data.data } : p));
        setEditingProduct(null);
        setEditForm({});
        setTimeout(() => setStatusMsg(null), 3000);
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Error updating product' });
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
              <Package className="w-6 h-6 text-cyan-600" />
              Product Catalog Management
            </h1>
            <p className="text-xs text-gray-500">
              Manage your live products, supplier costs, profit margins, and list new items
            </p>
          </div>

          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-cyan-600/30 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>

        {statusMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold ${
              statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-cyan-50 text-cyan-700'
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
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-cyan-500"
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
                        <td className="py-3 px-3 font-semibold text-teal-700 dark:text-teal-300">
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
                            prod.stock > 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-cyan-50 text-cyan-700'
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
                              className="inline-flex items-center gap-1 text-[11px] text-teal-600 hover:underline"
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
                            onClick={() => handleEdit(prod)}
                            className="p-1.5 text-cyan-500 hover:text-cyan-700 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-950/40 mr-1"
                            title="Edit Product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(prod._id, prod.name)}
                            className="p-1.5 text-cyan-500 hover:text-cyan-700 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-950/40"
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

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in duration-200">
            <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800 rounded-t-3xl z-10">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Edit Product</h2>
              <button
                onClick={() => { setEditingProduct(null); setEditForm({}); }}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    required
                  >
                    <option value="Ethnic Wear">Ethnic Wear</option>
                    <option value="Western Wear">Western Wear</option>
                    <option value="Men's Fashion">Men's Fashion</option>
                    <option value="Kids & Baby">Kids & Baby</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                    <option value="Jewellery & Accessories">Jewellery & Accessories</option>
                    <option value="Beauty & Personal Care">Beauty & Personal Care</option>
                    <option value="Books - Fiction">Books - Fiction</option>
                    <option value="Books - Science">Books - Science</option>
                    <option value="Books - Philosophy">Books - Philosophy</option>
                    <option value="Books - Self-Help & Business">Books - Self-Help & Business</option>
                    <option value="Books - Academic & Exam Prep">Books - Academic & Exam Prep</option>
                    <option value="Books - Biography & History">Books - Biography & History</option>
                    <option value="Stationery">Stationery</option>
                    <option value="Sports & Fitness">Sports & Fitness</option>
                    <option value="Bags & Luggage">Bags & Luggage</option>
                    <option value="Toys & Games">Toys & Games</option>
                    <option value="Automotive & Tools">Automotive & Tools</option>
                    <option value="Grocery & Gourmet">Grocery & Gourmet</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    value={editForm.sellingPrice}
                    onChange={(e) => setEditForm({ ...editForm, sellingPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    required
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Supplier Price (₹) *</label>
                  <input
                    type="number"
                    value={editForm.supplierPrice}
                    onChange={(e) => setEditForm({ ...editForm, supplierPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    value={editForm.mrp}
                    onChange={(e) => setEditForm({ ...editForm, mrp: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Stock *</label>
                  <input
                    type="number"
                    value={editForm.stock}
                    onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Sizes (comma separated)</label>
                  <input
                    type="text"
                    value={editForm.sizes}
                    onChange={(e) => setEditForm({ ...editForm, sizes: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    placeholder="e.g. S, M, L, XL"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Colors (comma separated)</label>
                  <input
                    type="text"
                    value={editForm.colors}
                    onChange={(e) => setEditForm({ ...editForm, colors: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    placeholder="e.g. Red, Blue, Black"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Meesho URL</label>
                  <input
                    type="url"
                    value={editForm.meeshoUrl}
                    onChange={(e) => setEditForm({ ...editForm, meeshoUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    placeholder="https://www.meesho.com/..."
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">SKU</label>
                  <input
                    type="text"
                    value={editForm.sku}
                    onChange={(e) => setEditForm({ ...editForm, sku: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Shipping Charge (₹)</label>
                  <input
                    type="number"
                    value={editForm.shippingCharge}
                    onChange={(e) => setEditForm({ ...editForm, shippingCharge: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <input
                    type="checkbox"
                    checked={editForm.isFeatured}
                    onChange={(e) => setEditForm({ ...editForm, isFeatured: e.target.checked })}
                    className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
                  />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <input
                    type="checkbox"
                    checked={editForm.isTrending}
                    onChange={(e) => setEditForm({ ...editForm, isTrending: e.target.checked })}
                    className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
                  />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Trending</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <input
                    type="checkbox"
                    checked={editForm.isBestSeller}
                    onChange={(e) => setEditForm({ ...editForm, isBestSeller: e.target.checked })}
                    className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
                  />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Best Seller</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <input
                    type="checkbox"
                    checked={editForm.isNewArrival}
                    onChange={(e) => setEditForm({ ...editForm, isNewArrival: e.target.checked })}
                    className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
                  />
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">New Arrival</span>
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    Product Images (Upload files or paste URLs)
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 rounded-xl text-xs font-bold transition-colors">
                    <span>{uploadingEditImages ? 'Uploading...' : '📁 Choose Files to Upload'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleEditImageUpload}
                      disabled={uploadingEditImages}
                      className="hidden"
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  value={editForm.imageUrls || ''}
                  onChange={(e) => setEditForm({ ...editForm, imageUrls: e.target.value })}
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-mono text-gray-900 dark:text-gray-100"
                />
                {editForm.imageUrls && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {editForm.imageUrls.split('\n').map(u => u.trim()).filter(Boolean).map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`Preview ${idx + 1}`}
                        className="w-14 h-14 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Variants (Optional Pack / Size Pricing) */}
              <div className="p-3 bg-cyan-50/50 dark:bg-cyan-950/20 rounded-2xl border border-cyan-100 dark:border-cyan-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    Pack / Size Variants with Different Prices (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, variants: [...(editForm.variants || []), { label: '', price: '', mrp: '' }] })}
                    className="px-2.5 py-1 bg-cyan-600 text-white rounded-lg text-[11px] font-bold hover:bg-cyan-700"
                  >
                    + Add Variant
                  </button>
                </div>
                {(editForm.variants || []).map((v, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="e.g. 20 Pieces XL"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...editForm.variants];
                        next[idx].label = e.target.value;
                        setEditForm({ ...editForm, variants: next });
                      }}
                      className="col-span-5 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Price ₹"
                      value={v.price}
                      onChange={(e) => {
                        const next = [...editForm.variants];
                        next[idx].price = e.target.value;
                        setEditForm({ ...editForm, variants: next });
                      }}
                      className="col-span-3 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                    />
                    <input
                      type="number"
                      placeholder="MRP ₹"
                      value={v.mrp}
                      onChange={(e) => {
                        const next = [...editForm.variants];
                        next[idx].mrp = e.target.value;
                        setEditForm({ ...editForm, variants: next });
                      }}
                      className="col-span-3 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setEditForm({ ...editForm, variants: editForm.variants.filter((_, i) => i !== idx) })}
                      className="col-span-1 text-red-500 font-bold text-xs text-center"
                    >
                      ✕
                    </button>
                    <div className="col-span-12 flex items-center gap-2">
                      <input
                        type="url"
                        placeholder="Variant Image URL (optional)"
                        value={v.image || ''}
                        onChange={(e) => {
                          const next = [...editForm.variants];
                          next[idx].image = e.target.value;
                          setEditForm({ ...editForm, variants: next });
                        }}
                        className="flex-1 px-2.5 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                      />
                      <label className="cursor-pointer px-2.5 py-1.5 bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 rounded-lg text-[11px] font-bold whitespace-nowrap">
                        📁 Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const fd = new FormData();
                              fd.append('image', file);
                              const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                              if (res.data?.success && res.data.url) {
                                const next = [...editForm.variants];
                                next[idx].image = res.data.url;
                                setEditForm({ ...editForm, variants: next });
                              }
                            } catch (err) {
                              alert(err.response?.data?.message || 'Error uploading variant image');
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Return Policy</label>
                <select
                  value={editForm.returnPolicy || '7 Days Return'}
                  onChange={(e) => setEditForm({ ...editForm, returnPolicy: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                >
                  <option value="7 Days Return">7 Days Return</option>
                  <option value="7 Days Replacement">7 Days Replacement</option>
                  <option value="No Returns">No Returns</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => { setEditingProduct(null); setEditForm({}); }}
                  className="px-4 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-4 py-2 text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-700 rounded-xl shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
