import { Ticket } from "../models/Ticket.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

async function findTicket(id) {
  const ticket = await Ticket.findById(id);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found.");
  }

  return ticket;
}

function ensureTicketReadable(ticket, user) {
  if (user.role === "admin") return;
  if (ticket.userId !== user.id) {
    throw new ApiError(403, "You do not have permission to view this ticket.");
  }
}

export const getTickets = asyncHandler(async (req, res) => {
  const query = req.validated?.query || {};
  const filter = {};

  if (req.user.role !== "admin") filter.userId = req.user.id;
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;

  const tickets = await Ticket.find(filter).sort({ updatedAt: -1 });

  res.json({
    count: tickets.length,
    data: tickets,
  });
});

export const getTicket = asyncHandler(async (req, res) => {
  const ticket = await findTicket(req.params.id);
  ensureTicketReadable(ticket, req.user);

  res.json({
    data: ticket,
  });
});

export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.create({
    subject: req.body.subject,
    message: req.body.message,
    priority: req.body.priority || "Medium",
    userId: req.user.id,
    userName: req.user.name,
  });

  res.status(201).json({
    data: ticket,
  });
});

export const updateTicketStatus = asyncHandler(async (req, res) => {
  const ticket = await findTicket(req.params.id);
  ticket.status = req.body.status;
  await ticket.save();

  res.json({
    data: ticket,
  });
});

export const addTicketResponse = asyncHandler(async (req, res) => {
  const ticket = await findTicket(req.params.id);

  ticket.responses.push({
    text: req.body.text,
    author: req.user.name,
  });

  if (req.body.status) {
    ticket.status = req.body.status;
  }

  await ticket.save();

  res.status(201).json({
    data: ticket.responses.at(-1),
  });
});
