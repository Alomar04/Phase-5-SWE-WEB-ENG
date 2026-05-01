import { Router } from "express";
import {
  addFlag,
  addNote,
  addRecommendation,
  archiveApplication,
  createApplication,
  deleteApplication,
  getApplication,
  getApplications,
  updateApplication,
  updateReminders,
  updateStatus,
} from "../controllers/application-controller.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  addFlagSchema,
  addNoteSchema,
  addRecommendationSchema,
  applicationQuerySchema,
  archiveSchema,
  createApplicationSchema,
  idParamSchema,
  updateApplicationSchema,
  updateRemindersSchema,
  updateStatusSchema,
} from "../validation/schemas.js";

export const applicationRouter = Router();

applicationRouter.use(protect);
applicationRouter
  .route("/")
  .get(validate(applicationQuerySchema), getApplications)
  .post(authorize("applicant", "admin"), validate(createApplicationSchema), createApplication);

applicationRouter
  .route("/:id")
  .get(validate(idParamSchema), getApplication)
  .patch(validate(updateApplicationSchema), updateApplication)
  .delete(validate(idParamSchema), deleteApplication);

applicationRouter.patch("/:id/status", validate(updateStatusSchema), updateStatus);
applicationRouter.patch("/:id/archive", validate(archiveSchema), archiveApplication);
applicationRouter.patch("/:id/reminders", validate(updateRemindersSchema), updateReminders);
applicationRouter.post("/:id/notes", validate(addNoteSchema), addNote);
applicationRouter.post("/:id/flags", authorize("advisor", "admin"), validate(addFlagSchema), addFlag);
applicationRouter.post(
  "/:id/recommendations",
  authorize("advisor", "admin"),
  validate(addRecommendationSchema),
  addRecommendation,
);
