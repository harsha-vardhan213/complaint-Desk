const express = require("express");
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  addMessage,
  deleteComplaint,
} = require("../controllers/complaintController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const { complaintValidation } = require("../middleware/validators");

router
  .route("/")
  .post(protect, authorize("USER"), complaintValidation, createComplaint)
  .get(protect, getComplaints);

router
  .route("/:id")
  .get(protect, getComplaintById)
  .delete(protect, deleteComplaint);

router.put("/:id/status", protect, authorize("AGENT", "ADMIN"), updateComplaintStatus);
router.post("/:id/messages", protect, addMessage);

module.exports = router;
