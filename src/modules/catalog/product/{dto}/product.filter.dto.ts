export type ProductFilterQuery = {
  keyword?: string;
  category?: string;
  brand?: string;
  gender?: string;

  minPrice?: number;
  maxPrice?: number;

  colors?: string[];
  sizes?: string[];

  inStock?: boolean;

  sort?: "newest" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
};
