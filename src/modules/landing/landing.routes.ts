// landing.route.ts
import { Router } from "express";
import { landingController } from "./landing.controller";

const router = Router();

// Landing public APIs
router.get("/categories", landingController.getCategories);
router.get("/banners", landingController.getBanners);
router.get("/new-arrivals", landingController.getNewArrivals);
router.get("/men", landingController.getMenProducts);
router.get("/women", landingController.getWomenProducts);

export const landingRoutes = router;
