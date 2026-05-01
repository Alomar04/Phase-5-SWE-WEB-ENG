import mongoose from "mongoose";
import { createId } from "../utils/create-id.js";
import { publicDocument } from "../utils/document-transform.js";

const applicationTypes = ["Job", "Internship", "Organization", "Program"];
const applicationStatuses = ["Draft", "Applied", "Interview", "Accepted", "Rejected", "Other"];
const flagTypes = ["concern", "review", "urgent", "positive"];

const attachmentSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => createId("at"),
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      required: true,
      trim: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    url: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const noteSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => createId("n"),
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1200,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    followUpDate: Date,
    author: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const flagSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => createId("f"),
    },
    type: {
      type: String,
      enum: flagTypes,
      default: "review",
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    advisorId: {
      type: String,
      ref: "User",
    },
    advisorName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const recommendationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: () => createId("r"),
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
    advisorId: {
      type: String,
      ref: "User",
    },
    advisorName: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: applicationStatuses,
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    actor: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const reminderSchema = new mongoose.Schema(
  {
    sevenDays: {
      type: Boolean,
      default: true,
    },
    oneDay: {
      type: Boolean,
      default: true,
    },
    oneHour: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => createId("a"),
    },
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters."],
    },
    organization: {
      type: String,
      required: [true, "Organization is required."],
      trim: true,
      maxlength: [120, "Organization cannot exceed 120 characters."],
    },
    type: {
      type: String,
      enum: applicationTypes,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: applicationStatuses,
      default: "Draft",
      index: true,
    },
    deadline: {
      type: Date,
      required: [true, "Deadline is required."],
      index: true,
    },
    archived: {
      type: Boolean,
      default: false,
      index: true,
    },
    applicantId: {
      type: String,
      ref: "User",
      required: [true, "Applicant is required."],
      index: true,
    },
    categoryId: {
      type: String,
      ref: "Category",
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
    flags: {
      type: [flagSchema],
      default: [],
    },
    recommendations: {
      type: [recommendationSchema],
      default: [],
    },
    reminders: {
      type: reminderSchema,
      default: () => ({}),
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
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

applicationSchema.index({ applicantId: 1, archived: 1 });
applicationSchema.index({ title: "text", organization: "text" });

export const Application = mongoose.model("Application", applicationSchema);
export { applicationStatuses, applicationTypes, flagTypes };
