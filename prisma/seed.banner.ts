// prisma/seed.banner.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedBanners() {
  console.log("🌱 Seeding banners...");

  const now = new Date();

  await prisma.banner.createMany({
    data: [
      {
        title: "Summer Sale 2026",
        imageUrl: "https://cdn.example.com/banners/summer-sale.jpg",
        link: "/sale/summer",
        position: 1,
        isActive: true,
        startAt: new Date(now.getTime() - 1000 * 60 * 60), // đã bắt đầu
        endAt: new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7), // 7 ngày
      },
      {
        title: "New Arrivals",
        imageUrl: "https://cdn.example.com/banners/new-arrivals.jpg",
        link: "/new-arrivals",
        position: 2,
        isActive: true,
      },
      {
        title: "Men Collection",
        imageUrl: "https://cdn.example.com/banners/men.jpg",
        link: "/men",
        position: 3,
        isActive: true,
      },
      {
        title: "Women Collection",
        imageUrl: "https://cdn.example.com/banners/women.jpg",
        link: "/women",
        position: 4,
        isActive: false, // banner ẩn
      },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Banner seed completed");
}

async function main() {
  await seedBanners();
}

main()
  .catch((e) => {
    console.error("❌ Seed failed", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
