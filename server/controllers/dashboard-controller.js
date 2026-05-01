import { Application } from "../models/Application.js";
import { Ticket } from "../models/Ticket.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/async-handler.js";

function groupToObject(rows) {
  return rows.reduce((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});
}

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalApplications,
    applicantCount,
    openTickets,
    statusRows,
    typeRows,
    roleRows,
  ] = await Promise.all([
    User.countDocuments(),
    Application.countDocuments(),
    User.countDocuments({ role: "applicant" }),
    Ticket.countDocuments({ status: { $ne: "Closed" } }),
    Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Application.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
  ]);

  res.json({
    data: {
      summary: {
        totalUsers,
        totalApplications,
        openTickets,
        averageApplicationsPerApplicant:
          applicantCount > 0 ? Number((totalApplications / applicantCount).toFixed(1)) : 0,
      },
      applicationsByStatus: groupToObject(statusRows),
      applicationsByType: groupToObject(typeRows),
      usersByRole: groupToObject(roleRows),
    },
  });
});
