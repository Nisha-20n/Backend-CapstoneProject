const User = require('../models/User');
const { asyncHandler } = require('../utils/helpers');

// GET /api/users  (admin)
exports.getUsers = asyncHandler(async (req, res) => {
  res.json(await User.find().select('-addresses').sort({ createdAt: -1 }));
});

// PUT /api/users/:id/toggle  (admin) - activate / deactivate
exports.toggleUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot deactivate your own account');
  }
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ _id: user._id, isActive: user.isActive });
});
