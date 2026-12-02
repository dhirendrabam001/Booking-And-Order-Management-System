const mongoose = require("mongoose");
const { Booking } = require("../models/booking.models");
const { Service } = require("../models/services.model");

// Allowed booking status transitions
const allowedTransitions = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

// Validate YYYY-MM-DD and ensure it is a real calendar date
const isValidDate = (date) => {
  if (typeof date !== "string") return false;

  const match = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
};

// Check that a booking date is not in the past
const isFutureDate = (date, time) => {
  const bookingDateTime = new Date(`${date}T${time}:00+05:45`);
  return bookingDateTime.getTime() > Date.now();
};

// CREATE BOOKING - CUSTOMER
const createBooking = async (req, res) => {
  try {
    const { serviceId, bookingDate, bookingTime, details } = req.body;

    if (!serviceId || !bookingDate || !bookingTime) {
      return res.status(400).json({
        success: false,
        message: "Service, booking date and booking time are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    if (!isValidDate(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date. Use YYYY-MM-DD format",
      });
    }

    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(bookingTime)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking time. Use HH:mm format",
      });
    }

    if (!isFutureDate(bookingDate, bookingTime)) {
      return res.status(400).json({
        success: false,
        message: "Please select a future booking date and time",
      });
    }

    if (details && (typeof details !== "string" || details.length > 500)) {
      return res.status(400).json({
        success: false,
        message: "Details must be a string of at most 500 characters",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
      isAvailable: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or currently unavailable",
      });
    }

    const booking = await Booking.create({
      customer: req.user.id,
      service: service._id,
      bookingDate,
      bookingTime,
      details: details?.trim() || "",
      servicePrice: service.price,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate("service", "name category price duration")
      .populate("customer", "name email");

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking: populatedBooking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create booking",
    });
  }
};

// CUSTOMER - GET MY BOOKINGS
const getMyBookings = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );
    const skip = (page - 1) * limit;

    const filter = { customer: req.user.id };

    if (req.query.status) {
      if (!allowedTransitions.hasOwnProperty(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status",
        });
      }

      filter.status = req.query.status;
    }

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("service", "name category duration")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Booking.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      bookings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get my bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
    });
  }
};

// CUSTOMER - GET ONE OF MY BOOKINGS
const getMyBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      customer: req.user.id,
    }).populate("service", "name category description price duration");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("Get customer booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch booking",
    });
  }
};

// CUSTOMER - CANCEL MY BOOKING
const cancelMyBooking = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      customer: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (!allowedTransitions[booking.status].includes("CANCELLED")) {
      return res.status(400).json({
        success: false,
        message: `Booking cannot be cancelled when its status is ${booking.status}`,
      });
    }

    booking.status = "CANCELLED";
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel booking",
    });
  }
};

// ADMIN - GET ALL BOOKINGS
const getAllBookings = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.status) {
      if (!allowedTransitions.hasOwnProperty(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status",
        });
      }

      filter.status = req.query.status;
    }

    if (req.query.date) {
      if (!isValidDate(req.query.date)) {
        return res.status(400).json({
          success: false,
          message: "Invalid date. Use YYYY-MM-DD format",
        });
      }

      filter.bookingDate = req.query.date;
    }

    if (req.query.customerId) {
      if (!mongoose.Types.ObjectId.isValid(req.query.customerId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid customer ID",
        });
      }

      filter.customer = req.query.customerId;
    }

    const sortOrder = req.query.sort === "oldest" ? 1 : -1;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("customer", "name email")
        .populate("service", "name category duration")
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limit),

      Booking.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      bookings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin get bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
    });
  }
};

// ADMIN - GET ANY BOOKING
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id)
      .populate("customer", "name email")
      .populate("service", "name category description price duration");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("Admin get booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch booking",
    });
  }
};

// ADMIN - UPDATE BOOKING STATUS
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (
      !status ||
      !Object.prototype.hasOwnProperty.call(allowedTransitions, status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (!allowedTransitions[booking.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change booking status from ${booking.status} to ${status}`,
      });
    }

    booking.status = status;
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
    });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getMyBookingById,
  cancelMyBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
};
