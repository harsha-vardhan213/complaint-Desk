const User = require("../models/User");
const Complaint = require("../models/Complaint");
const Agent = require("../models/Agent");
const Feedback = require("../models/Feedback");

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (ADMIN)
const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a user's role or active status
// @route   PUT /api/admin/users/:id
// @access  Private (ADMIN)
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (role) {
      user.role = role;
      // Ensure an Agent profile exists if promoted to AGENT
      if (role === "AGENT") {
        const exists = await Agent.findOne({ user: user._id });
        if (!exists) await Agent.create({ user: user._id });
      }
    }
    if (typeof isActive === "boolean") {
      user.isActive = isActive;
    }

    await user.save();
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private (ADMIN)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    await user.deleteOne();
    res.json({ success: true, message: "User deleted" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system-wide analytics for admin dashboard
// @route   GET /api/admin/analytics
// @access  Private (ADMIN)
const getAnalytics = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: "USER" });
    const totalAgents = await User.countDocuments({ role: "AGENT" });
    const totalComplaints = await Complaint.countDocuments();

    const statusBreakdown = await Complaint.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const categoryBreakdown = await Complaint.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const avgResolutionTimeAgg = await Complaint.aggregate([
      { $match: { status: "RESOLVED", resolvedAt: { $ne: null } } },
      {
        $project: {
          resolutionTimeHrs: {
            $divide: [{ $subtract: ["$resolvedAt", "$createdAt"] }, 1000 * 60 * 60],
          },
        },
      },
      { $group: { _id: null, avgHours: { $avg: "$resolutionTimeHrs" } } },
    ]);

    const topAgents = await Agent.find()
      .populate("user", "name email")
      .sort({ resolvedCount: -1 })
      .limit(5);

    const feedbackStats = await Feedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: "$rating" }, totalFeedback: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalAgents,
        totalComplaints,
        statusBreakdown,
        categoryBreakdown,
        avgResolutionHours: avgResolutionTimeAgg[0]?.avgHours?.toFixed(2) || 0,
        topAgents,
        avgRating: feedbackStats[0]?.avgRating?.toFixed(2) || 0,
        totalFeedback: feedbackStats[0]?.totalFeedback || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, updateUser, deleteUser, getAnalytics };
