const express = require('express');
const { body, validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const query = req.user.role === 'ADMIN'
      ? {}
      : req.user.role === 'AGENT'
        ? { assignedTo: req.user._id }
        : { createdBy: req.user._id };
    const complaints = await Complaint.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorizeRoles('USER'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    let assignedTo = req.body.assignedTo || null;
    if (req.user.role === 'USER') {
      if (!assignedTo) {
        return res.status(400).json({ message: 'Please select an agent for the complaint' });
      }
      const agent = await User.findOne({ _id: assignedTo, role: 'AGENT' });
      if (!agent) return res.status(400).json({ message: 'Selected agent is invalid' });
    } else if (!assignedTo) {
      const agent = await User.findOne({ role: 'AGENT' }).sort({ createdAt: 1 });
      assignedTo = agent ? agent._id : null;
    }

    const complaint = await Complaint.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category || 'General',
      createdBy: req.user._id,
      assignedTo
    });
    await complaint.populate('assignedTo', 'name email');
    res.status(201).json(complaint);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    const isOwner = complaint.createdBy._id.toString() === req.user._id.toString();
    const isAssigned = complaint.assignedTo && complaint.assignedTo._id.toString() === req.user._id.toString();
    if (req.user.role !== 'ADMIN' && !isOwner && !isAssigned) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(complaint);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    if (req.user.role === 'USER' && complaint.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const update = { ...req.body };
    if (req.user.role === 'AGENT' || req.user.role === 'ADMIN') {
      update.assignedTo = req.body.assignedTo || complaint.assignedTo;
    }
    const updated = await Complaint.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/feedback', protect, async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
    if (complaint.createdBy.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
    complaint.feedback = req.body.feedback || '';
    complaint.rating = req.body.rating || 0;
    await complaint.save();
    res.json(complaint);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorizeRoles('ADMIN'), async (req, res, next) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: 'Complaint deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
