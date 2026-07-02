const express = require("express");
const router = express.Router();
const { getUsers, updateUser, deleteUser, getAnalytics } = require("../controllers/adminController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

router.use(protect, authorize("ADMIN"));

router.get("/users", getUsers);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/analytics", getAnalytics);

module.exports = router;
