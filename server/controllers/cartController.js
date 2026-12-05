const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { asyncHandler } = require('../utils/helpers');

const getOrCreateCart = async (userId) => (await Cart.findOne({ user: userId })) || (await Cart.create({ user: userId, items: [] }));

const populated = (userId) => Cart.findOne({ user: userId }).populate('items.product', 'name price images stock status');

// GET /api/cart
exports.getCart = asyncHandler(async (req, res) => {
  await getOrCreateCart(req.user._id);
  res.json(await populated(req.user._id));
});

// POST /api/cart  { productId, quantity, variant }
exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variant = '' } = req.body;
  const qty = parseInt(quantity);
  if (!productId || !(qty > 0)) {
    res.status(400);
    throw new Error('Valid productId and quantity are required');
  }
  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') {
    res.status(404);
    throw new Error('Product not available');
  }
  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.product.toString() === productId && i.variant === variant);
  const newQty = (existing ? existing.quantity : 0) + qty;
  if (newQty > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} item(s) in stock`);
  }
  if (existing) existing.quantity = newQty;
  else cart.items.push({ product: productId, quantity: qty, variant });
  await cart.save();
  res.status(201).json(await populated(req.user._id));
});

// PUT /api/cart/:itemId  { quantity }
exports.updateCartItem = asyncHandler(async (req, res) => {
  const qty = parseInt(req.body.quantity);
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Cart item not found');
  }
  if (!(qty > 0)) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }
  const product = await Product.findById(item.product);
  if (!product || qty > product.stock) {
    res.status(400);
    throw new Error(`Only ${product ? product.stock : 0} item(s) in stock`);
  }
  item.quantity = qty;
  await cart.save();
  res.json(await populated(req.user._id));
});

// DELETE /api/cart/:itemId
exports.removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
  await cart.save();
  res.json(await populated(req.user._id));
});

// ---------- Wishlist ----------
// GET /api/wishlist
exports.getWishlist = asyncHandler(async (req, res) => {
  const w = (await Wishlist.findOne({ user: req.user._id })) || (await Wishlist.create({ user: req.user._id, products: [] }));
  res.json(await Wishlist.findById(w._id).populate('products', 'name price images stock'));
});

// POST /api/wishlist/:productId  (toggle)
exports.toggleWishlist = asyncHandler(async (req, res) => {
  const w = (await Wishlist.findOne({ user: req.user._id })) || (await Wishlist.create({ user: req.user._id, products: [] }));
  const id = req.params.productId;
  const has = w.products.some((p) => p.toString() === id);
  w.products = has ? w.products.filter((p) => p.toString() !== id) : [...w.products, id];
  await w.save();
  res.json(await Wishlist.findById(w._id).populate('products', 'name price images stock'));
});
