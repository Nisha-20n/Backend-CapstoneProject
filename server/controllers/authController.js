const User = require('../models/User');
const { signToken, asyncHandler } = require('../utils/helpers');

const userPayload = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, addresses: u.addresses });

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409);
    throw new Error('Email is already registered');
  }
  // role is ALWAYS customer on public registration (no privilege escalation)
  const user = await User.create({ name, email, password, role: 'customer' });
  res.status(201).json({ token: signToken(user._id), user: userPayload(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }
  if (!user.isActive) {
    res.status(403);
    throw new Error('Account is deactivated');
  }
  res.json({ token: signToken(user._id), user: userPayload(user) });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: userPayload(req.user) });
});

// PUT /api/auth/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (req.body.name) user.name = req.body.name;
  if (req.body.newPassword) {
    if (!req.body.currentPassword || !(await user.matchPassword(req.body.currentPassword))) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }
    if (req.body.newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }
    user.password = req.body.newPassword;
  }
  await user.save();
  res.json({ user: userPayload(user) });
});

// POST /api/auth/addresses
exports.addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ addresses: user.addresses });
});

// DELETE /api/auth/addresses/:id
exports.deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.id);
  await user.save();
  res.json({ addresses: user.addresses });
});
