import { Application } from "../models/Application.js";
import { AuditLog } from "../models/AuditLog.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

function searchRegex(search) {
  return new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function canReadUser(requestingUser, targetUser) {
  if (requestingUser.role === "admin") return true;
  if (requestingUser.id === targetUser.id) return true;
  return requestingUser.role === "advisor" && targetUser.role === "applicant";
}

export const getUsers = asyncHandler(async (req, res) => {
  const query = req.validated?.query || {};
  const filter = {};

  if (query.role) filter.role = query.role;
  if (query.search) {
    const regex = searchRegex(query.search);
    filter.$or = [{ name: regex }, { email: regex }];
  }

  if (req.user.role === "advisor") {
    filter.role = "applicant";
  }

  const users = await User.find(filter).sort({ createdAt: -1 });

  res.json({
    count: users.length,
    data: users,
  });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (!canReadUser(req.user, user)) {
    throw new ApiError(403, "You do not have permission to view this user.");
  }

  res.json({
    data: user,
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (req.user.id === req.params.id) {
    throw new ApiError(400, "Admins cannot delete their own active session account.");
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  await Promise.all([
    User.deleteOne({ _id: user.id }),
    Application.deleteMany({ applicantId: user.id }),
    AuditLog.create({
      actor: req.user.name,
      action: "User Deleted",
      details: `Deleted user account: ${user.email}`,
    }),
  ]);

  res.status(204).send();
});

export const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  await AuditLog.create({
    actor: req.user.name,
    action: "Password Reset",
    details: `Password reset requested for user: ${user.email}`,
  });

  res.json({
    data: {
      message: `Password reset request recorded for ${user.email}.`,
    },
  });
});
