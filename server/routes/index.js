import { Router } from "express";
import { applicationRouter } from "./application-routes.js";
import { auditRouter } from "./audit-routes.js";
import { authRouter } from "./auth-routes.js";
import { categoryRouter } from "./category-routes.js";
import { dashboardRouter } from "./dashboard-routes.js";
import { issueRouter } from "./issue-routes.js";
import { ticketRouter } from "./ticket-routes.js";
import { userRouter } from "./user-routes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({
    data: {
      status: "ok",
      service: "appliflow-api",
      timestamp: new Date().toISOString(),
    },
  });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/applications", applicationRouter);
apiRouter.use("/categories", categoryRouter);
apiRouter.use("/tickets", ticketRouter);
apiRouter.use("/issues", issueRouter);
apiRouter.use("/audit", auditRouter);
apiRouter.use("/dashboard", dashboardRouter);
