const express = require('express');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, authorizeRoles('USER'), async (_req, res, next) => {
  try {
    const agents = await User.find({ role: 'AGENT' }).select('_id name email');
    res.json(agents);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
