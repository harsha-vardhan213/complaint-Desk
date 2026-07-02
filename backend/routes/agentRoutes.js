const express = require("express");
const router = express.Router();
const { getAgents, assignAgent, getMyStats, unassignAgent } = require("../controllers/agentController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

router.get("/", protect, authorize("ADMIN"), getAgents);
router.put("/assign/:complaintId", protect, authorize("ADMIN"), assignAgent);
router.put("/unassign/:complaintId", protect, authorize("ADMIN"), unassignAgent);
router.get("/me/stats", protect, authorize("AGENT"), getMyStats);

module.exports = router;
