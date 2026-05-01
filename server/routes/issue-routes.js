import { Router } from "express";
import { createIssue, getIssue, getIssues, updateIssue } from "../controllers/issue-controller.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createIssueSchema, idParamSchema, issueQuerySchema, updateIssueSchema } from "../validation/schemas.js";

export const issueRouter = Router();

issueRouter.use(protect);
issueRouter.get("/", authorize("admin"), validate(issueQuerySchema), getIssues);
issueRouter.post("/", validate(createIssueSchema), createIssue);
issueRouter.get("/:id", authorize("admin"), validate(idParamSchema), getIssue);
issueRouter.patch("/:id", authorize("admin"), validate(updateIssueSchema), updateIssue);
