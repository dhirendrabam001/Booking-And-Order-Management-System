
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const connectDB = require("./config/connection");

const app = express();

// CORS CONFIGURATION
// ======================================

const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

console.log("[CORS] Allowed origins:", allowedOrigins);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow Postman and server-to-server requests.
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, "");

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    console.warn("[CORS] Blocked origin:", origin);

    return callback(new Error("Not allowed by CORS"));
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  optionsSuccessStatus: 204,
};

// ======================================
// GLOBAL MIDDLEWARE
// ======================================

app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ======================================
// HEALTH CHECK
// ======================================

app.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Booking backend is running",
  });
});

// ======================================
// TEST ROUTE
// ======================================

app.get("/me", (req, res) => {
  res.send("Welcome back!");
});

// ======================================
// API ROUTES
// ======================================

const userRoutes = require("./routes/user.routes");
const servicesRoutes = require("./routes/services.routes");
const bookingsRoutes = require("./routes/booking.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

app.use("/api/user", userRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ======================================
// ERROR HANDLER
// ======================================

app.use((err, req, res, next) => {
  console.error("[Server Error]:", err.message);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed by CORS",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// ======================================
// START SERVER
// ======================================

const PORT = process.env.PORT || 1000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
