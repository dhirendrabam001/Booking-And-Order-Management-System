const express = require("express");
const { auth } = require("../middleware/auth.middleware");
const {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  updateServiceStatus,
  deleteService,
} = require("../controllers/services.controllers");

const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

// Customer routes
router.get(
  "/allServices",
  auth,
  authorizeRoles("customer", "admin"),
  getAllServices,
);
router.get("/:id", auth, authorizeRoles("customer"), getServiceById);

// Admin routes
router.post("/create", auth, authorizeRoles("admin"), createService);

router.put("/:id", auth, authorizeRoles("admin"), updateService);
router.patch("/:id/status", auth, authorizeRoles("admin"), updateServiceStatus);
router.delete("/:id", auth, authorizeRoles("admin"), deleteService);

module.exports = router;
