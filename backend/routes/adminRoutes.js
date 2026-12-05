import express from 'express';
import {
  getDashboardStats,
  getAnalyticsCharts,
  getAllOrders,
  updateOrderStatus,
  setDeliveryDate,
  awardPendingCoins,
  getAllCustomers,
  updateCodCharge,
  importProductsCSV,
  meeshoUrlAssistant
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { uploadCSV } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All routes here are protected and admin only
router.use(protect, admin);

router.get('/dashboard/stats', getDashboardStats);
router.get('/analytics', getAnalyticsCharts);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/delivery-date', setDeliveryDate);
router.post('/orders/award-pending-coins', awardPendingCoins);
router.get('/customers', getAllCustomers);
router.put('/settings/cod-charge', updateCodCharge);

// Meesho dropshipping import assistants
router.post('/products/import-csv', uploadCSV.single('file'), importProductsCSV);
router.post('/products/meesho-assistant', meeshoUrlAssistant);

export default router;
