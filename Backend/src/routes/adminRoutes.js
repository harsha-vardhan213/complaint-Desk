const express = require('express');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, authorizeRoles('ADMIN'), async (_req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'USER' });
    const totalAgents = await User.countDocuments({ role: 'AGENT' });
    const totalComplaints = await Complaint.countDocuments();
    const openComplaints = await Complaint.countDocuments({ status: 'OPEN' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'RESOLVED' });
    res.json({ totalUsers, totalAgents, totalComplaints, openComplaints, resolvedComplaints });
  } catch (error) {
    next(error);
  }
});

router.get('/agents', protect, authorizeRoles('ADMIN'), async (_req, res, next) => {
  try {
    const agents = await User.find({ role: 'AGENT' }).select('-password');
    res.json(agents);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
