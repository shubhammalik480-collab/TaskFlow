const express = require("express");
const router = express.Router();

const passportAuth = require("../middleware/passportAuth");

const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

// Get all notifications
router.get("/", passportAuth, getNotifications);

// Get unread notification count
router.get("/unread-count", passportAuth, getUnreadCount);

// Mark all notifications as read
router.patch("/mark-all-read", passportAuth, markAllAsRead);

// Mark single notification as read
router.patch("/:notificationId/read", passportAuth, markAsRead);

module.exports = router;