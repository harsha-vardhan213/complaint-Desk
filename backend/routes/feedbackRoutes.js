const express = require("express");
const router = express.Router();
const { submitFeedback, getFeedback } = require("../controllers/feedbackController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const { feedbackValidation } = require("../middleware/validators");

router.post("/:complaintId", protect, authorize("USER"), feedbackValidation, submitFeedback);
router.get("/", protect, authorize("ADMIN", "AGENT"), getFeedback);

module.exports = router;
