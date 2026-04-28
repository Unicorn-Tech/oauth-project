const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");

// Local auth
router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.get("/me", authMiddleware, authController.me);

// Google OAuth (PKCE)
router.get("/google/login", authController.googleLogin);
router.get("/google/callback", authController.googleCallback);

// Backward compatible aliases (older paths)
router.get("/login/google", authController.googleLogin);
router.get("/callback", authController.googleCallback);

module.exports = router;
