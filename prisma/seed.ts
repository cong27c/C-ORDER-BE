import {
  PrismaClient,
  UserRole,
  AuthProviderType,
  Gender,
  ProductStatus,
  VariantStatus,
  ImageType,
  OrderStatus,
} from "@prisma/client";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

// ==========================
// UTILS
// ==========================
const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const chance = (percent: number) => Math.random() * 100 < percent;

// ==========================
// ENUM TABLES
// ==========================
async function seedSizes() {
  const sizes = [
    { name: "S", sortOrder: 1 },
    { name: "M", sortOrder: 2 },
    { name: "L", sortOrder: 3 },
    { name: "XL", sortOrder: 4 },
  ];

  for (const size of sizes) {
    await prisma.size.upsert({
      where: { name: size.name },
      update: {},
      create: size,
    });
  }
}

async function seedColors() {
  const colors = [
    { name: "Black", hexCode: "#000000" },
    { name: "White", hexCode: "#FFFFFF" },
    { name: "Gray", hexCode: "#808080" },
    { name: "Red", hexCode: "#E53935" },
    { name: "Blue", hexCode: "#1E88E5" },
    { name: "Beige", hexCode: "#D7CCC8" },
    { name: "Green", hexCode: "#43A047" },
  ];

  for (const color of colors) {
    await prisma.color.upsert({
      where: { name: color.name },
      update: {},
      create: color,
    });
  }
}

// ==========================
// CATEGORY (TREE)
// ==========================
async function seedCategories() {
  const ao = await prisma.category.create({
    data: { name: "Áo", slug: "ao" },
  });

  const quan = await prisma.category.create({
    data: { name: "Quần", slug: "quan" },
  });

  const phuKien = await prisma.category.create({
    data: { name: "Phụ kiện", slug: "phu-kien" },
  });

  await prisma.category.createMany({
    data: [
      { name: "Áo thun", slug: "ao-thun", parentId: ao.id },
      { name: "Áo hoodie", slug: "ao-hoodie", parentId: ao.id },
      { name: "Quần jeans", slug: "quan-jeans", parentId: quan.id },
      { name: "Quần short", slug: "quan-short", parentId: quan.id },
      { name: "Nón", slug: "non", parentId: phuKien.id },
    ],
  });
}

// ==========================
// BRAND
// ==========================
async function seedBrands() {
  const brands = [
    { name: "DirtyCoins", slug: "dirtycoins" },
    { name: "Coolmate", slug: "coolmate" },
    { name: "HADES", slug: "hades" },
    { name: "5TheWay", slug: "5theway" },
    { name: "Local Basic", slug: "local-basic" },
    { name: "Street Soul", slug: "street-soul" },
  ];

  for (const brand of brands) {
    await prisma.brand.create({ data: brand });
  }
}

// ==========================
// PRODUCT + VARIANT + IMAGE
// ==========================
async function seedProducts() {
  const brands = await prisma.brand.findMany();
  const sizes = await prisma.size.findMany();
  const colors = await prisma.color.findMany();
  const categories = await prisma.category.findMany({
    where: { parentId: { not: null } },
  });

  for (let i = 1; i <= 40; i++) {
    const brand = brands[randomInt(0, brands.length - 1)];
    const status = chance(80)
      ? ProductStatus.ACTIVE
      : chance(50)
        ? ProductStatus.DRAFT
        : ProductStatus.HIDDEN;

    const product = await prisma.product.create({
      data: {
        name: `Áo thun form rộng ${i}`,
        slug: `ao-thun-form-rong-${i}`,
        description:
          "Áo thun cotton 100%, form rộng thoải mái, phù hợp mặc hàng ngày.",
        gender: [Gender.MEN, Gender.WOMEN, Gender.UNISEX][randomInt(0, 2)],
        status,
        brandId: brand.id,
        categories: {
          create: categories
            .sort(() => 0.5 - Math.random())
            .slice(0, randomInt(2, 4))
            .map((c) => ({ categoryId: c.id })),
        },
      },
    });

    const basePublicId = `products/${product.slug}`;

    // Images
    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: `https://cdn.example.com/products/${product.slug}/thumb.jpg`,
        publicId: `${basePublicId}/thumbnail`,
        type: ImageType.THUMBNAIL,
        position: 1,
      },
    });

    for (let img = 1; img <= randomInt(3, 5); img++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: `https://cdn.example.com/products/${product.slug}/gallery-${img}.jpg`,
          publicId: `${basePublicId}/gallery-${img}`,
          type: ImageType.GALLERY,
          position: img,
        },
      });
    }

    // Variants
    const variantCount = randomInt(3, 6);
    for (let v = 0; v < variantCount; v++) {
      const color = colors[randomInt(0, colors.length - 1)];
      const size = sizes[randomInt(0, sizes.length - 1)];

      const price = randomInt(150_000, 600_000);
      const isSale = chance(40);
      const stock = chance(10) ? 0 : randomInt(5, 100);

      await prisma.productVariant.create({
        data: {
          productId: product.id,
          sku: `${product.slug.toUpperCase()}-${color.name}-${size.name}-${v}`,
          colorId: color.id,
          sizeId: size.id,
          price,
          salePrice: isSale
            ? Math.round((price * randomInt(70, 90)) / 100)
            : null,
          stock,
          status: chance(10) ? VariantStatus.INACTIVE : VariantStatus.ACTIVE,
        },
      });
    }
  }
}

// ==========================
// USER + AUTH + CART + ORDER
// ==========================
async function seedUsers() {
  // ADMIN
  const admin = await prisma.user.create({
    data: {
      phone: "0900000000",
      email: "admin@fashion.com",
      fullName: "Admin System",
      role: UserRole.ADMIN,
    },
  });

  await prisma.authProvider.create({
    data: {
      provider: AuthProviderType.LOCAL,
      userId: admin.id,
    },
  });

  await prisma.cart.create({ data: { userId: admin.id } });

  // USERS
  const variants = await prisma.productVariant.findMany({
    where: { stock: { gt: 0 }, status: VariantStatus.ACTIVE },
  });

  for (let i = 1; i <= 18; i++) {
    const phonePrefix = ["03", "08", "09"][randomInt(0, 2)];
    const user = await prisma.user.create({
      data: {
        phone: `${phonePrefix}${randomInt(10000000, 99999999)}`,
        email: chance(60) ? `user${i}@mail.com` : null,
        fullName: `Nguyễn Văn ${i}`,
      },
    });

    // Auth
    await prisma.authProvider.create({
      data: {
        provider: chance(70) ? AuthProviderType.LOCAL : AuthProviderType.GOOGLE,
        providerId: randomUUID(),
        userId: user.id,
      },
    });

    // Refresh token
    await prisma.refreshToken.create({
      data: {
        token: randomUUID(),
        userId: user.id,
        expiresAt: new Date(Date.now() + randomInt(7, 30) * 86400000),
      },
    });

    // Cart
    const cart = await prisma.cart.create({ data: { userId: user.id } });

    if (chance(40)) {
      const items = variants
        .sort(() => 0.5 - Math.random())
        .slice(0, randomInt(1, 5));
      for (const v of items) {
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productVariantId: v.id,
            quantity: randomInt(1, 3),
          },
        });
      }
    }

    // Order
    if (chance(50)) {
      const orderItems = variants
        .sort(() => 0.5 - Math.random())
        .slice(0, randomInt(1, 4));
      let total = 0;

      const order = await prisma.order.create({
        data: {
          userId: user.id,
          status: Object.values(OrderStatus)[randomInt(0, 4)],
          total: 0,
        },
      });

      for (const v of orderItems) {
        const price = v.salePrice ?? v.price;
        const qty = randomInt(1, 3);
        total += price * qty;

        await prisma.orderItem.create({
          data: {
            orderId: order.id,
            productVariantId: v.id,
            priceAtPurchase: price,
            quantity: qty,
          },
        });
      }

      await prisma.order.update({
        where: { id: order.id },
        data: { total },
      });
    }
  }
}

// Banner
async function seedBanners() {
  const banners = [
    {
      imageUrl: "https://cdn.example.com/banners/sale-1.jpg",
      title: "Big Sale 50%",
      link: "/sale",
      position: 1,
    },
    {
      imageUrl: "https://cdn.example.com/banners/new-arrivals.jpg",
      title: "New Arrivals",
      link: "/new",
      position: 2,
    },
  ];

  for (const banner of banners) {
    await prisma.banner.upsert({
      where: { imageUrl: banner.imageUrl },
      update: banner,
      create: banner,
    });
  }
}

// landingSection
async function seedLandingSections() {
  const sections = [
    { key: "NEW_ARRIVALS", order: 1 },
    { key: "MEN", order: 2 },
    { key: "WOMEN", order: 3 },
  ];

  for (const section of sections) {
    await prisma.landingSection.upsert({
      where: { key: section.key },
      update: { order: section.order, isActive: true },
      create: section,
    });
  }
}
// PageSEO
async function seedPageSEO() {
  const pages = [
    {
      page: "home",
      title: "Trang chủ | Fashion Store",
      description: "Thời trang nam nữ, local brand chính hãng",
      h1: "Thời trang chính hãng",
    },
    {
      page: "category",
      title: "Danh mục sản phẩm",
      description: "Khám phá các danh mục thời trang",
      h1: "Danh mục sản phẩm",
    },
    {
      page: "product",
      title: "Chi tiết sản phẩm",
      description: "Thông tin chi tiết sản phẩm",
      h1: "Sản phẩm",
    },
  ];

  for (const p of pages) {
    await prisma.pageSEO.upsert({
      where: { page: p.page },
      update: p,
      create: p,
    });
  }
}

//SaleCampaign
async function seedSaleCampaigns() {
  const now = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 7);

  await prisma.saleCampaign.upsert({
    where: { name: "Mid Year Sale" },
    update: {
      startAt: now,
      endAt: end,
      isActive: true,
    },
    create: {
      name: "Mid Year Sale",
      startAt: now,
      endAt: end,
      isActive: true,
    },
  });
}

// SaleCampaignProduct
async function seedSaleCampaignProducts() {
  const campaign = await prisma.saleCampaign.findFirst({
    where: { name: "Mid Year Sale" },
  });
  if (!campaign) return;

  const products = await prisma.product.findMany({
    where: { status: ProductStatus.ACTIVE },
    take: 8,
  });

  for (const product of products) {
    await prisma.saleCampaignProduct.upsert({
      where: {
        campaignId_productId: {
          campaignId: campaign.id,
          productId: product.id,
        },
      },
      update: {},
      create: {
        campaignId: campaign.id,
        productId: product.id,
      },
    });
  }
}

// ==========================
// RUN
// ==========================
async function main() {
  await seedSizes();
  await seedColors();
  await seedCategories();
  await seedBrands();
  await seedProducts();
  await seedUsers();

  // LANDING + CMS
  await seedBanners();
  await seedLandingSections();
  await seedPageSEO();
  await seedSaleCampaigns();
  await seedSaleCampaignProducts();
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
