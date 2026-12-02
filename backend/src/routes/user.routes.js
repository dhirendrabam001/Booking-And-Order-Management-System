const express = require("express");

const {
  registerUser,
  loginUser,
  me,
  logoutUser,
  getAllUsers,
} = require("../controllers/user.controllers");
const { auth } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected route
router.get("/me", auth, me);
router.get("/logout", logoutUser);
router.get("/admin/all", auth, authorizeRoles("admin"), getAllUsers);

module.exports = router;
