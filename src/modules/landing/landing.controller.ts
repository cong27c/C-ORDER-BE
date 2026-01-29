// landing.controller.ts
import { Request, Response } from "express";
import { landingService } from "./landing.service";
import { successResponse, errorResponse } from "@/core/responses/response.util";

export const landingController = {
  getCategories: async (_req: Request, res: Response) => {
    try {
      const data = await landingService.getCategories();
      return successResponse(res, data);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getBanners: async (_req: Request, res: Response) => {
    try {
      const data = await landingService.getBanners();
      return successResponse(res, data);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getNewArrivals: async (_req: Request, res: Response) => {
    try {
      const data = await landingService.getNewArrivals();
      return successResponse(res, data);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getMenProducts: async (_req: Request, res: Response) => {
    try {
      const data = await landingService.getMenProducts();
      return successResponse(res, data);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getWomenProducts: async (_req: Request, res: Response) => {
    try {
      const data = await landingService.getWomenProducts();
      return successResponse(res, data);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },
};
