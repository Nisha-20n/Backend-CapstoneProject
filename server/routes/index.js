const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const auth = require('../controllers/authController');
const prod = require('../controllers/productController');
const cart = require('../controllers/cartController');
const order = require('../controllers/orderController');
const user = require('../controllers/userController');

const router = express.Router();

// ---- Auth ----
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', protect, auth.me);
router.put('/auth/profile', protect, auth.updateProfile);
router.post('/auth/addresses', protect, auth.addAddress);
router.delete('/auth/addresses/:id', protect, auth.deleteAddress);

// ---- Categories ----
router.get('/categories', prod.getCategories);
router.post('/categories', protect, authorize('admin'), prod.createCategory);
router.put('/categories/:id', protect, authorize('admin'), prod.updateCategory);
router.delete('/categories/:id', protect, authorize('admin'), prod.deleteCategory);

// ---- Products ----
router.get('/products', prod.getProducts);
router.get('/products/:id', prod.getProduct);
router.post('/products', protect, authorize('admin'), prod.createProduct);
router.put('/products/:id', protect, authorize('admin'), prod.updateProduct);
router.delete('/products/:id', protect, authorize('admin'), prod.deleteProduct);
router.post('/products/:id/reviews', protect, prod.addReview);

// ---- Cart ----
router.get('/cart', protect, cart.getCart);
router.post('/cart', protect, cart.addToCart);
router.put('/cart/:itemId', protect, cart.updateCartItem);
router.delete('/cart/:itemId', protect, cart.removeCartItem);

// ---- Wishlist ----
router.get('/wishlist', protect, cart.getWishlist);
router.post('/wishlist/:productId', protect, cart.toggleWishlist);

// ---- Orders ----
router.post('/orders', protect, order.createOrder);
router.get('/orders/mine', protect, order.myOrders);
router.get('/orders/stats/summary', protect, authorize('admin'), order.stats);
router.get('/orders', protect, authorize('admin'), order.allOrders);
router.get('/orders/:id', protect, order.getOrder);
router.put('/orders/:id/cancel', protect, order.cancelOrder);
router.put('/orders/:id/status', protect, authorize('admin'), order.updateStatus);

// ---- Users (admin) ----
router.get('/users', protect, authorize('admin'), user.getUsers);
router.put('/users/:id/toggle', protect, authorize('admin'), user.toggleUser);

module.exports = router;
