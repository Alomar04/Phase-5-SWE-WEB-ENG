import { Router } from "express";
import { getAdminDashboard } from "../controllers/dashboard-controller.js";
import { authorize, protect } from "../middleware/auth.js";

export const dashboardRouter = Router();

dashboardRouter.use(protect);
dashboardRouter.get("/admin", authorize("admin"), getAdminDashboard);
