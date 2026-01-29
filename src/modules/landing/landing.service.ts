// landing.service.ts
import { landingRepository } from "./landing.repository";
import { Gender } from "@prisma/client";
import { LandingProductDTO } from "./landing.types";

export const landingService = {
  getCategories() {
    return landingRepository.getLandingCategories();
  },

  getBanners() {
    return landingRepository.getLandingBanners();
  },

  async getNewArrivals() {
    return this.mapProducts(await landingRepository.getNewArrivals());
  },

  async getMenProducts() {
    return this.mapProducts(await landingRepository.getByGender(Gender.MEN));
  },

  async getWomenProducts() {
    return this.mapProducts(await landingRepository.getByGender(Gender.WOMEN));
  },

  mapProducts(products: any[]): LandingProductDTO[] {
    return products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      thumbnail: p.images[0]?.url ?? null,
      price: p.variants[0]?.price ?? null,
      salePrice: p.variants[0]?.salePrice ?? null,
    }));
  },
};
