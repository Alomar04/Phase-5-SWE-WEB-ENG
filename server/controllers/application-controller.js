import { Application } from "../models/Application.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

function searchRegex(search) {
  return new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

async function findApplication(id) {
  const application = await Application.findById(id);

  if (!application) {
    throw new ApiError(404, "Application not found.");
  }

  return application;
}

function ensureReadable(application, user) {
  if (user.role === "admin" || user.role === "advisor") return;
  if (application.applicantId !== user.id) {
    throw new ApiError(403, "You do not have permission to view this application.");
  }
}

function ensureOwnerOrAdmin(application, user) {
  if (user.role === "admin") return;
  if (application.applicantId !== user.id) {
    throw new ApiError(403, "You do not have permission to modify this application.");
  }
}

async function ensureApplicantExists(applicantId) {
  const applicant = await User.findOne({ _id: applicantId, role: "applicant" });

  if (!applicant) {
    throw new ApiError(400, "Applicant does not exist.");
  }

  return applicant;
}

export const getApplications = asyncHandler(async (req, res) => {
  const query = req.validated?.query || {};
  const filter = {};

  if (req.user.role === "applicant") {
    filter.applicantId = req.user.id;
  } else if (query.applicantId) {
    filter.applicantId = query.applicantId;
  }

  if (typeof query.archived === "boolean") filter.archived = query.archived;
  if (query.status) filter.status = query.status;
  if (query.type) filter.type = query.type;
  if (query.search) {
    const regex = searchRegex(query.search);
    filter.$or = [{ title: regex }, { organization: regex }];
  }

  const sort = query.sortBy === "updated" ? { updatedAt: -1 } : { deadline: 1 };
  const applications = await Application.find(filter).sort(sort);

  res.json({
    count: applications.length,
    data: applications,
  });
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureReadable(application, req.user);

  res.json({
    data: application,
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const applicantId = req.user.role === "applicant" ? req.user.id : req.body.applicantId;

  if (!applicantId) {
    throw new ApiError(400, "applicantId is required when an admin creates an application.");
  }

  await ensureApplicantExists(applicantId);

  const application = await Application.create({
    ...req.body,
    applicantId,
    status: req.body.status || "Draft",
    statusHistory: [
      {
        status: req.body.status || "Draft",
        date: new Date(),
        actor: req.user.name,
      },
    ],
  });

  res.status(201).json({
    data: application,
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureOwnerOrAdmin(application, req.user);

  const previousStatus = application.status;
  const allowedFields = [
    "title",
    "organization",
    "type",
    "status",
    "deadline",
    "archived",
    "categoryId",
    "reminders",
  ];

  for (const field of allowedFields) {
    if (Object.hasOwn(req.body, field)) {
      application[field] = req.body[field];
    }
  }

  if (req.body.status && req.body.status !== previousStatus) {
    application.statusHistory.push({
      status: req.body.status,
      date: new Date(),
      actor: req.user.name,
    });
  }

  await application.save();

  res.json({
    data: application,
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureOwnerOrAdmin(application, req.user);
  await application.deleteOne();
  res.status(204).send();
});

export const updateStatus = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureOwnerOrAdmin(application, req.user);

  if (application.status !== req.body.status) {
    application.status = req.body.status;
    application.statusHistory.push({
      status: req.body.status,
      date: new Date(),
      actor: req.user.name,
    });
    await application.save();
  }

  res.json({
    data: application,
  });
});

export const archiveApplication = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureOwnerOrAdmin(application, req.user);
  application.archived = req.body.archived;
  await application.save();

  res.json({
    data: application,
  });
});

export const updateReminders = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureOwnerOrAdmin(application, req.user);
  application.reminders = {
    ...application.reminders.toObject?.(),
    ...req.body,
  };
  await application.save();

  res.json({
    data: application,
  });
});

export const addNote = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureOwnerOrAdmin(application, req.user);

  application.notes.push({
    text: req.body.text,
    followUpDate: req.body.followUpDate,
    author: req.user.name,
  });
  await application.save();

  res.status(201).json({
    data: application.notes.at(-1),
  });
});

export const addFlag = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureReadable(application, req.user);

  application.flags.push({
    type: req.body.type,
    note: req.body.note,
    advisorId: req.user.id,
    advisorName: req.user.name,
  });
  await application.save();

  res.status(201).json({
    data: application.flags.at(-1),
  });
});

export const addRecommendation = asyncHandler(async (req, res) => {
  const application = await findApplication(req.params.id);
  ensureReadable(application, req.user);

  application.recommendations.push({
    text: req.body.text,
    advisorId: req.user.id,
    advisorName: req.user.name,
  });
  await application.save();

  res.status(201).json({
    data: application.recommendations.at(-1),
  });
});
