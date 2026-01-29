import { Router } from "express";
import { categoryController } from "./category.controller";

const router = Router();

/* CRUD */
router.post("/", categoryController.createCategory);
router.put("/:id", categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

/* Read */
router.get("/", categoryController.getCategories);
router.get("/tree", categoryController.getCategoryTreeWithFacetCount);
router.get("/:id", categoryController.getCategoryById);

/* Status */
router.post("/:id/activate", categoryController.activate);
router.post("/:id/deactivate", categoryController.deactivate);

/* Products by category */
router.get("/:slug/products", categoryController.getProductsByCategory);

export default router;
