const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    changePassword,
    updateNotificationPreferences,
} = require("../controllers/authController");

const passportAuth = require("../middleware/passportAuth");
const passport = require("../config/passport");

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get Profile
router.get("/profile", passportAuth, getProfile);

// ==========================================
// SETTINGS ROUTES
// ==========================================

// Update Name, Email and Avatar URL
router.put("/profile", passportAuth, updateProfile);

// Change Password
router.patch("/change-password", passportAuth, changePassword);

// Update Notification Preferences
router.patch(
    "/notification-preferences",
    passportAuth,
    updateNotificationPreferences
);

// ==========================================
// PASSPORT LOCAL LOGIN
// ==========================================

router.post(
    "/passport-login",
    passport.authenticate("local", { session: false }),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Passport Local Authentication Successful",
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                avatar: req.user.avatar,
                role: req.user.role,
                isActive: req.user.isActive,
            },
        });
    }
);

module.exports = router;