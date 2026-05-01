import { Router } from "express";
import { getAuditLog } from "../controllers/audit-controller.js";
import { authorize, protect } from "../middleware/auth.js";

export const auditRouter = Router();

auditRouter.use(protect, authorize("admin"));
auditRouter.get("/", getAuditLog);
