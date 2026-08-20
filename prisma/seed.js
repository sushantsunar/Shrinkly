const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

function generateShortCode(length = 5) {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random * characters.length));
  }
  return result;
}

async function seed() {
  // Clear existing data
  await prisma.click.deleteMany();
  await prisma.url.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const passwordHash = await bcrypt.hash("password123", 10);

  const user = await prisma.user.create({
    data: {
      name: "Sushant",
      email: "demo@shortly.app",
      passwordHash,
    },
  });

  // Create realistic URLs
  const urlsData = [
    { originalUrl: "https://github.com", customAlias: "github" },
    { originalUrl: "https://linkedin.com", customAlias: "linkedin" },
    { originalUrl: "https://youtube.com", customAlias: "youtube" },
    { originalUrl: "https://twitter.com", customAlias: "twitter" },
    { originalUrl: "https://medium.com", customAlias: "medium" },
    { originalUrl: "https://notion.so", customAlias: "notion" },
    { originalUrl: "https://example.com/very/long/url/path", customAlias: "portfolio" },
    { originalUrl: "https://google.com" },
    { originalUrl: "https://stackoverflow.com" },
    { originalUrl: "https://dev.to" },
  ];

  const now = new Date();

  for (const data of urlsData) {
    const shortCode = data.customAlias || generateShortCode(5);
    const status = data.customAlias ? "ACTIVE" : Math.random() > 0.5 ? "ACTIVE" : "EXPIRED";
    const expiresAt = (!data.customAlias && status === "EXPIRED") ? now - 30 * 24 * 60 * 60 * 1000 : null;

    const url = await prisma.url.create({
      data: {
        ...data,
        userId: user.id,
        shortCode,
        status,
        expiresAt,
        clickCount: Math.floor(Math.random() * 5000),
      },
    });

    // Create clicks for this URL
    const clickCount = url.clickCount || 0;
    for (let i = 0; i < clickCount; i++) {
      const randomDate = new Date(
        Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000
      );
      const ip = "192.168." + Math.floor(Math.random() * 255) + "." + Math.floor(Math.random() * 255);

      const clickData = {
        urlId: url.id,
        ipAddress: ip,
        country: ["US", "GB", "CA", "AU", "DE"][Math.floor(Math.random() * 5)],
        device: ["Desktop", "Mobile", "Tablet"][Math.floor(Math.random() * 3)],
        browser: ["Chrome", "Safari", "Firefox", "Edge"][Math.floor(Math.random() * 4)],
        os: ["Windows", "macOS", "Linux", "Android", "iOS"][Math.floor(Math.random() * 5)],
        referrer: Math.random() > 0.5 ? "https://google.com" : "",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      };

      await prisma.click.create({ data: clickData });
    }
  }

  console.log("Database seeded successfully!");
}

seed()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });