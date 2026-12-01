const express = require("express");
const router = express.Router();

const passportAuth = require("../middleware/passportAuth");
const {
  getDashboardStats,
  searchDashboardTasks,
} = require("../controllers/dashboardController");

// Get Dashboard Statistics
router.get("/stats", passportAuth, getDashboardStats);
router.get("/search", passportAuth, searchDashboardTasks);
module.exports = router;
