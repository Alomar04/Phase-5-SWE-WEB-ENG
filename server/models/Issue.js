import mongoose from "mongoose";
import { createId } from "../utils/create-id.js";
import { publicDocument } from "../utils/document-transform.js";

const issueStatuses = ["New", "Investigating", "Resolved", "Closed"];
const issuePriorities = ["Low", "Medium", "High", "Critical"];

const issueHistorySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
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

const issueSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => createId("i"),
    },
    title: {
      type: String,
      required: [true, "Issue title is required."],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, "Issue description is required."],
      trim: true,
      maxlength: 2500,
    },
    status: {
      type: String,
      enum: issueStatuses,
      default: "New",
      index: true,
    },
    priority: {
      type: String,
      enum: issuePriorities,
      default: "Medium",
      index: true,
    },
    reportedBy: {
      type: String,
      required: true,
      trim: true,
    },
    internalNotes: {
      type: [String],
      default: [],
    },
    history: {
      type: [issueHistorySchema],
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

export const Issue = mongoose.model("Issue", issueSchema);
export { issuePriorities, issueStatuses };
