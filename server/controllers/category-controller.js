import { Application } from "../models/Application.js";
import { AuditLog } from "../models/AuditLog.js";
import { Category } from "../models/Category.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ name: 1 });

  res.json({
    count: categories.length,
    data: categories,
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const existing = await Category.findOne({
    name: new RegExp(`^${req.body.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
  });

  if (existing) {
    throw new ApiError(409, "A category with this name already exists.");
  }

  const category = await Category.create(req.body);
  await AuditLog.create({
    actor: req.user.name,
    action: "Category Created",
    details: `Created category: ${category.name}`,
  });

  res.status(201).json({
    data: category,
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  if (req.body.name && req.body.name.toLowerCase() !== category.name.toLowerCase()) {
    const duplicate = await Category.findOne({
      _id: { $ne: category.id },
      name: new RegExp(`^${req.body.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });

    if (duplicate) {
      throw new ApiError(409, "A category with this name already exists.");
    }
  }

  Object.assign(category, req.body);
  await category.save();
  await AuditLog.create({
    actor: req.user.name,
    action: "Category Updated",
    details: `Updated category: ${category.name}`,
  });

  res.json({
    data: category,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  const linkedApplications = await Application.countDocuments({ categoryId: category.id });
  if (category.usageCount > 0 || linkedApplications > 0) {
    throw new ApiError(409, "Category is currently used by applications and cannot be deleted.");
  }

  await category.deleteOne();
  await AuditLog.create({
    actor: req.user.name,
    action: "Category Deleted",
    details: `Deleted category: ${category.name}`,
  });

  res.status(204).send();
});
