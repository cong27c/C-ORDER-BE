import { Request, Response } from "express";
import { cartService } from "./cart.service";
import { successResponse, errorResponse } from "@/core/responses/response.util";

export const cartController = {
  getCart: async (req: Request, res: Response) => {
    try {
      const cart = await cartService.getCart(req.user.id);
      return successResponse(res, cart);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  addItem: async (req: Request, res: Response) => {
    try {
      const { productVariantId, quantity } = req.body;
      const cart = await cartService.addItem(
        req.user.id,
        productVariantId,
        quantity,
      );
      return successResponse(res, cart);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  updateItem: async (req: Request, res: Response) => {
    try {
      const { quantity } = req.body;
      const { variantId } = req.params;

      const cart = await cartService.updateItem(
        req.user.id,
        variantId,
        quantity,
      );

      return successResponse(res, cart);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  removeItem: async (req: Request, res: Response) => {
    try {
      const { variantId } = req.params;
      const cart = await cartService.removeItem(req.user.id, variantId);
      return successResponse(res, cart);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },

  clearCart: async (req: Request, res: Response) => {
    try {
      const cart = await cartService.clearCart(req.user.id);
      return successResponse(res, cart);
    } catch (err: any) {
      return errorResponse(res, err.message);
    }
  },
};
