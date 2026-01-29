import { Router } from "express";
import { productController } from "./product.controller";
import { upload } from "@/middlewares/upload";

const router = Router();

/* Filter */
router.get("/filter", productController.filterProducts);

/* Product */
router.post("/", productController.createProduct);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

router.get("/", productController.getProducts);
router.get("/search", productController.searchProducts);
router.get("/:id", productController.getProductById);

/* Variant */
router.post("/:id/variants", productController.addVariant);
router.put("/variants/:variantId", productController.updateVariant);
router.delete("/variants/:variantId", productController.removeVariant);

/* Status */
router.post("/:id/publish", productController.publish);
router.post("/:id/unpublish", productController.unpublish);

/* Upload */
router.post(
  "/:id/images",
  upload.single("image"),
  productController.uploadProductImage,
);
router.delete("/images/:publicId", productController.deleteProductImage);

export default router;
