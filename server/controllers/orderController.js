const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_FEE = 49;
const TAX_RATE = 0.05;

const makeOrderNumber = () => 'SE' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 90 + 10);

// POST /api/orders  { addressId, paymentMethod, simulateFailure }
// Payment is MOCK ONLY - no real card data is ever collected.
exports.createOrder = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod = 'mock-card', simulateFailure = false } = req.body;

  const user = await User.findById(req.user._id);
  const address = user.addresses.id(addressId);
  if (!address) {
    res.status(400);
    throw new Error('Please select a valid delivery address');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }

  // Validate stock BEFORE creating the order and build price snapshots
  const items = [];
  let itemsTotal = 0;
  for (const ci of cart.items) {
    const p = await Product.findById(ci.product);
    if (!p || p.status !== 'active') {
      res.status(400);
      throw new Error('A product in your cart is no longer available');
    }
    if (ci.quantity > p.stock) {
      res.status(400);
      throw new Error(`Not enough stock for "${p.name}" (available: ${p.stock})`);
    }
    items.push({
      product: p._id,
      name: p.name,
      image: p.images[0] || '',
      price: p.price,
      quantity: ci.quantity,
      variant: ci.variant,
    });
    itemsTotal += p.price * ci.quantity;
  }

  const shipping = itemsTotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const tax = Math.round(itemsTotal * TAX_RATE);
  const total = itemsTotal + shipping + tax;

  // Mock payment result
  const paid = paymentMethod === 'cod' ? false : !simulateFailure;
  if (paymentMethod !== 'cod' && !paid) {
    // Payment failed: no order is created and stock is untouched
    return res.status(402).json({ message: 'Mock payment failed. Please try again.', paymentStatus: 'Failed' });
  }

  const order = await Order.create({
    user: req.user._id,
    orderNumber: makeOrderNumber(),
    items,
    addressSnapshot: {
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
    itemsTotal,
    shipping,
    tax,
    total,
    paymentMethod,
    paymentStatus: paid ? 'Paid' : 'Pending',
    orderStatus: 'Placed',
  });

  // Reduce stock and clear the cart
  for (const it of items) {
    await Product.updateOne({ _id: it.product }, { $inc: { stock: -it.quantity } });
  }
  cart.items = [];
  await cart.save();

  res.status(201).json(order);
});

// GET /api/orders/mine
exports.myOrders = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

// GET /api/orders/:id  (owner or admin)
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  const ownerId = order.user._id ? order.user._id.toString() : order.user.toString();
  if (ownerId !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Forbidden: this is not your order');
  }
  res.json(order);
});

// PUT /api/orders/:id/cancel  (owner, only while Placed/Confirmed)
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
    res.status(400);
    throw new Error('This order can no longer be cancelled');
  }
  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
  await order.save();
  for (const it of order.items) await Product.updateOne({ _id: it.product }, { $inc: { stock: it.quantity } });
  res.json(order);
});

// ---------- Admin ----------
// GET /api/orders  (admin)
exports.allOrders = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { orderStatus: req.query.status } : {};
  res.json(await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }));
});

// PUT /api/orders/:id/status  (admin)
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.orderStatus === 'Cancelled' || order.orderStatus === 'Delivered') {
    res.status(400);
    throw new Error(`Order is already ${order.orderStatus}`);
  }
  if (status === 'Cancelled') {
    for (const it of order.items) await Product.updateOne({ _id: it.product }, { $inc: { stock: it.quantity } });
    if (order.paymentStatus === 'Paid') order.paymentStatus = 'Refunded';
  }
  if (status === 'Delivered' && order.paymentMethod === 'cod') order.paymentStatus = 'Paid';
  order.orderStatus = status;
  await order.save();
  res.json(order);
});

// GET /api/orders/stats/summary  (admin)
exports.stats = asyncHandler(async (req, res) => {
  const [orders, products, customers] = await Promise.all([
    Order.find(),
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
  ]);
  const revenue = orders.filter((o) => o.orderStatus !== 'Cancelled').reduce((s, o) => s + o.total, 0);
  const byStatus = {};
  orders.forEach((o) => (byStatus[o.orderStatus] = (byStatus[o.orderStatus] || 0) + 1));
  const lowStock = await Product.find({ stock: { $lte: 5 } }).select('name stock').limit(8);
  res.json({ totalOrders: orders.length, revenue, products, customers, byStatus, lowStock });
});
