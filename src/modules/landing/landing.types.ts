export interface LandingCategoryDTO {
  id: string;
  name: string;
  slug: string;
}

export interface LandingProductDTO {
  id: string;
  name: string;
  slug: string;
  thumbnail: string | null;
  price: number;
  salePrice?: number | null;
}

export interface LandingResponse {
  categories: LandingCategoryDTO[];
  sections: {
    newArrivals: LandingProductDTO[];
    men: LandingProductDTO[];
    women: LandingProductDTO[];
  };
}
