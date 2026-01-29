import { Gender, ProductStatus, VariantStatus } from "@prisma/client";

export type ProductFilterQuery = {
  keyword?: string;
  categorySlug?: string;
  brandSlug?: string;
  gender?: Gender;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
};

export type CreateProductInput = {
  name: string;
  description?: string;
  gender: Gender;
  brandId?: string;
  categoryIds: string[];
};

export type UpdateProductInput = Partial<CreateProductInput> & {
  status?: ProductStatus;
};

export type CreateVariantInput = {
  sku: string;
  colorId: string;
  sizeId: string;
  price: number;
  salePrice?: number;
  stock: number;
};

export type UpdateVariantInput = Partial<CreateVariantInput> & {
  status?: VariantStatus;
};
