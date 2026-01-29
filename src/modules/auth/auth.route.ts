import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

// Firebase Phone OTP
router.post("/login/firebase", authController.loginWithFirebase);

// OAuth provider (Google, Facebook...)
router.post("/login/provider", authController.loginWithProvider);

// Token
router.post("/logout", authController.logout);
router.post("/refresh-token", authController.refreshToken);

export default router;
