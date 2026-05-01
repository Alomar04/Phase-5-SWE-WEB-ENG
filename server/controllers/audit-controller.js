import { AuditLog } from "../models/AuditLog.js";
import { asyncHandler } from "../utils/async-handler.js";

export const getAuditLog = asyncHandler(async (_req, res) => {
  const entries = await AuditLog.find().sort({ timestamp: -1 }).limit(200);

  res.json({
    count: entries.length,
    data: entries,
  });
});
