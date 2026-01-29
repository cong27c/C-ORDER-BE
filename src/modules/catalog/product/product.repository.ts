import { prisma } from "@/core/prisma";
import { ImageType } from "@prisma/client";

export const productRepository = {
  findBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        categories: {
          include: { category: true },
        },
        variants: {
          include: {
            color: true,
            size: true,
          },
        },
        images: true,
      },
    });
  },

  create(data: any) {
    return prisma.product.create({ data });
  },

  update(id: string, data: any) {
    return prisma.product.update({
      where: { id },
      data,
    });
  },

  async getFacetCountByCategory(categoryIds: string[]) {
    const facetCounts = await prisma.productCategory.groupBy({
      by: ["categoryId"],
      where: {
        categoryId: { in: categoryIds },
        product: {
          status: "ACTIVE",
          variants: { some: { stock: { gt: 0 } } },
        },
      },
      _count: { categoryId: true },
    });

    // map nhanh
    const countMap: Record<string, number> = {};
    facetCounts.forEach((f) => (countMap[f.categoryId] = f._count.categoryId));
    return countMap;
  },

  async createProductImage(data: any) {
    return prisma.productImage.create({ data });
  },

  async deleteProductImageByPublicId(publicId: string) {
    return prisma.productImage.delete({
      where: { publicId },
    });
  },
};
