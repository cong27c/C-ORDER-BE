import { prisma } from "@/core/prisma";

export const cartRepository = {
  findByUserId(userId: string) {
    return prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    });
  },

  create(userId: string) {
    return prisma.cart.create({
      data: { userId },
    });
  },

  upsertItem(cartId: string, productVariantId: string, quantity: number) {
    return prisma.cartItem.upsert({
      where: {
        cartId_productVariantId: {
          cartId,
          productVariantId,
        },
      },
      update: {
        quantity,
      },
      create: {
        cartId,
        productVariantId,
        quantity,
      },
    });
  },

  updateItem(cartId: string, productVariantId: string, quantity: number) {
    return prisma.cartItem.update({
      where: {
        cartId_productVariantId: {
          cartId,
          productVariantId,
        },
      },
      data: { quantity },
    });
  },

  deleteItem(cartId: string, productVariantId: string) {
    return prisma.cartItem.delete({
      where: {
        cartId_productVariantId: {
          cartId,
          productVariantId,
        },
      },
    });
  },

  clear(cartId: string) {
    return prisma.cartItem.deleteMany({
      where: { cartId },
    });
  },
};
