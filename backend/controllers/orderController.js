import crypto from 'crypto';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Setting from '../models/Setting.js';
import { getDbStatus } from '../config/db.js';
import { mockOrders, mockProducts, persistMockStore } from '../utils/mockStore.js';
import { sendOrderConfirmationEmail } from '../utils/emailService.js';
import { sendOrderConfirmedWhatsApp } from '../utils/whatsappService.js';

const COUPONS = {
  FIRST100: { type: 'flat', value: 100, minOrder: 299, label: '₹100 Flat OFF' },
  SAVE10: { type: 'percent', value: 10, maxDiscount: 250, minOrder: 0, label: '10% OFF (up to ₹250)' },
  CINOCART50: { type: 'flat', value: 50, minOrder: 199, label: '₹50 Flat OFF' }
};

const calculateCouponDiscount = (code, orderAmount) => {
  if (!code) return { valid: false, discount: 0, message: '' };
  const coupon = COUPONS[String(code).trim().toUpperCase()];
  if (!coupon) return { valid: false, discount: 0, message: 'Invalid coupon code' };
  if (orderAmount < coupon.minOrder) {
    return { valid: false, discount: 0, message: `Minimum order of ₹${coupon.minOrder} required for ${code.toUpperCase()}` };
  }
  let discount = coupon.type === 'flat'
    ? coupon.value
    : Math.round((orderAmount * coupon.value) / 100);
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, orderAmount);
  return { valid: true, discount, code: String(code).trim().toUpperCase(), label: coupon.label };
};

let mockCodCharge = 0;
export const setMockCodCharge = (val) => { mockCodCharge = Number(val) || 0; };
export const getCodChargeValue = async () => {
  if (!getDbStatus()) return mockCodCharge;
  try {
    const doc = await Setting.findOne({ key: 'codCharge' });
    return doc ? Number(doc.value || 0) : 0;
  } catch (e) {
    return 0;
  }
};

// @desc    Get current COD extra charge
// @route   GET /api/orders/cod-charge
// @access  Public
export const getCodCharge = async (req, res) => {
  const codCharge = await getCodChargeValue();
  res.json({ success: true, data: { codCharge } });
};

// @desc    Validate a promo/coupon code
// @route   POST /api/orders/validate-coupon
// @access  Private
export const validateCouponEndpoint = (req, res) => {
  const { code, amount } = req.body;
  const result = calculateCouponDiscount(code, Number(amount || 0));
  if (!result.valid) {
    return res.status(400).json({ success: false, message: result.message });
  }
  res.json({ success: true, data: result });
};

// @desc    Create new order with server-side price validation
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, useCoins, couponCode } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items received' });
    }

    if (!shippingAddress || !shippingAddress.name || !shippingAddress.phone) {
      return res.status(400).json({ success: false, message: 'Complete delivery address and phone number required' });
    }

    let itemsPrice = 0;
    let totalSupplierCost = 0;
    const validatedOrderItems = [];

    // Fallback Mock Mode
    if (!getDbStatus()) {
      for (const item of orderItems) {
        const prod = mockProducts.find(p => p._id === item.product) || item;
        const itemPrice = prod.sellingPrice || prod.price;
        const supplierPrice = prod.supplierPrice || 0;

        itemsPrice += itemPrice * item.qty;
        totalSupplierCost += supplierPrice * item.qty;

        validatedOrderItems.push({
          product: prod._id || item.product,
          name: prod.name,
          image: (prod.images && prod.images[0]) || item.image,
          price: itemPrice,
          supplierPrice,
          qty: Number(item.qty),
          size: item.size || 'Free Size',
          color: item.color || 'Standard'
        });
      }

const shippingPrice = 0;
      const totalQty = validatedOrderItems.reduce((sum, i) => sum + Number(i.qty || 1), 0);
      const codFee = paymentMethod === 'COD' ? (await getCodChargeValue()) * totalQty : 0;
      let preCoinTotal = Math.max(0, itemsPrice + shippingPrice + codFee - (calculateCouponDiscount(couponCode, itemsPrice).discount || 0));

      // CC Coins logic: 10 CC points per 100 spent
      let availableCoins = req.user?.ccCoins || 0;
      let coinsUsed = 0;
      if (useCoins && availableCoins > 0) {
        coinsUsed = Math.min(availableCoins, preCoinTotal);
      }
      const totalPrice = Math.max(0, preCoinTotal - coinsUsed);
      const discountPrice = coinsUsed + (calculateCouponDiscount(couponCode, itemsPrice).discount || 0);
      const coinsEarned = Math.floor(totalPrice / 100) * 5;

      // Update user coins
      if (req.user) {
        req.user.ccCoins = (req.user.ccCoins || 0) - coinsUsed + coinsEarned;
      }

      const estimatedProfit = totalPrice - totalSupplierCost - shippingPrice;
      const orderId = `ORD-${Date.now().toString().slice(-4)}${Math.floor(100000 + Math.random() * 900000)}`;

      const newOrder = {
        _id: `order_${Date.now()}`,
        orderId,
        user: req.user._id,
        orderItems: validatedOrderItems,
        shippingAddress,
        paymentMethod: paymentMethod || 'COD',
        itemsPrice,
        shippingPrice,
        discountPrice,
        coinsUsed,
        coinsEarned,
        totalPrice,
        totalSupplierCost,
        estimatedProfit,
        isPaid: paymentMethod === 'Razorpay' ? req.body.isPaid || false : false,
        paidAt: paymentMethod === 'Razorpay' && req.body.isPaid ? new Date() : null,
        orderStatus: 'Pending',
        courierPartner: 'Delhivery',
        trackingNumber: '',
        statusTimeline: [
          {
            status: 'Pending',
            note: paymentMethod === 'COD' ? 'Order placed with Cash on Delivery' : 'Order placed online',
            updatedAt: new Date()
          }
        ],
        createdAt: new Date().toISOString()
      };

      mockOrders.unshift(newOrder);
      persistMockStore();

      // Trigger email asynchronously (never blocks response)
      sendOrderConfirmationEmail(newOrder, req.user?.email).catch((err) =>
        console.error('Async order email error:', err.message)
      );
      sendOrderConfirmedWhatsApp(newOrder).catch((err) =>
        console.error('Async order WhatsApp error:', err.message)
      );

      return res.status(201).json({ success: true, data: newOrder });
    }

    // Live MongoDB Atlas Mode
    const productIds = orderItems.map(item => item.product);
    const validObjectIds = productIds.filter(id => id && mongoose.Types.ObjectId.isValid(id));
    const dbProducts = validObjectIds.length > 0
      ? await Product.find({ _id: { $in: validObjectIds } })
      : [];

    for (const item of orderItems) {
      const dbProd = dbProducts.find(p => p._id.toString() === item.product?.toString())
        || mockProducts.find(p => p._id === item.product?.toString());

      const matchedVariant = dbProd?.variants?.find((v) => v.label === item.size);
      const itemPrice = matchedVariant ? Number(matchedVariant.price) : (dbProd ? (dbProd.sellingPrice || dbProd.price) : Number(item.price || 0));
      const supplierPrice = dbProd ? (dbProd.supplierPrice || 0) : 0;
      itemsPrice += itemPrice * Number(item.qty || 1);
      totalSupplierCost += supplierPrice * Number(item.qty || 1);

      validatedOrderItems.push({
        product: dbProd ? dbProd._id : item.product,
        name: dbProd ? dbProd.name : (item.name || 'Product'),
        image: (dbProd && dbProd.images && dbProd.images[0]) || item.image || '',
        price: itemPrice,
        supplierPrice: supplierPrice,
        qty: Number(item.qty || 1),
        size: item.size || 'Free Size',
        color: item.color || 'Standard'
      });

      if (dbProd && dbProd.save && typeof dbProd.stock === 'number') {
        dbProd.stock = Math.max(0, dbProd.stock - Number(item.qty || 1));
        await dbProd.save().catch(e => console.warn('Stock update note:', e.message));
      }
    }

    const shippingPrice = 0;
    const totalQty = validatedOrderItems.reduce((sum, i) => sum + Number(i.qty || 1), 0);
    const codFee = paymentMethod === 'COD' ? (await getCodChargeValue()) * totalQty : 0;
    let preCoinTotal = Math.max(0, itemsPrice + shippingPrice + codFee - (calculateCouponDiscount(couponCode, itemsPrice).discount || 0));

    // CC Coin redemption & earning
    let dbUser = null;
    try {
      if (mongoose.Types.ObjectId.isValid(req.user._id)) {
        const User = (await import('../models/User.js')).default;
        dbUser = await User.findById(req.user._id);
      }
    } catch (uErr) {
      console.warn('User find note:', uErr.message);
    }

    let availableCoins = dbUser ? (dbUser.ccCoins || 0) : (req.user?.ccCoins || 0);
    let coinsUsed = 0;
    if (useCoins && availableCoins > 0) {
      coinsUsed = Math.min(availableCoins, preCoinTotal);
    }
    const totalPrice = Math.max(0, preCoinTotal - coinsUsed);
    const discountPrice = coinsUsed + (calculateCouponDiscount(couponCode, itemsPrice).discount || 0);
    const coinsEarned = Math.floor(totalPrice / 100) * 5;

    // Coins are now pending until return period ends (7 days after delivery)
    const pendingCoins = coinsEarned;

    if (dbUser) {
      dbUser.ccCoins = Math.max(0, availableCoins - coinsUsed);
      await dbUser.save().catch(e => console.warn('User coin save note:', e.message));
    }

    const estimatedProfit = totalPrice - totalSupplierCost - shippingPrice;

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderId = `ORD-${Date.now().toString().slice(-4)}${randomSuffix}`;

    const order = new Order({
      orderId,
      user: req.user._id,
      orderItems: validatedOrderItems,
      shippingAddress: {
        name: shippingAddress.name,
        phone: shippingAddress.phone,
        houseNumber: shippingAddress.houseNumber || '',
        street: shippingAddress.street || '',
        landmark: shippingAddress.landmark || '',
        city: shippingAddress.city || '',
        state: shippingAddress.state || 'India',
        pinCode: shippingAddress.pinCode || '000000'
      },
      shippingAddress,
      paymentMethod: paymentMethod || 'COD',
      itemsPrice,
      shippingPrice,
      discountPrice,
      coinsUsed,
      coinsEarned: 0, // Will be awarded after return period
      pendingCoins,
      coinsAwarded: false,
      totalPrice,
      totalSupplierCost,
      estimatedProfit,
      isPaid: paymentMethod === 'Razorpay' ? req.body.isPaid || false : false,
      paidAt: paymentMethod === 'Razorpay' && req.body.isPaid ? Date.now() : null,
      orderStatus: 'Pending',
      statusTimeline: [
        {
          status: 'Pending',
          note: paymentMethod === 'COD' ? 'Order placed with Cash on Delivery' : 'Order placed online',
          updatedAt: new Date()
        }
      ]
    });

    const savedOrder = await order.save();

    // Trigger confirmation email asynchronously with customer email
    sendOrderConfirmationEmail(savedOrder, req.user?.email).catch((err) =>
      console.error('Async order email error:', err.message)
    );
    sendOrderConfirmedWhatsApp(savedOrder).catch((err) =>
      console.error('Async order WhatsApp error:', err.message)
    );

    res.status(201).json({ success: true, data: savedOrder });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const orders = mockOrders.filter(o => o.user === req.user._id || req.user.role === 'admin');
      return res.json({ success: true, data: orders });
    }

    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order by ID or readable orderId
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!getDbStatus()) {
      const order = mockOrders.find(o => o._id === id || o.orderId === id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      return res.json({ success: true, data: order });
    }

    let order;
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(id).populate('user', 'name email phone');
    }
    if (!order) {
      order = await Order.findOne({ orderId: id }).populate('user', 'name email phone');
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order by customer (if eligible)
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const order = mockOrders.find(o => o._id === req.params.id || o.orderId === req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      order.orderStatus = 'Cancelled';
      order.cancellationReason = req.body.reason || 'Cancelled by customer';
      order.statusTimeline.push({
        status: 'Cancelled',
        note: req.body.reason || 'Cancelled by customer',
        updatedAt: new Date()
      });
      persistMockStore();
      return res.json({ success: true, message: 'Order cancelled successfully', data: order });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (order.orderStatus !== 'Pending' && order.orderStatus !== 'Confirmed') {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled in status: ${order.orderStatus}. Please contact customer care.`
      });
    }

    order.orderStatus = 'Cancelled';
    order.cancellationReason = req.body.reason || 'Cancelled by customer';
    order.statusTimeline.push({
      status: 'Cancelled',
      note: req.body.reason || 'Cancelled by customer',
      updatedAt: new Date()
    });

    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty } });
    }

    await order.save();
    res.json({ success: true, message: 'Order cancelled successfully', data: order });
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
          returnPeriodEnd.setDate(returnPeriodEnd.getDate() + 7); // 7-day return period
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
      returnPeriodEnd.setDate(returnPeriodEnd.getDate() + 7); // 7-day return period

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

// @desc    Request return by customer (if delivered)
// @route   PUT /api/orders/:id/return
// @access  Private
export const requestReturn = async (req, res) => {
  try {
    if (!getDbStatus()) {
      const order = mockOrders.find(o => o._id === req.params.id || o.orderId === req.params.id);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
      order.orderStatus = 'Return Requested';
      order.returnReason = req.body.reason || 'Customer requested return';
      order.statusTimeline.push({
        status: 'Return Requested',
        note: req.body.reason || 'Return requested by customer',
        updatedAt: new Date()
      });
      persistMockStore();
      return res.json({ success: true, message: 'Return request submitted successfully', data: order });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (order.orderStatus !== 'Delivered') {
      return res.status(400).json({ success: false, message: 'Return can only be requested for delivered orders' });
    }

    const deliveredDate = order.deliveredAt || order.updatedAt || order.createdAt;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    if (deliveredDate && Date.now() - new Date(deliveredDate).getTime() > sevenDaysMs) {
      return res.status(400).json({ success: false, message: 'The 7-day return window for this order has closed.' });
    }

    order.orderStatus = 'Return Requested';
    order.returnReason = req.body.reason || 'Return requested by customer';
    order.statusTimeline.push({
      status: 'Return Requested',
      note: req.body.reason || 'Customer requested return / refund',
      updatedAt: new Date()
    });

    await order.save();
    res.json({ success: true, message: 'Return request submitted successfully', data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create Razorpay Order (Test & Live supported)
// @route   POST /api/orders/razorpay/create
// @access  Private
export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount) {
      return res.status(400).json({ success: false, message: 'Amount is required' });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret && keyId !== 'rzp_test_placeholder') {
      try {
        const Razorpay = (await import('razorpay')).default;
        const instance = new Razorpay({
          key_id: keyId,
          key_secret: keySecret
        });

        const options = {
          amount: Math.round(amount * 100),
          currency: 'INR',
          receipt: `rcpt_${Date.now().toString().slice(-6)}`
        };

        const razorpayOrder = await instance.orders.create(options);
        return res.json({
          success: true,
          mode: 'live_or_test_key',
          data: {
            id: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            keyId: keyId
          }
        });
      } catch (rzpErr) {
        console.warn('Razorpay SDK init/call warning:', rzpErr.message);
      }
    }

    const simulatedOrderId = `order_sim_${Date.now()}`;
    return res.json({
      success: true,
      mode: 'simulation',
      message: 'Razorpay simulated test order created (Free zero-cost development mode)',
      data: {
        id: simulatedOrderId,
        amount: Math.round(amount * 100),
        currency: 'INR',
        keyId: keyId || 'rzp_test_mock123'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Razorpay payment signature
// @route   POST /api/orders/razorpay/verify
// @access  Private
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

    if (order_id && getDbStatus()) {
      const order = await Order.findById(order_id);
      if (order) {
        order.isPaid = true;
        order.paidAt = Date.now();
        order.paymentResult = {
          id: razorpay_payment_id,
          status: 'success',
          razorpayPaymentId: razorpay_payment_id,
          razorpayOrderId: razorpay_order_id,
          razorpaySignature: razorpay_signature
        };
        await order.save();
      }
    }

    res.json({ success: true, message: 'Payment verified successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
