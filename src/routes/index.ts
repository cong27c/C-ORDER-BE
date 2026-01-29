import { Router } from "express";
import authRoutes from "@/modules/auth/auth.route";
import { landingRoutes } from "@/modules/landing/landing.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/landing", landingRoutes);

export default router;
