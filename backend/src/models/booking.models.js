const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required"],
      index: true,
    },

    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: [true, "Service is required"],
      index: true,
    },

    bookingDate: {
      type: String,
      required: [true, "Booking date is required"],
      match: [
        /^\d{4}-\d{2}-\d{2}$/,
        "Booking date must be in YYYY-MM-DD format",
      ],
    },

    bookingTime: {
      type: String,
      required: [true, "Booking time is required"],
      match: [
        /^([01]\d|2[0-3]):([0-5]\d)$/,
        "Booking time must be in HH:mm format",
      ],
    },

    details: {
      type: String,
      trim: true,
      maxlength: [500, "Details cannot exceed 500 characters"],
      default: "",
    },

    servicePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
  },
  { timestamps: true },
);

// Helpful compound index for customer booking history
bookingSchema.index({ customer: 1, createdAt: -1 });

// Helpful index for admin filtering by date and status
bookingSchema.index({ bookingDate: 1, status: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = { Booking };
