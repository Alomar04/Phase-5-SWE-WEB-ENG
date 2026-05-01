import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { createId } from "../utils/create-id.js";
import { publicDocument } from "../utils/document-transform.js";

const userSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => createId("u"),
    },
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      maxlength: [80, "Name cannot exceed 80 characters."],
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email must be valid."],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required."],
      select: false,
    },
    role: {
      type: String,
      enum: ["applicant", "advisor", "admin"],
      default: "applicant",
      index: true,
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

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model("User", userSchema);
