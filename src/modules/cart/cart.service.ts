import { cartRepository } from "./cart.repository";
import { CART_ERRORS } from "./cart.constant";
import { prisma } from "@/core/prisma";

export const cartService = {
  async getOrCreateCart(userId: string) {
    let cart = await cartRepository.findByUserId(userId);
    if (!cart) {
      cart = await cartRepository.create(userId);
    }
    return cart;
  },

  async getCart(userId: string) {
    return this.getOrCreateCart(userId);
  },

  async addItem(userId: string, variantId: string, quantity: number) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: true },
    });

    if (!variant) throw new Error(CART_ERRORS.VARIANT_NOT_FOUND);
    if (variant.status !== "ACTIVE")
      throw new Error(CART_ERRORS.VARIANT_INACTIVE);
    if (variant.stock < quantity) throw new Error(CART_ERRORS.OUT_OF_STOCK);

    const cart = await this.getOrCreateCart(userId);

    await cartRepository.upsertItem(cart.id, variantId, quantity);

    return this.getCart(userId);
  },

  async updateItem(userId: string, variantId: string, quantity: number) {
    if (quantity <= 0) {
      return this.removeItem(userId, variantId);
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
    });

    if (!variant) throw new Error(CART_ERRORS.VARIANT_NOT_FOUND);
    if (variant.stock < quantity) throw new Error(CART_ERRORS.OUT_OF_STOCK);

    const cart = await this.getOrCreateCart(userId);

    await cartRepository.updateItem(cart.id, variantId, quantity);

    return this.getCart(userId);
  },

  async removeItem(userId: string, variantId: string) {
    const cart = await this.getOrCreateCart(userId);

    await cartRepository.deleteItem(cart.id, variantId);

    return this.getCart(userId);
  },

  async clearCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);
    await cartRepository.clear(cart.id);
    return this.getCart(userId);
  },
};
