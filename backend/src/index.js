const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
// const rotuues = app();
// all require
const connectDB = require("./config/connection");

const app = express();

// CORS Configuration
const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// Log on startup so you can verify in Render / Railway logs
console.log("[CORS] Allowed origins:", allowedOrigins);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header (Postman, server-to-server)
    if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
      return callback(null, true);
    }
    console.warn("[CORS] Blocked origin:", origin);
    return callback(new Error(`CORS blocked this origin: ${origin}`));
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  credentials: true,

  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/me", (req, res) => {
  res.send("Welcome back!");
});

// routes
const userRoutes = require("./routes/user.routes");
const servicesRoutes = require("./routes/services.routes");
const bookingsRoutes = require("./routes/booking.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
// apis
app.use("/api/user", userRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/dashboard", dashboardRoutes);
const port = process.env.PORT || 1000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server is running port number is ${port}`);
    });
  } catch (error) {
    console.error("Server is not running", error.message);
    process.exit(1);
  }
};

startServer();
