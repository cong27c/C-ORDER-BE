import slugify from "slugify";
import { prisma } from "@/core/prisma";
import { PRODUCT_ERROR } from "./product.constant";
import { CloudinaryService } from "@/libs/cloudinary/cloudinary.service";
import { ImageType } from "@prisma/client";
import { productRepository } from "./product.repository";

export const productService = {
  /* ================= PRODUCT ================= */

  async createProduct(input: any) {
    const slug = slugify(input.name, { lower: true });

    const exists = await prisma.product.findUnique({ where: { slug } });
    if (exists) throw new Error(PRODUCT_ERROR.SLUG_ALREADY_EXISTS);

    return prisma.$transaction(async (tx) => {
      return tx.product.create({
        data: {
          name: input.name,
          slug,
          description: input.description,
          gender: input.gender,
          brandId: input.brandId,
          status: "DRAFT",
          categories: {
            create: input.categoryIds.map((id: string) => ({
              categoryId: id,
            })),
          },
        },
      });
    });
  },

  async updateProduct(productId: string, input: any) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new Error(PRODUCT_ERROR.PRODUCT_NOT_FOUND);

    return prisma.product.update({
      where: { id: productId },
      data: {
        name: input.name,
        description: input.description,
        gender: input.gender,
        brandId: input.brandId,
        status: input.status,
      },
    });
  },

  async deleteProduct(productId: string) {
    return prisma.product.delete({
      where: { id: productId },
    });
  },

  async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        brand: true,
        variants: { include: { color: true, size: true } },
        images: true,
        categories: { include: { category: true } },
      },
    });

    if (!product) throw new Error(PRODUCT_ERROR.PRODUCT_NOT_FOUND);
    return product;
  },

  async getProducts(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        skip,
        take: limit,
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count({ where: { status: "ACTIVE" } }),
    ]);

    return { items, total, page, limit };
  },

  async searchProducts(query: any) {
    return prisma.product.findMany({
      where: {
        status: "ACTIVE",
        name: {
          contains: query.keyword,
          mode: "insensitive",
        },
      },
    });
  },

  /* ================= VARIANT ================= */

  async addVariant(productId: string, input: any) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new Error(PRODUCT_ERROR.PRODUCT_NOT_FOUND);

    return prisma.productVariant.create({
      data: {
        productId,
        sku: input.sku,
        colorId: input.colorId,
        sizeId: input.sizeId,
        price: input.price,
        salePrice: input.salePrice,
        stock: input.stock,
      },
    });
  },

  async updateVariant(variantId: string, input: any) {
    return prisma.productVariant.update({
      where: { id: variantId },
      data: input,
    });
  },

  async removeVariant(variantId: string) {
    return prisma.productVariant.delete({
      where: { id: variantId },
    });
  },

  async increaseStock(variantId: string, quantity: number) {
    return prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: { increment: quantity } },
    });
  },

  async decreaseStock(variantId: string, quantity: number) {
    return prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: { decrement: quantity } },
    });
  },

  /* ================= STATUS ================= */

  async publish(productId: string) {
    return prisma.product.update({
      where: { id: productId },
      data: { status: "ACTIVE" },
    });
  },

  async unpublish(productId: string) {
    return prisma.product.update({
      where: { id: productId },
      data: { status: "HIDDEN" },
    });
  },

  /* ================= FILTER ================= */

  async filterProducts(query: any) {
    const {
      keyword,
      category,
      brand,
      gender,
      minPrice,
      maxPrice,
      colors,
      sizes,
      inStock,
      sort = "newest",
      page = 1,
      limit = 20,
    } = query;

    const skip = (page - 1) * limit;

    const where: any = {
      status: "ACTIVE",
    };

    /* ===== Product-level filters ===== */

    if (keyword) {
      where.name = {
        contains: keyword,
        mode: "insensitive",
      };
    }

    if (gender) {
      where.gender = gender;
    }

    if (brand) {
      where.brand = {
        slug: brand,
      };
    }

    if (category) {
      where.categories = {
        some: {
          category: {
            slug: category,
          },
        },
      };
    }

    /* ===== Variant-level filters ===== */

    if (minPrice || maxPrice || colors?.length || sizes?.length || inStock) {
      where.variants = {
        some: {
          ...(minPrice || maxPrice
            ? {
                price: {
                  gte: minPrice ? Number(minPrice) : undefined,
                  lte: maxPrice ? Number(maxPrice) : undefined,
                },
              }
            : {}),

          ...(colors?.length
            ? {
                color: {
                  name: { in: colors },
                },
              }
            : {}),

          ...(sizes?.length
            ? {
                size: {
                  name: { in: sizes },
                },
              }
            : {}),

          ...(inStock
            ? {
                stock: { gt: 0 },
              }
            : {}),
        },
      };
    }

    /* ===== Sorting ===== */

    let orderBy: any = { createdAt: "desc" };

    if (sort === "price_asc") {
      orderBy = {
        variants: {
          _min: { price: "asc" },
        },
      };
    }

    if (sort === "price_desc") {
      orderBy = {
        variants: {
          _max: { price: "desc" },
        },
      };
    }

    /* ===== Query ===== */

    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy,
        include: {
          brand: true,
          images: true,
          variants: {
            include: { color: true, size: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      items,
      total,
      page: Number(page),
      limit: Number(limit),
    };
  },

  /* ===== Upload-Image(Cloundinary) ===== */

 async uploadProductImage({
  productId,
  fileBuffer,
  type,
}: {
  productId: string;
  fileBuffer: Buffer;
  type: ImageType;
}) {
  const uploadResult = await CloudinaryService.uploadBuffer(
    fileBuffer,
    `products/${productId}`,
  );

  return productRepository.createProductImage({
    productId,
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
    type,
  });
}

  async deleteProductImage(publicId: string) {
    await CloudinaryService.deleteImage(publicId);
    await productRepository.deleteProductImageByPublicId(publicId);
  },
};
