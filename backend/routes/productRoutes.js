import express from 'express';
import {
  getProducts,
  getProductByIdOrSlug,
  getCuratedSections,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getProducts)
  .post(protect, admin, createProduct);

router.get('/curated/sections', getCuratedSections);

router.route('/:identifier')
  .get(getProductByIdOrSlug)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

router.get('/:id/related', getRelatedProducts);
router.post('/:id/reviews', protect, createProductReview);

export default router;
