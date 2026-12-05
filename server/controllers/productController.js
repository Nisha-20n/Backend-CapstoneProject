const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Order = require('../models/Order');
const { asyncHandler, slugify } = require('../utils/helpers');

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=&page=&limit=
exports.getProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort, inStock } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 12, 50);

  const filter = { status: 'active' };
  if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) {
    const cat = await Category.findOne({ slug: category });
    filter.category = cat ? cat._id : null;
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (inStock === 'true') filter.stock = { $gt: 0 };

  const sortMap = {
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    newest: { createdAt: -1 },
    rating: { ratingAvg: -1 },
  };

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sortMap[sort] || { createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ products, page, pages: Math.ceil(total / limit), total });
});

// GET /api/products/:id
exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const reviews = await Review.find({ product: product._id }).populate('user', 'name').sort({ createdAt: -1 });
  res.json({ product, reviews });
});

// POST /api/products (admin)
exports.createProduct = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (typeof body.images === 'string') body.images = body.images.split(',').map((s) => s.trim()).filter(Boolean);
  if (typeof body.variants === 'string') body.variants = body.variants.split(',').map((s) => s.trim()).filter(Boolean);
  const product = await Product.create(body);
  res.status(201).json(product);
});

// PUT /api/products/:id (admin)
exports.updateProduct = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (typeof body.images === 'string') body.images = body.images.split(',').map((s) => s.trim()).filter(Boolean);
  if (typeof body.variants === 'string') body.variants = body.variants.split(',').map((s) => s.trim()).filter(Boolean);
  const product = await Product.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true });
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

// DELETE /api/products/:id (admin)
exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json({ message: 'Product deleted' });
});

// POST /api/products/:id/reviews (only customers who received the product)
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const bought = await Order.findOne({
    user: req.user._id,
    orderStatus: 'Delivered',
    'items.product': product._id,
  });
  if (!bought) {
    res.status(403);
    throw new Error('You can review a product only after it is delivered to you');
  }
  await Review.findOneAndUpdate(
    { user: req.user._id, product: product._id },
    { rating: Number(rating), comment },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  product.ratingAvg = stats[0] ? Math.round(stats[0].avg * 10) / 10 : 0;
  product.ratingCount = stats[0] ? stats[0].count : 0;
  await product.save();
  res.status(201).json({ message: 'Review saved' });
});

// ---------- Categories ----------
// GET /api/categories
exports.getCategories = asyncHandler(async (req, res) => {
  res.json(await Category.find().sort({ name: 1 }));
});

// POST /api/categories (admin)
exports.createCategory = asyncHandler(async (req, res) => {
  if (!req.body.name) {
    res.status(400);
    throw new Error('Category name is required');
  }
  const cat = await Category.create({ name: req.body.name, slug: slugify(req.body.name) });
  res.status(201).json(cat);
});

// PUT /api/categories/:id (admin)
exports.updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findByIdAndUpdate(
    req.params.id,
    { name: req.body.name, slug: slugify(req.body.name) },
    { new: true, runValidators: true }
  );
  if (!cat) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.json(cat);
});

// DELETE /api/categories/:id (admin)
exports.deleteCategory = asyncHandler(async (req, res) => {
  const used = await Product.countDocuments({ category: req.params.id });
  if (used > 0) {
    res.status(400);
    throw new Error('Cannot delete a category that still has products');
  }
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Category deleted' });
});
