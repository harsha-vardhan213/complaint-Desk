const Feedback = require("../models/Feedback");
const Complaint = require("../models/Complaint");
const Agent = require("../models/Agent");

// @desc    Submit feedback for a resolved complaint
// @route   POST /api/feedback/:complaintId
// @access  Private (USER)
const submitFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    const complaint = await Complaint.findById(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to give feedback on this complaint" });
    }

    if (complaint.status !== "RESOLVED" && complaint.status !== "CLOSED") {
      return res.status(400).json({ success: false, message: "Feedback can only be given after resolution" });
    }

    const existing = await Feedback.findOne({ complaint: complaint._id });
    if (existing) {
      return res.status(400).json({ success: false, message: "Feedback already submitted for this complaint" });
    }

    const feedback = await Feedback.create({
      complaint: complaint._id,
      user: req.user._id,
      agent: complaint.agent,
      rating,
      comment,
    });

    // Update agent's average rating
    if (complaint.agent) {
      const agentFeedbacks = await Feedback.find({ agent: complaint.agent });
      const avg =
        agentFeedbacks.reduce((sum, f) => sum + f.rating, 0) / agentFeedbacks.length;

      await Agent.findOneAndUpdate(
        { user: complaint.agent },
        { averageRating: avg.toFixed(2) }
      );
    }

    res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all feedback (admin) or agent's own feedback
// @route   GET /api/feedback
// @access  Private (ADMIN, AGENT)
const getFeedback = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === "AGENT") {
      filter.agent = req.user._id;
    }

    const feedback = await Feedback.find(filter)
      .populate("user", "name email")
      .populate("agent", "name email")
      .populate("complaint", "title category")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: feedback.length, data: feedback });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitFeedback, getFeedback };
