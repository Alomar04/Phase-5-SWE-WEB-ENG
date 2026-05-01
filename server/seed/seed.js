import "dotenv/config";
import bcrypt from "bcryptjs";
import { pathToFileURL } from "url";
import { Application } from "../models/Application.js";
import { AuditLog } from "../models/AuditLog.js";
import { Category } from "../models/Category.js";
import { Issue } from "../models/Issue.js";
import { Ticket } from "../models/Ticket.js";
import { User } from "../models/User.js";
import { connectDB, disconnectDB } from "../config/db.js";
import {
  mockApplications,
  mockAuditLog,
  mockCategories,
  mockIssues,
  mockTickets,
  mockUsers,
} from "../../src/app/lib/mock-data.js";

function toDate(value) {
  return value ? new Date(value) : undefined;
}

function mapApplication(application) {
  return {
    _id: application.id,
    title: application.title,
    organization: application.organization,
    type: application.type,
    status: application.status,
    deadline: toDate(application.deadline),
    createdAt: toDate(application.createdAt),
    updatedAt: toDate(application.updatedAt),
    archived: application.archived,
    applicantId: application.applicantId,
    attachments: application.attachments.map((attachment) => ({
      ...attachment,
      uploadedAt: toDate(attachment.uploadedAt),
    })),
    notes: application.notes.map((note) => ({
      ...note,
      createdAt: toDate(note.createdAt),
      followUpDate: toDate(note.followUpDate),
    })),
    flags: application.flags.map((flag) => ({
      ...flag,
      createdAt: toDate(flag.createdAt),
    })),
    recommendations: application.recommendations.map((recommendation) => ({
      ...recommendation,
      createdAt: toDate(recommendation.createdAt),
    })),
    reminders: application.reminders,
    statusHistory: application.statusHistory.map((entry) => ({
      ...entry,
      date: toDate(entry.date),
    })),
  };
}

function mapTicket(ticket) {
  return {
    _id: ticket.id,
    subject: ticket.subject,
    message: ticket.message,
    status: ticket.status,
    priority: ticket.priority,
    createdAt: toDate(ticket.createdAt),
    updatedAt: toDate(ticket.updatedAt),
    userId: ticket.userId,
    userName: ticket.userName,
    responses: ticket.responses.map((response) => ({
      ...response,
      createdAt: toDate(response.createdAt),
    })),
  };
}

function mapIssue(issue) {
  return {
    _id: issue.id,
    title: issue.title,
    description: issue.description,
    status: issue.status,
    priority: issue.priority,
    reportedBy: issue.reportedBy,
    createdAt: toDate(issue.createdAt),
    updatedAt: toDate(issue.createdAt),
    internalNotes: issue.internalNotes,
    history: issue.history.map((entry) => ({
      ...entry,
      date: toDate(entry.date),
    })),
  };
}

export async function seedDatabase(options = {}) {
  const demoPassword = options.demoPassword || process.env.DEMO_PASSWORD || "Password123!";
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  await Promise.all([
    User.deleteMany({}),
    Application.deleteMany({}),
    Category.deleteMany({}),
    Ticket.deleteMany({}),
    Issue.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  await User.insertMany(
    mockUsers.map((user) => ({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      passwordHash,
      createdAt: toDate(user.createdAt),
      updatedAt: toDate(user.createdAt),
    })),
  );

  await Category.insertMany(
    mockCategories.map((category) => ({
      _id: category.id,
      name: category.name,
      description: category.description,
      usageCount: category.usageCount,
      createdAt: toDate(category.createdAt),
      updatedAt: toDate(category.createdAt),
    })),
  );

  await Application.insertMany(mockApplications.map(mapApplication));
  await Ticket.insertMany(mockTickets.map(mapTicket));
  await Issue.insertMany(mockIssues.map(mapIssue));
  await AuditLog.insertMany(
    mockAuditLog.map((entry) => ({
      _id: entry.id,
      timestamp: toDate(entry.timestamp),
      actor: entry.actor,
      action: entry.action,
      details: entry.details,
    })),
  );

  return {
    users: mockUsers.length,
    applications: mockApplications.length,
    categories: mockCategories.length,
    tickets: mockTickets.length,
    issues: mockIssues.length,
    auditEntries: mockAuditLog.length,
  };
}

async function runSeed() {
  await connectDB();
  const summary = await seedDatabase();
  await disconnectDB();
  console.log("Database seeded:", summary);
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  runSeed().catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  });
}
