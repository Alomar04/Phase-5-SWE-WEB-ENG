import mongoose from "mongoose";
import { createId } from "../utils/create-id.js";
import { publicDocument } from "../utils/document-transform.js";

const auditLogSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => createId("al"),
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    actor: {
      type: String,
      required: true,
      trim: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    details: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    toJSON: {
      transform: publicDocument,
    },
    toObject: {
      transform: publicDocument,
    },
  },
);

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);
