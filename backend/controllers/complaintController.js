const Complaint = require("../models/Complaint");
const Agent = require("../models/Agent");
const sendEmail = require("../utils/sendEmail");

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (USER)
const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority, attachments } = req.body;

    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority,
      attachments,
      user: req.user._id,
      statusHistory: [{ status: "PENDING", changedBy: req.user._id }],
    });

    res.status(201).json({ success: true, data: complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints (role-aware: user sees own, agent sees assigned, admin sees all)
// @route   GET /api/complaints
// @access  Private
const getComplaints = async (req, res, next) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (req.user.role === "USER") {
      filter.user = req.user._id;
    } else if (req.user.role === "AGENT") {
      filter.agent = req.user._id;
    }
    // ADMIN sees all complaints (no filter added)

    if (status) filter.status = status;
    if (category) filter.category = category;

    const complaints = await Complaint.find(filter)
      .populate("user", "name email phone")
      .populate("agent", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Complaint.countDocuments(filter);

    res.json({
      success: true,
      count: complaints.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("agent", "name email")
      .populate("messages.sender", "name role");

    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    // Access control: users can only view their own; agents only assigned
    if (
      req.user.role === "USER" &&
      complaint.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: "Not authorized to view this complaint" });
    }
    if (
      req.user.role === "AGENT" &&
      (!complaint.agent || complaint.agent._id.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: "Not authorized to view this complaint" });
    }

    res.json({ success: true, data: complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status (agent/admin)
// @route   PUT /api/complaints/:id/status
// @access  Private (AGENT, ADMIN)
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ["PENDING", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "REJECTED", "CLOSED"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    if (
      req.user.role === "AGENT" &&
      (!complaint.agent || complaint.agent.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: "Not authorized to update this complaint" });
    }

    complaint.status = status;
    complaint.statusHistory.push({ status, changedBy: req.user._id });
    if (status === "RESOLVED") {
      complaint.resolvedAt = new Date();
      if (complaint.agent) {
        await Agent.findOneAndUpdate(
          { user: complaint.agent },
          { $inc: { resolvedCount: 1, activeCount: -1 } }
        );
      }
    }

    await complaint.save();

    const populated = await Complaint.findById(complaint._id).populate("user", "name email");
    sendEmail({
      to: populated.user.email,
      subject: `Complaint Status Updated: ${status}`,
      html: `<p>Your complaint "${populated.title}" status has been updated to <b>${status}</b>.</p>`,
    });

    res.json({ success: true, data: complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a chat message to a complaint
// @route   POST /api/complaints/:id/messages
// @access  Private (USER owner, AGENT assigned, ADMIN)
const addMessage = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: "Message text is required" });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    const isOwner = complaint.user.toString() === req.user._id.toString();
    const isAssignedAgent = complaint.agent && complaint.agent.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAssignedAgent && !isAdmin) {
      return res.status(403).json({ success: false, message: "Not authorized to message on this complaint" });
    }

    complaint.messages.push({
      sender: req.user._id,
      senderRole: req.user.role,
      text,
    });

    await complaint.save();

    res.status(201).json({ success: true, data: complaint.messages });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a complaint (owner before assignment, or admin)
// @route   DELETE /api/complaints/:id
// @access  Private
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: "Complaint not found" });
    }

    const isOwner = complaint.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this complaint" });
    }

    if (isOwner && complaint.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a complaint that has already been assigned/processed",
      });
    }

    await complaint.deleteOne();
    res.json({ success: true, message: "Complaint deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  addMessage,
  deleteComplaint,
};
