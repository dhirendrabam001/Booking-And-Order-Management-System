const mongoose = require("mongoose");
const { Service } = require("../models/services.model");

// Create Service (Admin)
const createService = async (req, res) => {
  try {
    const { name, description, category, duration, price } = req.body;

    // Check required fields
    if (
      !name ||
      !description ||
      !category ||
      !duration ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Validate price
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid price",
      });
    }

    const service = await Service.create({
      name,
      description,
      category,
      duration,
      price,
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      service,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create service",
    });
  }
};

// Customers see bookable services; admins can manage every service.
const getAllServices = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      page: pageQuery,
      limit: limitQuery,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const filter =
      req.user.role === "admin"
        ? {}
        : {
            isActive: true,
            isAvailable: true,
          };

    // Search by name or description
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    if (category) filter.category = category;

    const sortableFields = ["createdAt", "name", "price", "category"];
    if (!sortableFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort field",
      });
    }

    if (!["asc", "desc"].includes(sortOrder)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort order",
      });
    }

    const isPaginated = pageQuery !== undefined || limitQuery !== undefined;
    const page = pageQuery === undefined ? 1 : Number(pageQuery);
    const limit = limitQuery === undefined ? 20 : Number(limitQuery);

    if (
      isPaginated &&
      (!Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100",
      });
    }

    // Filter by minimum price
    if (minPrice !== undefined) {
      const minimum = Number(minPrice);

      if (!Number.isFinite(minimum) || minimum < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid minimum price",
        });
      }

      filter.price = { ...filter.price, $gte: minimum };
    }

    // Filter by maximum price
    if (maxPrice !== undefined) {
      const maximum = Number(maxPrice);

      if (!Number.isFinite(maximum) || maximum < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid maximum price",
        });
      }

      filter.price = { ...filter.price, $lte: maximum };
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      Number(minPrice) > Number(maxPrice)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot exceed maximum price",
      });
    }

    const query = Service.find(filter).sort({
      [sortBy]: sortOrder === "asc" ? 1 : -1,
    });

    if (isPaginated) {
      query.skip((page - 1) * limit).limit(limit);
    }

    const totalServices = isPaginated
      ? await Service.countDocuments(filter)
      : undefined;
    const services = await query;

    return res.status(200).json({
      success: true,
      totalServices: totalServices ?? services.length,
      ...(isPaginated && {
        page,
        limit,
        totalPages: Math.ceil(totalServices / limit),
      }),
      services,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch services",
    });
  }
};

// Get Single Service (Customer)
const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const service = await Service.findOne({
      _id: id,
      isActive: true,
      isAvailable: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or unavailable",
      });
    }

    return res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch service",
    });
  }
};

// Update Service (Admin)
const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, duration, price } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    // Only allow these fields to be updated
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (duration !== undefined) updateData.duration = duration;

    if (price !== undefined) {
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid price",
        });
      }

      updateData.price = price;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide details to update",
      });
    }

    const service = await Service.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update service",
    });
  }
};

// Update Service Status (Admin)
const updateServiceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive, isAvailable } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const updateData = {};

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false",
        });
      }

      updateData.isActive = isActive;
    }

    if (isAvailable !== undefined) {
      if (typeof isAvailable !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isAvailable must be true or false",
        });
      }

      updateData.isAvailable = isAvailable;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a status to update",
      });
    }

    const service = await Service.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service status updated successfully",
      service,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update service status",
    });
  }
};

// Delete Service (Admin)
const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    const service = await Service.findByIdAndDelete(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete service",
    });
  }
};

module.exports = {
  createService,
  getAllServices,
  getServiceById,
  updateService,
  updateServiceStatus,
  deleteService,
};
