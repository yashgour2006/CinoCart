import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  requestReturn,
  createRazorpayOrder,
  verifyRazorpayPayment,
  validateCouponEndpoint,
  getCodCharge
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/cod-charge', getCodCharge);

router.route('/')
  .post(protect, createOrder);

router.get('/myorders', protect, getMyOrders);
router.post('/validate-coupon', protect, validateCouponEndpoint);

router.post('/razorpay/create', protect, createRazorpayOrder);
router.post('/razorpay/verify', protect, verifyRazorpayPayment);

router.route('/:id')
  .get(protect, getOrderById);

router.put('/:id/cancel', protect, cancelOrder);
router.put('/:id/return', protect, requestReturn);

export default router;
