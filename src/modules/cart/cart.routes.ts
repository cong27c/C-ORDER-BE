import { Router } from "express";
import { cartController } from "./cart.controller";
import { authMiddleware } from "@/core/middlewares/auth.middleware";

const router = Router();

router.use(authMiddleware);

router.get("/", cartController.getCart);
router.post("/items", cartController.addItem);
router.patch("/items/:variantId", cartController.updateItem);
router.delete("/items/:variantId", cartController.removeItem);
router.delete("/clear", cartController.clearCart);

export default router;
