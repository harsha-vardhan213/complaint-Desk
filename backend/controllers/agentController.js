const Agent = require("../models/Agent");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");

// @desc    Get all agents (with populated user info)
// @route   GET /api/agents
// @access  Private (ADMIN)
const getAgents = async (req, res, next) => {
  try {
    const agents = await Agent.find()
      .populate("user", "name email phone isActive")
      .populate("assignedComplaints", "title status");

    res.json({ success: true, count: agents.length, data: agents });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign an agent to a complaint
// @route   PUT /api/agents/assign/:complaintId
// @access  Private (ADMIN)
const assignAgent = async (req, res, next) => {
  try {
    const { agentUserId } = req.body;

    const complaint = await Complaint.findById(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    const agentUser = await User.findOne({ _id: agentUserId, role: "AGENT" });
    if (!agentUser) {
      return res.status(404).json({ success: false, message: "Agent not found" });
    }

    let agentProfile = await Agent.findOne({ user: agentUserId });
    if (!agentProfile) {
      agentProfile = await Agent.create({ user: agentUserId });
    }

    complaint.agent = agentUserId;
    complaint.status = "ASSIGNED";
    complaint.statusHistory.push({ status: "ASSIGNED", changedBy: req.user._id });
    await complaint.save();

    agentProfile.assignedComplaints.push(complaint._id);
    agentProfile.activeCount += 1;
    await agentProfile.save();

    const populatedComplaint = await Complaint.findById(complaint._id).populate("user", "name email");
    sendEmail({
      to: agentUser.email,
      subject: "New Complaint Assigned",
      html: `<p>You have been assigned a new complaint: "${complaint.title}".</p>`,
    });
    sendEmail({
      to: populatedComplaint.user.email,
      subject: "Agent Assigned to Your Complaint",
      html: `<p>Agent ${agentUser.name} has been assigned to your complaint "${complaint.title}".</p>`,
    });

    res.json({ success: true, data: complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Get agent's own performance stats
// @route   GET /api/agents/me/stats
// @access  Private (AGENT)
const getMyStats = async (req, res, next) => {
  try {
    const agentProfile = await Agent.findOne({ user: req.user._id }).populate(
      "assignedComplaints",
      "title status createdAt"
    );

    if (!agentProfile) {
      return res.status(404).json({ success: false, message: "Agent profile not found" });
    }

    res.json({ success: true, data: agentProfile });
  } catch (error) {
    next(error);
  }
};

// @desc    Reassign / unassign agent from a complaint
// @route   PUT /api/agents/unassign/:complaintId
// @access  Private (ADMIN)
const unassignAgent = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (complaint.agent) {
      await Agent.findOneAndUpdate(
        { user: complaint.agent },
        { $pull: { assignedComplaints: complaint._id }, $inc: { activeCount: -1 } }
      );
    }

    complaint.agent = null;
    complaint.status = "PENDING";
    complaint.statusHistory.push({ status: "PENDING", changedBy: req.user._id });
    await complaint.save();

    res.json({ success: true, data: complaint });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAgents, assignAgent, getMyStats, unassignAgent };
