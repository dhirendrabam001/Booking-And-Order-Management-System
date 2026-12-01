const express = require("express");

const {
  registerUser,
  loginUser,
  me,
  logoutUser,
} = require("../controllers/user.controllers");
const { auth } = require("../middleware/auth.middleware");

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected route
router.get("/me", auth, me);
router.get("/logout", logoutUser);

module.exports = router;
