import mongoose from "mongoose";
import { createId } from "../utils/create-id.js";
import { publicDocument } from "../utils/document-transform.js";

const categorySchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => createId("c"),
    },
    name: {
      type: String,
      required: [true, "Category name is required."],
      unique: true,
      trim: true,
      maxlength: [60, "Category name cannot exceed 60 characters."],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters."],
      default: "",
    },
    usageCount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: publicDocument,
    },
    toObject: {
      transform: publicDocument,
    },
  },
);

export const Category = mongoose.model("Category", categorySchema);
