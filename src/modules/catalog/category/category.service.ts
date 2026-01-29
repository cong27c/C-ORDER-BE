import { prisma } from "@/core/prisma";
import { productRepository } from "../product/product.repository";

export const categoryService = {
  /* ================= CRUD ================= */

  async createCategory(input: any) {
    return prisma.category.create({
      data: {
        name: input.name,
        slug: input.slug,
        parentId: input.parentId || null,
        isActive: true,
      },
    });
  },

  async updateCategory(id: string, input: any) {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) throw new Error("CATEGORY_NOT_FOUND");

    return prisma.category.update({
      where: { id },
      data: {
        name: input.name,
        slug: input.slug,
        parentId: input.parentId,
      },
    });
  },

  async deleteCategory(id: string) {
    // ❗ Không hard delete nếu có product
    const used = await prisma.productCategory.findFirst({
      where: { categoryId: id },
    });

    if (used) {
      throw new Error("CATEGORY_IN_USE");
    }

    return prisma.category.delete({ where: { id } });
  },

  /* ================= READ ================= */

  async getCategoryById(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
    });

    if (!category) throw new Error("CATEGORY_NOT_FOUND");
    return category;
  },

  async getCategories() {
    return prisma.category.findMany({
      orderBy: { name: "asc" },
    });
  },

  async getCategoryTreeWithFacetCount() {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
      where: { isActive: true },
    });

    const categoryIds = categories.map((c) => c.id);
    const countMap =
      await productRepository.getFacetCountByCategory(categoryIds);

    const buildTree = (parentId: string | null = null): any[] =>
      categories
        .filter((c) => c.parentId === parentId)
        .map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          count: countMap[c.id] || 0,
          children: buildTree(c.id),
        }));

    return buildTree();
  },

  /* ================= STATUS ================= */

  async activate(id: string) {
    return prisma.category.update({
      where: { id },
      data: { isActive: true },
    });
  },

  async deactivate(id: string) {
    return prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
  },

  /* ================= PRODUCT ================= */

  async getProductsByCategory(slug: string, page = 1, limit = 20) {
    const categories = await prisma.category.findMany();

    const root = categories.find((c) => c.slug === slug);
    if (!root) throw new Error("CATEGORY_NOT_FOUND");

    const categoryIds: string[] = [];

    const collect = (id: string) => {
      categoryIds.push(id);
      categories
        .filter((c) => c.parentId === id)
        .forEach((child) => collect(child.id));
    };

    collect(root.id);

    const skip = (page - 1) * limit;

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where: {
          status: "ACTIVE",
          categories: {
            some: {
              categoryId: { in: categoryIds },
            },
          },
        },
        skip,
        take: limit,
        include: {
          images: true,
          variants: true,
          brand: true,
        },
      }),
      prisma.product.count({
        where: {
          categories: {
            some: {
              categoryId: { in: categoryIds },
            },
          },
        },
      }),
    ]);

    return { items, total, page, limit };
  },
};
