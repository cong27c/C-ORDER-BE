import { Request, Response } from "express";
import { authService } from "./auth.service";
import { successResponse, errorResponse } from "@/core/responses/response.util";
import { AuthProviderType } from "@prisma/client";

export const authController = {
  // 1️⃣ Login bằng Firebase (Phone OTP)
  loginWithFirebase: async (req: Request, res: Response) => {
    try {
      const { idToken }: { idToken: string } = req.body;

      if (!idToken) {
        return errorResponse(res, "Firebase idToken is required", 400);
      }

      const result = await authService.loginWithFirebase(idToken);
      return successResponse(res, result, "Login successful");
    } catch (err: any) {
      return errorResponse(res, err.message, 401);
    }
  },

  // 2️⃣ Login OAuth (Google, Facebook, ...)
  loginWithProvider: async (req: Request, res: Response) => {
    try {
      const {
        provider,
        providerId,
        profile,
      }: {
        provider: AuthProviderType;
        providerId: string;
        profile: { email?: string; fullName?: string };
      } = req.body;

      if (!provider || !providerId) {
        return errorResponse(res, "Provider and providerId are required", 400);
      }

      const result = await authService.loginWithProvider(
        provider,
        providerId,
        profile
      );

      return successResponse(res, result, "Login successful");
    } catch (err: any) {
      return errorResponse(res, err.message, 401);
    }
  },

  // 3️⃣ Logout
  logout: async (req: Request, res: Response) => {
    try {
      const { refreshToken }: { refreshToken: string } = req.body;

      if (!refreshToken) {
        return errorResponse(res, "Refresh token is required", 400);
      }

      const result = await authService.logout(refreshToken);
      return successResponse(res, result, "Logout successful");
    } catch (err: any) {
      return errorResponse(res, err.message, 400);
    }
  },

  // 4️⃣ Refresh token
  refreshToken: async (req: Request, res: Response) => {
    try {
      const { refreshToken }: { refreshToken: string } = req.body;

      if (!refreshToken) {
        return errorResponse(res, "Refresh token is required", 400);
      }

      const result = await authService.refreshToken(refreshToken);
      return successResponse(res, result, "Token refreshed");
    } catch (err: any) {
      return errorResponse(res, err.message, 401);
    }
  },
};
