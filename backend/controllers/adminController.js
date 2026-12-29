import fs from 'fs';
import csvParser from 'csv-parser';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { getDbStatus } from '../config/db.js';
import { sendOrderStatusEmail } from '../utils/emailService.js';
import { sendOrderDeliveredWhatsApp } from '../utils/whatsappService.js';
import { mockOrders, mockProducts, mockUsers } from '../utils/mockStore.js';

// @desc    Get Admin Dashboard KPI metrics
// @route   GET /api/admin/dashboard/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const validOrders = mockOrders.filter(o => o.orderStatus !== 'Cancelled');
      const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
      const totalSupplierCost = validOrders.reduce((sum, o) => sum + (o.totalSupplierCost || 0), 0);
      const totalProfit = validOrders.reduce((sum, o) => sum + (o.estimatedProfit || 0), 0);

      return res.json({
        success: true,
        data: {
          totalRevenue: Math.round(totalRevenue),
          totalSupplierCost: Math.round(totalSupplierCost),
          totalProfit: Math.round(totalProfit),
          profitMarginPercentage: totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0,
          totalOrders: mockOrders.length,
          totalProducts: mockProducts.length,
          totalCustomers: mockUsers.filter(u => u.role === 'customer').length,
          pendingOrders: mockOrders.filter(o => o.orderStatus === 'Pending').length,
          processingOrders: mockOrders.filter(o => ['Confirmed', 'Processing'].includes(o.orderStatus)).length,
          shippedOrders: mockOrders.filter(o => ['Shipped', 'Out for Delivery'].includes(o.orderStatus)).length,
          deliveredOrders: mockOrders.filter(o => o.orderStatus === 'Delivered').length,
          cancelledOrders: mockOrders.filter(o => o.orderStatus === 'Cancelled').length,
          recentOrders: mockOrders.slice(0, 5)
        }
      });
    }

    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });

    const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending' });
    const processingOrders = await Order.countDocuments({ orderStatus: { $in: ['Confirmed', 'Processing'] } });
    const shippedOrders = await Order.countDocuments({ orderStatus: { $in: ['Shipped', 'Out for Delivery'] } });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'Delivered' });
    const cancelledOrders = await Order.countDocuments({ orderStatus: 'Cancelled' });

    const validOrders = await Order.find({ orderStatus: { $ne: 'Cancelled' } });
    const totalRevenue = validOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
    const totalSupplierCost = validOrders.reduce((sum, order) => sum + (order.totalSupplierCost || 0), 0);
    const totalProfit = validOrders.reduce((sum, order) => sum + (order.estimatedProfit || 0), 0);

    const recentOrders = await Order.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalRevenue: Math.round(totalRevenue),
        totalSupplierCost: Math.round(totalSupplierCost),
        totalProfit: Math.round(totalProfit),
        profitMarginPercentage: totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0,
        totalOrders,
        totalProducts,
        totalCustomers,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
        recentOrders
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Analytics Chart Data
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAnalyticsCharts = async (req, res) => {
  try {
    if (!getDbStatus()) {
      return res.json({
        success: true,
        data: {
          monthlyData: [
            { month: 'Oct 26', revenue: 42000, profit: 18500, orders: 48 },
            { month: 'Nov 26', revenue: 78500, profit: 34200, orders: 92 }
          ],
          statusCounts: [
            { status: 'Confirmed', count: 1 },
            { status: 'Delivered', count: 42 },
            { status: 'Shipped', count: 12 }
          ],
          topProducts: mockProducts.slice(0, 5).map(p => ({
            name: p.name,
            totalQty: 24,
            totalSales: p.sellingPrice * 24
          }))
        }
      });
    }

    const orders = await Order.find({ orderStatus: { $ne: 'Cancelled' } }).sort({ createdAt: 1 });

    const monthlyData = {};
    orders.forEach(order => {
      const month = new Date(order.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!monthlyData[month]) {
        monthlyData[month] = { revenue: 0, profit: 0, orders: 0 };
      }
      monthlyData[month].revenue += order.totalPrice || 0;
      monthlyData[month].profit += order.estimatedProfit || 0;
      monthlyData[month].orders += 1;
    });

    const statusCounts = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
    ]);

    const topProducts = await Order.aggregate([
      { $unwind: '$orderItems' },
      {
        $group: {
          _id: '$orderItems.product',
          name: { $first: '$orderItems.name' },
          totalQty: { $sum: '$orderItems.qty' },
          totalSales: { $sum: { $multiply: ['$orderItems.price', '$orderItems.qty'] } }
        }
      },
      { $sort: { totalQty: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      data: {
        monthlyData: Object.keys(monthlyData).map(k => ({
          month: k,
          revenue: Math.round(monthlyData[k].revenue),
          profit: Math.round(monthlyData[k].profit),
          orders: monthlyData[k].orders
        })),
        statusCounts: statusCounts.map(s => ({ status: s._id, count: s.count })),
        topProducts
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders with filter & search
// @route   GET /api/admin/orders
// @access  Private/Admin
export const getAllOrders = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 15;
    const { status, search } = req.query;

    if (!getDbStatus()) {
      let filtered = [...mockOrders];
      if (status && status !== 'all') {
        filtered = filtered.filter(o => o.orderStatus === status);
      }
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(o =>
          (o.orderId && o.orderId.toLowerCase().includes(s)) ||
          (o.shippingAddress?.name && o.shippingAddress.name.toLowerCase().includes(s)) ||
          (o.shippingAddress?.phone && o.shippingAddress.phone.includes(s))
        );
      }
      return res.json({
        success: true,
        data: {
          orders: filtered.slice(limit * (page - 1), limit * page),
          page,
          pages: Math.ceil(filtered.length / limit) || 1,
          totalOrders: filtered.length
        }
      });
    }

    const query = {};
    if (status && status !== 'all') {
      query.orderStatus = status;
    }
    if (search) {
      query.$or = [
        { orderId: { $regex: search, $options: 'i' } },
        { 'shippingAddress.name': { $regex: search, $options: 'i' } },
        { 'shippingAddress.phone': { $regex: search, $options: 'i' } },
        { meeshoSupplierOrderId: { $regex: search, $options: 'i' } }
      ];
    }

    const count = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(limit * (page - 1))
      .limit(limit);

    res.json({
      success: true,
      data: {
        orders,
        page,
        pages: Math.ceil(count / limit) || 1,
        totalOrders: count
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status and supplier fulfillment tracking
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
  try {
    const {
      orderStatus,
      meeshoSupplierOrderId,
      trackingNumber,
      courierPartner,
      meeshoTrackingUrl,
      adminNotes,
      note
    } = req.body;

    if (!getDbStatus()) {
      const order = mockOrders.find(o => o._id === req.params.id || o.orderId === req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

      if (orderStatus) order.orderStatus = orderStatus;
      if (meeshoSupplierOrderId !== undefined) order.meeshoSupplierOrderId = meeshoSupplierOrderId;
      if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
      if (courierPartner !== undefined) order.courierPartner = courierPartner;
      if (meeshoTrackingUrl !== undefined) order.meeshoTrackingUrl = meeshoTrackingUrl;
      if (adminNotes !== undefined) order.adminNotes = adminNotes;

      order.statusTimeline.push({
        status: orderStatus || order.orderStatus,
        note: note || `Updated by store manager. Courier: ${order.courierPartner || 'Delhivery'}, Tracking: ${order.trackingNumber || 'Pending'}`,
        updatedAt: new Date()
      });

      return res.json({ success: true, data: order });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (orderStatus) {
      order.orderStatus = orderStatus;
      if (orderStatus === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
        if (order.paymentMethod === 'COD') {
          order.isPaid = true;
          order.paidAt = Date.now();
        }
      }
    }

    if (meeshoSupplierOrderId !== undefined) order.meeshoSupplierOrderId = meeshoSupplierOrderId;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (courierPartner !== undefined) order.courierPartner = courierPartner;
    if (meeshoTrackingUrl !== undefined) order.meeshoTrackingUrl = meeshoTrackingUrl;
    if (adminNotes !== undefined) order.adminNotes = adminNotes;

    order.statusTimeline.push({
      status: orderStatus || order.orderStatus,
      note: note || `Updated by store manager. Courier: ${order.courierPartner || 'Delhivery'}, Tracking: ${order.trackingNumber || 'Pending'}`,
      updatedAt: new Date()
    });

    const updatedOrder = await order.save();
    if (orderStatus && ['Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Return Approved', 'Return Rejected', 'Pickup Scheduled', 'Refund Initiated', 'Returned'].includes(orderStatus)) {
      sendOrderStatusEmail(updatedOrder, updatedOrder.user?.email, orderStatus).catch((err) =>
        console.error('Status email error:', err.message)
      );
      if (orderStatus === 'Delivered') {
        sendOrderDeliveredWhatsApp(updatedOrder).catch((err) =>
          console.error('Delivered WhatsApp error:', err.message)
        );
      }
    }
    res.json({ success: true, data: updatedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Set custom delivery date for an order
// @route   PUT /api/admin/orders/:id/delivery-date
// @access  Private/Admin
export const setDeliveryDate = async (req, res) => {
  try {
    const { deliveryDate } = req.body;

    if (!deliveryDate) {
      return res.status(400).json({ success: false, message: 'Delivery date is required' });
    }

    if (!getDbStatus()) {
      const order = mockOrders.find(o => o._id === req.params.id || o.orderId === req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

      order.deliveryDate = new Date(deliveryDate);
      return res.json({ success: true, data: order });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.deliveryDate = new Date(deliveryDate);
    order.statusTimeline.push({
      status: order.orderStatus,
      note: `Custom delivery date set: ${new Date(deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`,
      updatedAt: new Date()
    });

    const updatedOrder = await order.save();
    if (orderStatus && ['Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Return Approved', 'Return Rejected', 'Pickup Scheduled', 'Refund Initiated', 'Returned'].includes(orderStatus)) {
      sendOrderStatusEmail(updatedOrder, updatedOrder.user?.email, orderStatus).catch((err) =>
        console.error('Status email error:', err.message)
      );
      if (orderStatus === 'Delivered') {
        sendOrderDeliveredWhatsApp(updatedOrder).catch((err) =>
          console.error('Delivered WhatsApp error:', err.message)
        );
      }
    }
    res.json({ success: true, data: updatedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Award pending coins for orders past return period (7 days after delivery)
// @route   POST /api/admin/orders/award-pending-coins
// @access  Private/Admin
export const awardPendingCoins = async (req, res) => {
  try {
    if (!getDbStatus()) {
      let awarded = 0;
      for (const order of mockOrders) {
        if (order.pendingCoins && !order.coinsAwarded && order.isDelivered && order.deliveredAt) {
          const returnPeriodEnd = new Date(order.deliveredAt);
          returnPeriodEnd.setDate(returnPeriodEnd.getDate() + 7);
          if (new Date() >= returnPeriodEnd) {
            const user = mockUsers.find(u => u._id === order.user);
            if (user) {
              user.ccCoins = (user.ccCoins || 0) + order.pendingCoins;
            }
            order.coinsEarned = order.pendingCoins;
            order.pendingCoins = 0;
            order.coinsAwarded = true;
            awarded++;
          }
        }
      }
      persistMockStore();
      return res.json({ success: true, message: `Awarded coins for ${awarded} orders` });
    }

    const orders = await Order.find({
      pendingCoins: { $gt: 0 },
      coinsAwarded: false,
      isDelivered: true,
      deliveredAt: { $ne: null }
    });

    let awardedCount = 0;
    const User = (await import('../models/User.js')).default;

    for (const order of orders) {
      const returnPeriodEnd = new Date(order.deliveredAt);
      returnPeriodEnd.setDate(returnPeriodEnd.getDate() + 7);

      if (new Date() >= returnPeriodEnd) {
        const user = await User.findById(order.user);
        if (user) {
          user.ccCoins = (user.ccCoins || 0) + order.pendingCoins;
          await user.save();
        }

        order.coinsEarned = order.pendingCoins;
        order.pendingCoins = 0;
        order.coinsAwarded = true;
        await order.save();
        awardedCount++;
      }
    }

    res.json({ success: true, message: `Awarded coins for ${awardedCount} orders` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all registered customers
// @route   GET /api/admin/customers
// @access  Private/Admin
export const getAllCustomers = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const customers = mockUsers.filter(u => u.role === 'customer').map(c => ({
        _id: c._id,
        name: c.name,
        email: c.email,
        phone: c.phone || '9812345678',
        createdAt: c.createdAt,
        totalOrders: 1,
        totalSpent: 699
      }));
      return res.json({ success: true, data: customers });
    }

    const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
    const userIds = customers.map(c => c._id);
    const orderAggregates = await Order.aggregate([
      { $match: { user: { $in: userIds }, orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: '$user',
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalPrice' }
        }
      }
    ]);

    const statsMap = {};
    orderAggregates.forEach(item => {
      statsMap[item._id.toString()] = item;
    });

    const customerList = customers.map(c => ({
      _id: c._id,
      name: c.name,
      email: c.email,
      phone: c.phone || 'N/A',
      createdAt: c.createdAt,
      totalOrders: statsMap[c._id.toString()]?.totalOrders || 0,
      totalSpent: Math.round(statsMap[c._id.toString()]?.totalSpent || 0)
    }));

    res.json({ success: true, data: customerList });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Method 2: CSV Bulk Product Import
// @route   POST /api/admin/products/import-csv
// @access  Private/Admin
export const importProductsCSV = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a CSV file' });
  }

  const results = [];
  const errors = [];
  const filePath = req.file.path;

  fs.createReadStream(filePath)
    .pipe(csvParser())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      let importedCount = 0;

      for (let i = 0; i < results.length; i++) {
        const row = results[i];
        try {
          const name = row.name || row.Name || row.product_name;
          const sellingPrice = Number(row.selling_price || row.sellingPrice || row.price);
          const supplierPrice = Number(row.supplier_price || row.supplierPrice || row.cost || 0);
          const category = row.category || row.Category || 'Fashion';
          const description = row.description || row.Description || `Premium ${name} sourced from top verified suppliers.`;
          const imageUrl = row.image || row.images || row.Image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
          const meeshoUrl = row.meesho_url || row.meeshoUrl || '';
          const mrp = Number(row.mrp) || Math.round(sellingPrice * 1.5);
          const sizes = row.sizes ? row.sizes.split(',').map(s => s.trim()) : ['Free Size'];
          const colors = row.colors ? row.colors.split(',').map(c => c.trim()) : ['Standard'];

          if (!name || isNaN(sellingPrice)) {
            errors.push(`Row ${i + 1}: Name and valid selling price required`);
            continue;
          }

          const slug = `${name.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-')}-${Math.floor(1000 + Math.random() * 9000)}`;

          const prodData = {
            name,
            slug,
            description,
            category,
            images: [imageUrl],
            supplierPrice,
            sellingPrice,
            mrp,
            estimatedProfit: sellingPrice - supplierPrice,
            meeshoUrl,
            sku: row.sku || `SKU-${Date.now().toString().slice(-4)}${i}`,
            stock: Number(row.stock) || 50,
            sizes,
            colors,
            createdAt: new Date().toISOString()
          };

          if (getDbStatus()) {
            await Product.create(prodData);
          } else {
            prodData._id = `prod_${Date.now()}_${i}`;
            mockProducts.unshift(prodData);
          }

          importedCount++;
        } catch (err) {
          errors.push(`Row ${i + 1}: ${err.message}`);
        }
      }

      try {
        fs.unlinkSync(filePath);
      } catch (e) {
        // ignore
      }

      res.json({
        success: true,
        message: `Successfully imported ${importedCount} products`,
        importedCount,
        errors
      });
    })
    .on('error', (error) => {
      res.status(500).json({ success: false, message: `Error parsing CSV: ${error.message}` });
    });
};

// @desc    Method 3: Meesho URL Import Assistant & Profit Calculator
// @route   POST /api/admin/products/meesho-assistant
// @access  Private/Admin
export const meeshoUrlAssistant = async (req, res) => {
  try {
    const { url, supplierPrice, targetProfitPercent } = req.body;

    if (!url) {
      return res.status(400).json({ success: false, message: 'Please provide a Meesho product URL' });
    }

    let extractedId = '';
    let slugHint = '';

    const matchP = url.match(/\/p\/([a-zA-Z0-9]+)/);
    if (matchP && matchP[1]) {
      extractedId = matchP[1];
    }

    const segments = url.split('/').filter(Boolean);
    const pIndex = segments.indexOf('p');
    if (pIndex > 0 && segments[pIndex - 1] !== 's') {
      slugHint = segments[pIndex - 1].replace(/-/g, ' ');
    }

    const cost = Number(supplierPrice) || 0;
    const margin = Number(targetProfitPercent) || 40;
    const recommendedSellingPrice = cost > 0 ? Math.round(cost * (1 + margin / 100)) : 0;
    const estimatedProfit = recommendedSellingPrice > 0 ? recommendedSellingPrice - cost : 0;

    res.json({
      success: true,
      data: {
        extractedId,
        suggestedTitle: slugHint ? slugHint.charAt(0).toUpperCase() + slugHint.slice(1) : '',
        supplierPrice: cost,
        recommendedSellingPrice,
        estimatedProfit,
        profitMarginPercent: margin,
        meeshoUrl: url,
        guidance: 'Autofill ready. Enter the product title, confirm supplier price, and adjust your target selling price.'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update COD extra charge setting
// @route   PUT /api/admin/settings/cod-charge
// @access  Private/Admin
export const updateCodCharge = async (req, res) => {
  try {
    const codCharge = Math.max(0, Number(req.body.codCharge || 0));
    if (!getDbStatus()) {
      const { setMockCodCharge } = await import('./orderController.js');
      setMockCodCharge(codCharge);
      return res.json({ success: true, data: { codCharge } });
    }
    const Setting = (await import('../models/Setting.js')).default;
    await Setting.findOneAndUpdate(
      { key: 'codCharge' },
      { value: codCharge },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: { codCharge } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
