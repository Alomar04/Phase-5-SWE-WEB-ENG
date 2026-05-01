import { Issue } from "../models/Issue.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

async function findIssue(id) {
  const issue = await Issue.findById(id);

  if (!issue) {
    throw new ApiError(404, "Issue not found.");
  }

  return issue;
}

export const getIssues = asyncHandler(async (req, res) => {
  const query = req.validated?.query || {};
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;

  const issues = await Issue.find(filter).sort({ createdAt: -1 });

  res.json({
    count: issues.length,
    data: issues,
  });
});

export const getIssue = asyncHandler(async (req, res) => {
  const issue = await findIssue(req.params.id);

  res.json({
    data: issue,
  });
});

export const createIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.create({
    title: req.body.title,
    description: req.body.description,
    priority: req.body.priority || "Medium",
    reportedBy: req.user.name,
    history: [
      {
        action: "Issue created",
        date: new Date(),
        actor: req.user.name,
      },
    ],
  });

  res.status(201).json({
    data: issue,
  });
});

export const updateIssue = asyncHandler(async (req, res) => {
  const issue = await findIssue(req.params.id);

  if (req.body.status && req.body.status !== issue.status) {
    issue.status = req.body.status;
    issue.history.push({
      action: `Status changed to ${req.body.status}`,
      date: new Date(),
      actor: req.user.name,
    });
  }

  if (req.body.priority && req.body.priority !== issue.priority) {
    issue.priority = req.body.priority;
    issue.history.push({
      action: `Priority changed to ${req.body.priority}`,
      date: new Date(),
      actor: req.user.name,
    });
  }

  if (req.body.internalNote) {
    issue.internalNotes.push(req.body.internalNote);
    issue.history.push({
      action: "Internal note added",
      date: new Date(),
      actor: req.user.name,
    });
  }

  await issue.save();

  res.json({
    data: issue,
  });
});
