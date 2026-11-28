import express from 'express';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Upload single image (Protected Admin)
// @route   POST /api/upload
// @access  Private/Admin
router.post('/', protect, admin, (req, res) => {
  uploadImage.single('image')(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload' });
    }

    // Cloudinary returns the URL in req.file.path
    const imageUrl = req.file.path;
    res.json({
      success: true,
      message: 'Image uploaded successfully',
      url: imageUrl
    });
  });
});

// @desc    Upload multiple images (Protected Admin)
// @route   POST /api/upload/multiple
// @access  Private/Admin
router.post('/multiple', protect, admin, (req, res) => {
  uploadImage.array('images', 5)(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select images to upload' });
    }

    const urls = req.files.map(file => file.path);
    res.json({
      success: true,
      message: `${urls.length} images uploaded successfully`,
      urls
    });
  });
});

export default router;
