import { Request, Response } from "express";
import { ImageType } from "@prisma/client";
import { productService } from "./product.service";
import { successResponse, errorResponse } from "@/core/responses/response.util";

export const productController = {
  createProduct: async (req: Request, res: Response) => {
    try {
      const result = await productService.createProduct(req.body);
      return successResponse(res, result, "Product created");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  updateProduct: async (req: Request, res: Response) => {
    try {
      const result = await productService.updateProduct(
        req.params.id,
        req.body,
      );
      return successResponse(res, result, "Product updated");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  deleteProduct: async (req: Request, res: Response) => {
    try {
      await productService.deleteProduct(req.params.id);
      return successResponse(res, null, "Product deleted");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  getProductById: async (req: Request, res: Response) => {
    try {
      const result = await productService.getProductById(req.params.id);
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message, 404);
    }
  },

  getProducts: async (req: Request, res: Response) => {
    try {
      const { page, limit } = req.query;
      const result = await productService.getProducts(
        Number(page),
        Number(limit),
      );
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  searchProducts: async (req: Request, res: Response) => {
    try {
      const result = await productService.searchProducts(req.query);
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  addVariant: async (req: Request, res: Response) => {
    try {
      const result = await productService.addVariant(req.params.id, req.body);
      return successResponse(res, result, "Variant added");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  updateVariant: async (req: Request, res: Response) => {
    try {
      const result = await productService.updateVariant(
        req.params.variantId,
        req.body,
      );
      return successResponse(res, result, "Variant updated");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  removeVariant: async (req: Request, res: Response) => {
    try {
      await productService.removeVariant(req.params.variantId);
      return successResponse(res, null, "Variant removed");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  publish: async (req: Request, res: Response) => {
    try {
      await productService.publish(req.params.id);
      return successResponse(res, null, "Product published");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  unpublish: async (req: Request, res: Response) => {
    try {
      await productService.unpublish(req.params.id);
      return successResponse(res, null, "Product unpublished");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  filterProducts: async (req: Request, res: Response) => {
    try {
      const result = await productService.filterProducts(req.query);
      return successResponse(res, result);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  uploadProductImage: async (
    req: Request,
    res: Response,
  ): Promise<Response> => {
    try {
      const { id: productId } = req.params as { id: string };
      const { type } = req.body as { type: string };

      if (!req.file) {
        throw new Error("Image file is required");
      }

      if (!Object.values(ImageType).includes(type as ImageType)) {
        throw new Error(
          `Invalid image type. Must be one of: ${Object.values(ImageType).join(", ")}`,
        );
      }

      const result = await productService.uploadProductImage({
        productId,
        fileBuffer: req.file.buffer,
        type: type as ImageType,
      });

      return successResponse(res, result, "Upload product image success");
    } catch (err: any) {
      return errorResponse(
        res,
        err instanceof Error ? err.message : "Internal server error",
      );
    }
  },

  deleteProductImage: async (req: Request, res: Response) => {
    try {
      const { publicId } = req.params;

      await productService.deleteProductImage(publicId);

      return successResponse(res, null, "Delete product image success");
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },
};
