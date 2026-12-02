const express = require("express");
const { getAdminDashboard, getCustomerDashboard } = require("../controllers/dashboard.controllers");
const { auth } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

router.get("/customer", auth, authorizeRoles("customer"), getCustomerDashboard);
router.get("/admin", auth, authorizeRoles("admin"), getAdminDashboard);

module.exports = router;
