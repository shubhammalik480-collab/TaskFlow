const express = require("express");
const router = express.Router();

const passportAuth = require("../middleware/passportAuth");
const requireAdmin = require("../middleware/requireAdmin");

const {
    getAdminStats,
    getAllUsers,
    updateUserStatus,
} = require("../controllers/adminController");

// All routes require authentication and admin role
router.use(passportAuth, requireAdmin);

// Admin Dashboard Statistics
router.get("/stats", getAdminStats);

// Get All Users
router.get("/users", getAllUsers);

// Activate / Deactivate User
router.patch("/users/:userId/status", updateUserStatus);

module.exports = router;