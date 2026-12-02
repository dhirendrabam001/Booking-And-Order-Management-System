const mongoose = require("mongoose");
const { Booking } = require("../models/booking.models");
const { Service } = require("../models/services.model");
const { User } = require("../models/user.models");

const getBookingSummary = async (filter = {}) => {
  const [summary] = await Booking.aggregate([
    ...(Object.keys(filter).length > 0 ? [{ $match: filter }] : []),
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: {
          $sum: { $cond: [{ $eq: ["$status", "PENDING"] }, 1, 0] },
        },
        confirmed: {
          $sum: { $cond: [{ $eq: ["$status", "CONFIRMED"] }, 1, 0] },
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ["$status", "IN_PROGRESS"] }, 1, 0] },
        },
        completed: {
          $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
        },
        cancelled: {
          $sum: { $cond: [{ $eq: ["$status", "CANCELLED"] }, 1, 0] },
        },
        completedRevenue: {
          $sum: {
            $cond: [
              { $eq: ["$status", "COMPLETED"] },
              { $ifNull: ["$servicePrice", 0] },
              0,
            ],
          },
        },
      },
    },
  ]);

  return {
    total: summary?.total || 0,
    pending: summary?.pending || 0,
    confirmed: summary?.confirmed || 0,
    inProgress: summary?.inProgress || 0,
    completed: summary?.completed || 0,
    cancelled: summary?.cancelled || 0,
    completedRevenue: summary?.completedRevenue || 0,
  };
};

const getCustomerDashboard = async (req, res) => {
  try {
    const customerId = new mongoose.Types.ObjectId(String(req.user.id));
    const [summary, recentBookings] = await Promise.all([
      getBookingSummary({ customer: customerId }),
      Booking.find({ customer: customerId })
        .populate("service", "name category")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      dashboard: {
        ...summary,
        recentBookings,
      },
    });
  } catch (error) {
    console.error("Customer dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer dashboard",
    });
  }
};

const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalServices,
      bookingSummary,
      recentBookings,
      popularServices,
    ] = await Promise.all([
      User.countDocuments(),
      Service.countDocuments(),
      getBookingSummary(),
      Booking.find()
        .populate("customer", "name email")
        .populate("service", "name category")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Booking.aggregate([
        { $match: { status: { $ne: "CANCELLED" } } },
        { $group: { _id: "$service", bookings: { $sum: 1 } } },
        { $sort: { bookings: -1, _id: 1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: Service.collection.name,
            localField: "_id",
            foreignField: "_id",
            as: "service",
          },
        },
        { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            serviceId: "$_id",
            name: { $ifNull: ["$service.name", "Service removed"] },
            bookings: 1,
          },
        },
      ]),
    ]);

    const maxPopularBookings = popularServices[0]?.bookings || 0;
    const popularServicesWithShare = popularServices.map((service) => ({
      ...service,
      percentage: maxPopularBookings
        ? Math.round((service.bookings / maxPopularBookings) * 100)
        : 0,
    }));

    return res.status(200).json({
      success: true,
      dashboard: {
        totalUsers,
        totalServices,
        ...bookingSummary,
        recentBookings,
        popularServices: popularServicesWithShare,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin dashboard",
    });
  }
};

module.exports = { getCustomerDashboard, getAdminDashboard };
