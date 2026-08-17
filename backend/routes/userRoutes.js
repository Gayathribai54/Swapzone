const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  getWishlist,
  addToWishlist,
  removeFromWishlist
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:id/profile', getUserProfile);

router.route('/wishlist')
  .get(protect, getWishlist);

router.route('/wishlist/:listingId')
  .post(protect, addToWishlist)
  .delete(protect, removeFromWishlist);

module.exports = router;
