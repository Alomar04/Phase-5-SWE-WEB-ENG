import mongoose from "mongoose";
import { createId } from "../utils/create-id.js";
import { publicDocument } from "../utils/document-transform.js";

const ticketStatuses = ["Open", "In Progress", "Closed"];
const ticketPriorities = ["Low", "Medium", "High"];

const responseSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
    author: {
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

const ticketSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => createId("t"),
    },
    subject: {
      type: String,
      required: [true, "Subject is required."],
      trim: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: [true, "Message is required."],
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ticketStatuses,
      default: "Open",
      index: true,
    },
    priority: {
      type: String,
      enum: ticketPriorities,
      default: "Medium",
      index: true,
    },
    userId: {
      type: String,
      ref: "User",
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    responses: {
      type: [responseSchema],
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

export const Ticket = mongoose.model("Ticket", ticketSchema);
export { ticketPriorities, ticketStatuses };
