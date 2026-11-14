import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { getDbStatus } from '../config/db.js';
import { mockCategories, mockProducts } from '../utils/mockStore.js';

// @desc    Get categories that have listed products
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req, res) => {
  try {
    if (!getDbStatus()) {
      // Find all categories that actually have at least one product listed
      const activeCategoryNames = [...new Set(mockProducts.map(p => p.category))];
      const filtered = mockCategories.filter(cat => 
        activeCategoryNames.some(name => name.toLowerCase() === cat.name.toLowerCase())
      );
      return res.json({ success: true, data: filtered });
    }

    // Live MongoDB Atlas mode: get distinct categories with at least 1 product
    const activeCategoryNames = await Product.distinct('category', { stock: { $gt: 0 } });
    const categories = await Category.find({
      name: { $in: activeCategoryNames },
      isActive: true
    }).sort({ name: 1 });

    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private/Admin
export const createCategory = async (req, res) => {
  try {
    const { name, description, image, icon } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const slug = name.toLowerCase().replace(/[\s\W-]+/g, '-');

    if (!getDbStatus()) {
      const newCat = {
        _id: `cat_${Date.now()}`,
        name,
        slug,
        description: description || '',
        image: image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80',
        icon: icon || 'ShoppingBag',
        isActive: true
      };
      mockCategories.push(newCat);
      return res.status(201).json({ success: true, data: newCat });
    }

    const existing = await Category.findOne({ slug });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({
      name,
      slug,
      description: description || '',
      image: image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80',
      icon: icon || 'ShoppingBag'
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
export const deleteCategory = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const idx = mockCategories.findIndex(c => c._id === req.params.id);
      if (idx > -1) mockCategories.splice(idx, 1);
      return res.json({ success: true, message: 'Category deleted' });
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    await Category.deleteOne({ _id: category._id });
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
