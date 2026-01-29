import { Request, Response } from "express";
import { categoryService } from "./category.service";
import { successResponse, errorResponse } from "@/core/responses/response.util";

export const categoryController = {
  createCategory: async (req: Request, res: Response) => {
    try {
      const result = await categoryService.createCategory(req.body);
      return successResponse(res, result, "Category created");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  updateCategory: async (req: Request, res: Response) => {
    try {
      const result = await categoryService.updateCategory(
        req.params.id,
        req.body,
      );
      return successResponse(res, result, "Category updated");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  deleteCategory: async (req: Request, res: Response) => {
    try {
      await categoryService.deleteCategory(req.params.id);
      return successResponse(res, null, "Category deleted");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getCategoryById: async (req: Request, res: Response) => {
    try {
      const result = await categoryService.getCategoryById(req.params.id);
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message, 404);
    }
  },

  getCategories: async (_req: Request, res: Response) => {
    try {
      const result = await categoryService.getCategories();
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getCategoryTreeWithFacetCount: async (_req: Request, res: Response) => {
    try {
      const result = await categoryService.getCategoryTreeWithFacetCount();
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  activate: async (req: Request, res: Response) => {
    try {
      await categoryService.activate(req.params.id);
      return successResponse(res, null, "Category activated");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  deactivate: async (req: Request, res: Response) => {
    try {
      await categoryService.deactivate(req.params.id);
      return successResponse(res, null, "Category deactivated");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getProductsByCategory: async (req: Request, res: Response) => {
    try {
      const { page, limit } = req.query;
      const result = await categoryService.getProductsByCategory(
        req.params.slug,
        Number(page),
        Number(limit),
      );
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },
};
