import { z } from "zod";
import { applicationStatuses, applicationTypes, flagTypes } from "../models/Application.js";
import { issuePriorities, issueStatuses } from "../models/Issue.js";
import { ticketPriorities, ticketStatuses } from "../models/Ticket.js";

const id = z.string().trim().min(1, "ID is required.");
const email = z.string().trim().toLowerCase().email("Email must be valid.");
const password = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/\d/, "Password must contain a number.");
const nonEmptyString = (max = 200) => z.string().trim().min(1, "This field is required.").max(max);
const optionalTrimmedString = (max = 500) => z.string().trim().max(max).optional();
const futureDate = z.coerce.date().refine((date) => date.getTime() > Date.now(), {
  message: "Deadline must be in the future.",
});
const optionalDate = z.coerce.date().optional();
const requiredDate = z.coerce.date();

export const idParamSchema = z.object({
  params: z.object({
    id,
  }),
});

export const userIdParamSchema = z.object({
  params: z.object({
    userId: id,
  }),
});

export const registerSchema = z.object({
  body: z.object({
    name: nonEmptyString(80),
    email,
    password,
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password: z.string().min(1, "Password is required."),
  }),
});

export const usersQuerySchema = z.object({
  query: z.object({
    role: z.enum(["applicant", "advisor", "admin"]).optional(),
    search: z.string().trim().optional(),
  }),
});

const reminderSchema = z.object({
  sevenDays: z.boolean().optional(),
  oneDay: z.boolean().optional(),
  oneHour: z.boolean().optional(),
});

export const applicationQuerySchema = z.object({
  query: z.object({
    applicantId: z.string().trim().optional(),
    archived: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    status: z.enum(applicationStatuses).optional(),
    type: z.enum(applicationTypes).optional(),
    search: z.string().trim().optional(),
    sortBy: z.enum(["deadline", "updated"]).optional(),
  }),
});

export const createApplicationSchema = z.object({
  body: z.object({
    title: nonEmptyString(120),
    organization: nonEmptyString(120),
    type: z.enum(applicationTypes),
    status: z.enum(applicationStatuses).optional(),
    deadline: futureDate,
    applicantId: z.string().trim().optional(),
    categoryId: z.string().trim().optional(),
    reminders: reminderSchema.optional(),
  }),
});

export const updateApplicationSchema = z.object({
  params: z.object({
    id,
  }),
  body: z
    .object({
      title: nonEmptyString(120).optional(),
      organization: nonEmptyString(120).optional(),
      type: z.enum(applicationTypes).optional(),
      status: z.enum(applicationStatuses).optional(),
      deadline: futureDate.optional(),
      archived: z.boolean().optional(),
      categoryId: z.string().trim().nullable().optional(),
      reminders: reminderSchema.optional(),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field is required.",
    }),
});

export const updateStatusSchema = z.object({
  params: z.object({
    id,
  }),
  body: z.object({
    status: z.enum(applicationStatuses),
  }),
});

export const archiveSchema = z.object({
  params: z.object({
    id,
  }),
  body: z.object({
    archived: z.boolean(),
  }),
});

export const updateRemindersSchema = z.object({
  params: z.object({
    id,
  }),
  body: reminderSchema.refine((body) => Object.keys(body).length > 0, {
    message: "At least one reminder value is required.",
  }),
});

export const addNoteSchema = z.object({
  params: z.object({
    id,
  }),
  body: z.object({
    text: nonEmptyString(1200),
    followUpDate: optionalDate,
  }),
});

export const addFlagSchema = z.object({
  params: z.object({
    id,
  }),
  body: z.object({
    type: z.enum(flagTypes).default("review"),
    note: optionalTrimmedString(500),
  }),
});

export const addRecommendationSchema = z.object({
  params: z.object({
    id,
  }),
  body: z.object({
    text: nonEmptyString(1500),
  }),
});

export const categorySchema = z.object({
  body: z.object({
    name: nonEmptyString(60),
    description: optionalTrimmedString(300).default(""),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({
    id,
  }),
  body: z
    .object({
      name: nonEmptyString(60).optional(),
      description: optionalTrimmedString(300),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field is required.",
    }),
});

export const ticketQuerySchema = z.object({
  query: z.object({
    status: z.enum(ticketStatuses).optional(),
    priority: z.enum(ticketPriorities).optional(),
  }),
});

export const createTicketSchema = z.object({
  body: z.object({
    subject: nonEmptyString(120),
    message: nonEmptyString(2000),
    priority: z.enum(ticketPriorities).optional(),
  }),
});

export const updateTicketStatusSchema = z.object({
  params: z.object({
    id,
  }),
  body: z.object({
    status: z.enum(ticketStatuses),
  }),
});

export const addTicketResponseSchema = z.object({
  params: z.object({
    id,
  }),
  body: z.object({
    text: nonEmptyString(1500),
    status: z.enum(ticketStatuses).optional(),
  }),
});

export const createIssueSchema = z.object({
  body: z.object({
    title: nonEmptyString(140),
    description: nonEmptyString(2500),
    priority: z.enum(issuePriorities).optional(),
  }),
});

export const updateIssueSchema = z.object({
  params: z.object({
    id,
  }),
  body: z
    .object({
      status: z.enum(issueStatuses).optional(),
      priority: z.enum(issuePriorities).optional(),
      internalNote: optionalTrimmedString(1000),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field is required.",
    }),
});

export const issueQuerySchema = z.object({
  query: z.object({
    status: z.enum(issueStatuses).optional(),
    priority: z.enum(issuePriorities).optional(),
  }),
});
