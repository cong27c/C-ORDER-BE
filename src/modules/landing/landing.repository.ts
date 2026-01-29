// landing.repository.ts
import { prisma } from "@/core/prisma";
import { Gender, Prisma } from "@prisma/client";
import { LANDING_LIMIT } from "./landing.constant";

const baseProductWhere: Prisma.ProductWhereInput = {
  status: "ACTIVE",
  variants: {
    some: {
      status: "ACTIVE",
      stock: { gt: 0 },
    },
  },
};

const landingProductSelect: Prisma.ProductSelect = {
  id: true,
  name: true,
  slug: true,
  images: {
    where: { type: "THUMBNAIL" },
    take: 1,
    select: { url: true },
  },
  variants: {
    where: {
      status: "ACTIVE",
      stock: { gt: 0 },
    },
    orderBy: { price: "asc" },
    take: 1,
    select: {
      price: true,
      salePrice: true,
    },
  },
};

export const landingRepository = {
  getLandingCategories() {
    return prisma.category.findMany({
      where: {
        parentId: null,
        isActive: true,
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        children: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    });
  },
  getLandingBanners() {
    const now = new Date();

    return prisma.banner.findMany({
      where: {
        isActive: true,
        OR: [
          { startAt: null, endAt: null },
          {
            startAt: { lte: now },
            endAt: { gte: now },
          },
        ],
      },
      orderBy: { position: "asc" },
    });
  },
  getNewArrivals(limit = 8) {
    return prisma.product.findMany({
      where: {
        status: "ACTIVE",
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
      include: {
        images: {
          where: { type: "THUMBNAIL" },
          take: 1,
        },
        variants: {
          where: {
            status: "ACTIVE",
            stock: { gt: 0 },
          },
          orderBy: { price: "asc" },
          take: 1,
        },
      },
    });
  },
  getByGender(gender: Gender, limit = 8) {
    return prisma.product.findMany({
      where: {
        status: "ACTIVE",
        gender,
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        images: {
          where: { type: "THUMBNAIL" },
          take: 1,
        },
        variants: {
          where: {
            status: "ACTIVE",
            stock: { gt: 0 },
          },
          orderBy: { price: "asc" },
          take: 1,
        },
      },
    });
  },
};
