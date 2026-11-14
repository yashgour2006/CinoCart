import express from 'express';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Upload single image (Protected Admin)
// @route   POST /api/upload
// @access  Private/Admin
router.post('/', protect, admin, uploadImage.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please select an image file to upload' });
  }

  // Normalize forward slash path for URL
  const normalizedPath = `/${req.file.path.replace(/\\/g, '/')}`;
  res.json({
    success: true,
    message: 'Image uploaded successfully',
    url: normalizedPath
  });
});

// @desc    Upload multiple images (Protected Admin)
// @route   POST /api/upload/multiple
// @access  Private/Admin
router.post('/multiple', protect, admin, uploadImage.array('images', 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ success: false, message: 'Please select images to upload' });
  }

  const urls = req.files.map(file => `/${file.path.replace(/\\/g, '/')}`);
  res.json({
    success: true,
    message: `${urls.length} images uploaded successfully`,
    urls
  });
});

export default router;
