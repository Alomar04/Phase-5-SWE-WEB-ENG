import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "../controllers/category-controller.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { categorySchema, idParamSchema, updateCategorySchema } from "../validation/schemas.js";

export const categoryRouter = Router();

categoryRouter.use(protect);
categoryRouter.get("/", getCategories);
categoryRouter.post("/", authorize("admin"), validate(categorySchema), createCategory);
categoryRouter.patch("/:id", authorize("admin"), validate(updateCategorySchema), updateCategory);
categoryRouter.delete("/:id", authorize("admin"), validate(idParamSchema), deleteCategory);
