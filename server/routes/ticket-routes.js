import { Router } from "express";
import {
  addTicketResponse,
  createTicket,
  getTicket,
  getTickets,
  updateTicketStatus,
} from "../controllers/ticket-controller.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  addTicketResponseSchema,
  createTicketSchema,
  idParamSchema,
  ticketQuerySchema,
  updateTicketStatusSchema,
} from "../validation/schemas.js";

export const ticketRouter = Router();

ticketRouter.use(protect);
ticketRouter
  .route("/")
  .get(validate(ticketQuerySchema), getTickets)
  .post(validate(createTicketSchema), createTicket);

ticketRouter.get("/:id", validate(idParamSchema), getTicket);
ticketRouter.patch(
  "/:id/status",
  authorize("admin"),
  validate(updateTicketStatusSchema),
  updateTicketStatus,
);
ticketRouter.post(
  "/:id/responses",
  authorize("admin"),
  validate(addTicketResponseSchema),
  addTicketResponse,
);
