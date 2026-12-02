const jwt = require("jsonwebtoken");
const { User } = require("../models/user.models");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getAllUsers = async (req, res) => {
  try {
    const rawPage = req.query.page === undefined ? "1" : req.query.page;
    const rawLimit = req.query.limit === undefined ? "10" : req.query.limit;
    const page = Number(rawPage);
    const requestedLimit = Number(rawLimit);

    if (!Number.isSafeInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be a positive integer",
      });
    }

    if (!Number.isInteger(requestedLimit) || requestedLimit < 1) {
      return res.status(400).json({
        success: false,
        message: "Limit must be a positive integer",
      });
    }

    const limit = Math.min(requestedLimit, 100);
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const role = req.query.role || "";
    const sort = req.query.sort || "newest";
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      "name-asc": { name: 1 },
      "name-desc": { name: -1 },
    };

    if (req.query.search !== undefined && typeof req.query.search !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search must be a string",
      });
    }

    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search cannot exceed 100 characters",
      });
    }

    if (role && !["customer", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role filter",
      });
    }

    if (
      typeof sort !== "string" ||
      !Object.prototype.hasOwnProperty.call(sortOptions, sort)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option",
      });
    }

    const filter = {};
    if (role) filter.role = role;
    if (search) {
      const searchExpression = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: searchExpression }, { email: searchExpression }];
    }

    const [users, total, totalUsers, customers, administrators] =
      await Promise.all([
        User.find(filter)
          .select("_id name email role createdAt")
          .sort(sortOptions[sort])
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        User.countDocuments(filter),
        User.countDocuments(),
        User.countDocuments({ role: "customer" }),
        User.countDocuments({ role: "admin" }),
      ]);

    return res.status(200).json({
      success: true,
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      summary: {
        totalUsers,
        customers,
        administrators,
      },
    });
  } catch (error) {
    console.error("Admin get users error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Register User

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const role =
      req.body.role === undefined ? "customer" : req.body.role;

    // Check required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["customer", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account role",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Create user (password is hashed by User Model)
    await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please login.",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Check required fields
    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!["customer", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    // Keep the response generic while checking the user and password separately.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User is not found!",
      });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Password does not matched",
      });
    }

    // Check selected role
    if (user.role !== role) {
      return res.status(403).json({
        success: false,
        message: "Selected role does not match your account",
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Store token in HTTP-only cookie (works for same-domain / localhost)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      // Also return token in body so cross-domain clients can use Authorization header
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};
// me
const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get profile",
    });
  }
};

// Logout User

const logoutUser = async (req, res) => {
  try {
    // Clear authentication cookie
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  me,
  logoutUser,
  getAllUsers,
};
