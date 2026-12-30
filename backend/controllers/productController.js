import Product from '../models/Product.js';
import Review from '../models/Review.js';
import { getDbStatus } from '../config/db.js';
import { mockProducts, persistMockStore } from '../utils/mockStore.js';

// Helper to make slug
const createSlug = (name) => {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .concat('-', Math.floor(1000 + Math.random() * 9000));
};

// @desc    Fetch all products with filter, search, sort, pagination
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 12;
    const page = Number(req.query.page) || 1;

    // Fallback if DB not connected
    if (!getDbStatus()) {
      let filtered = [...mockProducts];

      if (req.query.keyword) {
        const kw = req.query.keyword.toLowerCase();
        filtered = filtered.filter(p => p.name.toLowerCase().includes(kw) || p.category.toLowerCase().includes(kw));
      }

      if (req.query.category && req.query.category !== 'all' && req.query.category !== 'All Categories') {
        filtered = filtered.filter(p => p.category.toLowerCase() === req.query.category.toLowerCase());
      }

      if (req.query.minPrice) {
        filtered = filtered.filter(p => p.sellingPrice >= Number(req.query.minPrice));
      }
      if (req.query.maxPrice) {
        filtered = filtered.filter(p => p.sellingPrice <= Number(req.query.maxPrice));
      }

      if (req.query.trending === 'true') filtered = filtered.filter(p => p.isTrending);
      if (req.query.bestSeller === 'true') filtered = filtered.filter(p => p.isBestSeller);
      if (req.query.newArrival === 'true') filtered = filtered.filter(p => p.isNewArrival);

      if (req.query.sortBy === 'price_asc') filtered.sort((a, b) => a.sellingPrice - b.sellingPrice);
      if (req.query.sortBy === 'price_desc') filtered.sort((a, b) => b.sellingPrice - a.sellingPrice);
      if (req.query.sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);

      const count = filtered.length;
      const paginated = filtered.slice(pageSize * (page - 1), pageSize * page);

      return res.json({
        success: true,
        data: {
          products: paginated,
          page,
          pages: Math.ceil(count / pageSize) || 1,
          totalProducts: count,
          dbMode: 'fallback_mock'
        }
      });
    }

    const query = {};
    if (req.query.keyword) {
      query.name = { $regex: req.query.keyword, $options: 'i' };
    }
    if (req.query.category && req.query.category !== 'all' && req.query.category !== 'All Categories') {
      query.category = { $regex: new RegExp(`^${req.query.category}$`, 'i') };
    }
    if (req.query.minPrice || req.query.maxPrice) {
      query.sellingPrice = {};
      if (req.query.minPrice) query.sellingPrice.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.sellingPrice.$lte = Number(req.query.maxPrice);
    }
    if (req.query.trending === 'true') query.isTrending = true;
    if (req.query.bestSeller === 'true') query.isBestSeller = true;
    if (req.query.newArrival === 'true') query.isNewArrival = true;

    let sortOptions = { createdAt: -1 };
    if (req.query.sortBy === 'price_asc') sortOptions = { sellingPrice: 1 };
    if (req.query.sortBy === 'price_desc') sortOptions = { sellingPrice: -1 };
    if (req.query.sortBy === 'rating') sortOptions = { rating: -1 };
    if (req.query.sortBy === 'popular') sortOptions = { numReviews: -1 };

    const count = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort(sortOptions)
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      success: true,
      data: {
        products,
        page,
        pages: Math.ceil(count / pageSize) || 1,
        totalProducts: count,
        dbMode: 'mongodb'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Fetch single product by ID or Slug
// @route   GET /api/products/:id
// @access  Public
export const getProductByIdOrSlug = async (req, res) => {
  try {
    const { id } = req.params;

    if (!getDbStatus()) {
      const product = mockProducts.find(p => p._id === id || p.slug === id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return res.json({
        success: true,
        data: {
          product,
          reviews: []
        }
      });
    }

    let product;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(id);
    }
    if (!product) {
      product = await Product.findOne({ slug: id });
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        product,
        reviews
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get curated homepage product sections
// @route   GET /api/products/curated/sections
// @access  Public
export const getCuratedSections = async (req, res) => {
  try {
    if (!getDbStatus()) {
      return res.json({
        success: true,
        data: {
          trending: mockProducts.filter(p => p.isTrending),
          bestSellers: mockProducts.filter(p => p.isBestSeller),
          newArrivals: mockProducts.filter(p => p.isNewArrival),
          featured: mockProducts.filter(p => p.isFeatured)
        }
      });
    }

    const [trending, bestSellers, newArrivals, featured] = await Promise.all([
      Product.find({ isTrending: true }).limit(8),
      Product.find({ isBestSeller: true }).limit(8),
      Product.find().sort({ createdAt: -1 }).limit(8),
      Product.find({ isFeatured: true }).limit(8)
    ]);

    res.json({
      success: true,
      data: {
        trending,
        bestSellers,
        newArrivals,
        featured
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get related products by category
// @route   GET /api/products/:id/related
// @access  Public
export const getRelatedProducts = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const prod = mockProducts.find(p => p._id === req.params.id);
      const related = mockProducts.filter(p => p._id !== req.params.id && (!prod || p.category === prod.category)).slice(0, 4);
      return res.json({ success: true, data: related });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id }
    }).limit(4);

    res.json({ success: true, data: related });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new product (Manual dropship entry)
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      images,
      supplierPrice,
      sellingPrice,
      mrp,
      meeshoUrl,
      meeshoProductId,
      sku,
      stock,
      sizes,
      colors,
      variants,
      returnPolicy,
      shippingCharge,
      isFeatured,
      isTrending,
      isBestSeller,
      isNewArrival
    } = req.body;

    if (!name || !description || !category || !images || !images.length || !sellingPrice) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, category, at least one image, and selling price are required.'
      });
    }

    const slug = createSlug(name);
    const calculatedProfit = Number(sellingPrice) - (Number(supplierPrice) || 0) - (Number(shippingCharge) || 0);

    const newProdData = {
      name,
      slug,
      description,
      category,
      images,
      supplierPrice: Number(supplierPrice) || 0,
      sellingPrice: Number(sellingPrice),
      mrp: Number(mrp) || Math.round(Number(sellingPrice) * 1.5),
      shippingCharge: Number(shippingCharge) || 0,
      estimatedProfit: calculatedProfit,
      meeshoUrl: meeshoUrl || '',
      meeshoProductId: meeshoProductId || '',
      sku: sku || `SKU-${Date.now().toString().slice(-6)}`,
      stock: Number(stock) || 50,
      sizes: sizes && sizes.length ? sizes : ['Free Size'],
      colors: colors && colors.length ? colors : ['Standard'],
      variants: Array.isArray(variants) ? variants : [],
      returnPolicy: returnPolicy || '7 Days Return',
      isFeatured: !!isFeatured,
      isTrending: !!isTrending,
      isBestSeller: !!isBestSeller,
      isNewArrival: isNewArrival !== undefined ? !!isNewArrival : true,
      createdAt: new Date().toISOString()
    };

    if (!getDbStatus()) {
      newProdData._id = `prod_${Date.now()}`;
      mockProducts.unshift(newProdData);
      persistMockStore();
      return res.status(201).json({ success: true, data: newProdData });
    }

    const product = new Product(newProdData);
    const createdProduct = await product.save();
    res.status(201).json({ success: true, data: createdProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const idx = mockProducts.findIndex(p => p._id === req.params.id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Product not found' });
      Object.assign(mockProducts[idx], req.body);
      persistMockStore();
      return res.json({ success: true, data: mockProducts[idx] });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    Object.assign(product, req.body);
    if (req.body.sellingPrice || req.body.supplierPrice || req.body.shippingCharge) {
      const sp = Number(product.sellingPrice);
      const sup = Number(product.supplierPrice) || 0;
      const ship = Number(product.shippingCharge) || 0;
      product.estimatedProfit = sp - sup - ship;
    }

    const updatedProduct = await product.save();
    res.json({ success: true, data: updatedProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const idx = mockProducts.findIndex(p => p._id === req.params.id);
      if (idx > -1) mockProducts.splice(idx, 1);
      persistMockStore();
      return res.json({ success: true, message: 'Product deleted successfully' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.deleteOne({ _id: product._id });
    await Review.deleteMany({ product: product._id });

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create product review
// @route   POST /api/products/:id/reviews
// @access  Private
export const createProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    }

    // Verify customer actually purchased this product
    if (!getDbStatus()) {
      const { mockOrders } = await import('../utils/mockStore.js');
      const hasPurchased = mockOrders.some(
        (o) =>
          o.user === req.user._id &&
          o.orderStatus === 'Delivered' &&
          o.orderItems.some((item) => (item.product?._id || item.product) === req.params.id)
      );

      if (!hasPurchased && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only verified purchasers who have bought this product can leave a review.'
        });
      }

      return res.status(201).json({
        success: true,
        data: {
          product: req.params.id,
          user: req.user._id,
          userName: req.user.name,
          rating: Number(rating),
          comment,
          verifiedPurchase: true,
          createdAt: new Date().toISOString()
        }
      });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check in real database if user purchased product
    const OrderModel = (await import('../models/Order.js')).default;
    const hasBought = await OrderModel.findOne({
      user: req.user._id,
      orderStatus: 'Delivered',
      'orderItems.product': product._id
    });

    if (!hasBought && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only verified purchasers who have bought this product can leave a review.'
      });
    }

    const alreadyReviewed = await Review.findOne({
      product: req.params.id,
      user: req.user._id
    });

    if (alreadyReviewed) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
    }

    const review = await Review.create({
      product: product._id,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
      verifiedPurchase: true
    });

    const reviews = await Review.find({ product: product._id });
    product.numReviews = reviews.length;
    product.rating = reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;
    await product.save();

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
