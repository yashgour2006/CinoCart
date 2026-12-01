import React, { useState, useEffect } from 'react';
import {
  Package,
  PlusCircle,
  Search,
  Trash2,
  Edit2,
  Smile,
  X
} from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    icon: 'ShoppingBag'
  });
  const [statusMsg, setStatusMsg] = useState(null);

  const ICONS = [
    'ShoppingBag', 'Sparkles', 'Shirt', 'UserCheck', 'Headphones',
    'Home', 'Gem', 'Package', 'Heart', 'Star', 'Zap', 'Leaf',
    'Coffee', 'Gamepad2', 'BookOpen', 'Camera', 'Music', 'Dumbbell'
  ];

  const fetchCategories = async () => {
    setLoading(true);
    try {
      let url = '/categories';
      if (search) url += `?keyword=${encodeURIComponent(search)}`;
      const res = await api.get(url);
      if (res.data?.success) {
        const list = Array.isArray(res.data.data) ? res.data.data : (res.data.data?.categories || []);
        setCategories(list);
      }
    } catch (err) {
      console.error('Error fetching categories:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setStatusMsg({ type: 'error', text: 'Category name is required' });
      return;
    }

    try {
      if (editingCategory) {
        const res = await api.put(`/categories/${editingCategory._id}`, formData);
        if (res.data?.success) {
          setStatusMsg({ type: 'success', text: 'Category updated successfully' });
          setCategories(categories.map(c => c._id === editingCategory._id ? res.data.data : c));
        }
      } else {
        const res = await api.post('/categories', formData);
        if (res.data?.success) {
          setStatusMsg({ type: 'success', text: 'Category created successfully' });
          setCategories([res.data.data, ...categories]);
        }
      }
      setShowForm(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', image: '', icon: 'ShoppingBag' });
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Error saving category' });
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) {
      return;
    }

    try {
      const res = await api.delete(`/categories/${id}`);
      if (res.data?.success) {
        setStatusMsg({ type: 'success', text: 'Category deleted successfully' });
        setCategories(categories.filter(c => c._id !== id));
        setTimeout(() => setStatusMsg(null), 3000);
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.response?.data?.message || 'Error deleting category' });
    }
  };

  const handleEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      description: cat.description || '',
      image: cat.image || '',
      icon: cat.icon || 'ShoppingBag'
    });
    setShowForm(true);
  };

  const handleNewCategory = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '', image: '', icon: 'ShoppingBag' });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCategory(null);
    setFormData({ name: '', description: '', image: '', icon: 'ShoppingBag' });
  };

  const IconPreview = ({ iconName, size = 20 }) => {
    const icons = {
      ShoppingBag: '🛍️', Sparkles: '✨', Shirt: '👕', UserCheck: '👤',
      Headphones: '🎧', Home: '🏠', Gem: '💎', Package: '📦',
      Heart: '❤️', Star: '⭐', Zap: '⚡', Leaf: '🌿',
      Coffee: '☕', Gamepad2: '🎮', BookOpen: '📚', Camera: '📷',
      Music: '🎵', Dumbbell: '💪'
    };
    return <span style={{ fontSize: `${size}px` }}>{icons[iconName] || '📦'}</span>;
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
              Category Management
            </h1>
            <p className="text-xs text-gray-500">
              Add, edit, and remove product categories
            </p>
          </div>

          <button
            onClick={handleNewCategory}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-violet-600/30 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add New Category</span>
          </button>
        </div>

        {statusMsg && (
          <div className={`p-3 rounded-xl text-xs font-semibold ${
            statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-50 text-violet-700'
          }`}>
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
              placeholder="Search categories..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100 focus:outline-none focus:border-violet-500"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <span className="text-xs font-semibold text-gray-500">
            Total: {categories.length} categories
          </span>
        </div>

        {/* Categories Grid */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700/60 shadow-card overflow-hidden">
          {categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
              {categories.map((cat) => (
                <div key={cat._id} className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 hover:border-violet-200 dark:hover:border-violet-800 transition-colors">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-2xl">
                      <IconPreview iconName={cat.icon} size={28} />
                    </div>
                    <div className="flex gap-1 ml-auto">
                      <button
                        onClick={() => handleEdit(cat)}
                        className="p-1.5 text-violet-500 hover:text-violet-700 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-950/40"
                        title="Edit Category"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat._id, cat.name)}
                        className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {cat.image && (
                    <div className="mb-3">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-32 object-cover rounded-lg border border-gray-100 dark:border-gray-700"
                      />
                    </div>
                  )}

                  <h3 className="font-bold text-gray-900 dark:text-white truncate">{cat.name}</h3>
                  {cat.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{cat.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="text-[10px] text-gray-400 ml-auto font-mono">ID: {cat._id ? String(cat._id).slice(-8) : 'N/A'}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No categories found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">Click "Add New Category" to create your first category</p>
              <button
                onClick={handleNewCategory}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-2xl text-xs font-bold"
              >
                <PlusCircle className="w-4 h-4" />
                Add New Category
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Add/Edit Category Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-in fade-in duration-200 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in duration-200">
            <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800 rounded-t-3xl z-10">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingCategory ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button
                onClick={handleCancel}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  required
                  placeholder="e.g. Women's Fashion"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  placeholder="Brief description of this category"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-gray-100"
                  placeholder="https://example.com/image.jpg"
                />
                {formData.image && (
                  <div className="mt-2">
                    <img src={formData.image} alt="Preview" className="w-24 h-24 object-cover rounded-lg border border-gray-100 dark:border-gray-700" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Icon
                </label>
                <div className="grid grid-cols-6 gap-2 max-h-40 overflow-y-auto p-2 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  {ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon })}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
                        formData.icon === icon
                          ? 'bg-violet-100 dark:bg-violet-900/50 border-2 border-violet-500'
                          : 'hover:bg-white dark:hover:bg-gray-700 border border-gray-100 dark:border-gray-700'
                      }`}
                    >
                      <IconPreview iconName={icon} size={24} />
                      <span className="text-[10px] text-gray-600 dark:text-gray-400 text-center">{icon}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl shadow-sm"
                >
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;