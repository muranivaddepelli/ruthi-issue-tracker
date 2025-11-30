const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const User = require('../models/User');

router.get('/', auth, roles('Admin'), async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { next(err); }
});

router.patch('/:id/role', auth, roles('Admin'), async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['Admin','Developer','User'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    res.json(user);
  } catch (err) { next(err); }
});

module.exports = router;
