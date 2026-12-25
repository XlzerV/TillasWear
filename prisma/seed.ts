import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const prisma = new PrismaClient();

type WilayaSeed = { code: number; name: string; parentWilayaCode: number | null };

const HOODIES = [
  {
    slug: "hoodie-black-green-yellow",
    name: "Hoodie TILLAS â€” Black-Green-Yellow",
    nameAr: "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ â€” Ø£Ø³ÙˆØ¯-Ø£Ø®Ø¶Ø±-Ø£ØµÙØ±",
    description:
      "Hoodie TILLAS de la drop DJURDJURA 01, coloris Black-Green-Yellow. 100% coton premium, molleton Ã©pais 340 GSM, coupe boxy oversized unisexe. DÃ©tails vert forÃªt et or kabyle, symbole amazigh sur la poitrine et montagnes du Djurdjura dans le dos. Disponible avec ou sans impression DTF.",
    descriptionAr:
      "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ Ù…Ù† Ø¥ØµØ¯Ø§Ø± Ø¬Ø±Ø¬Ø±Ø© 01ØŒ Ø¨Ù„ÙˆÙ† Ø£Ø³ÙˆØ¯-Ø£Ø®Ø¶Ø±-Ø£ØµÙØ±. Ù‚Ø·Ù† Ù…Ù…ØªØ§Ø² 100%ØŒ ØµÙˆÙ Ø«Ù‚ÙŠÙ„ 340 Øº/Ù…Â²ØŒ Ù‚ØµØ© Ø¨ÙˆÙƒØ³ÙŠ Ø£ÙˆÙØ±Ø³Ø§ÙŠØ² Ù„Ù„Ø¬Ù†Ø³ÙŠÙ†. ØªÙØ§ØµÙŠÙ„ Ø¨Ø§Ù„Ø£Ø®Ø¶Ø± Ø§Ù„ØºØ§Ø¨ÙŠ ÙˆØ§Ù„Ø°Ù‡Ø¨ÙŠ Ø§Ù„Ø£Ù…Ø§Ø²ÙŠØºÙŠØŒ Ø±Ù…Ø² Ø£Ù…Ø§Ø²ÙŠØºÙŠ Ø¹Ù„Ù‰ Ø§Ù„ØµØ¯Ø± ÙˆØ¬Ø¨Ø§Ù„ Ø¬Ø±Ø¬Ø±Ø© Ø¹Ù„Ù‰ Ø§Ù„Ø¸Ù‡Ø±. Ù…ØªÙˆÙØ± Ù…Ø¹ Ø£Ùˆ Ø¨Ø¯ÙˆÙ† Ø·Ø¨Ø§Ø¹Ø© DTF.",
    color: "Black-Green-Yellow",
    image: "/brand/hoodie-black-green-yellow.jpg",
  },
  {
    slug: "hoodie-black-gold",
    name: "Hoodie TILLAS â€” Black-Gold",
    nameAr: "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ â€” Ø£Ø³ÙˆØ¯-Ø°Ù‡Ø¨ÙŠ",
    description:
      "Hoodie TILLAS de la drop DJURDJURA 01, coloris Black-Gold. 100% coton premium, molleton Ã©pais 340 GSM, coupe boxy oversized unisexe. Lignes dorÃ©es sur les cÃ´tÃ©s et la capuche, symbole amazigh sur la poitrine et montagnes du Djurdjura dans le dos. Disponible avec ou sans impression DTF.",
    descriptionAr:
      "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ Ù…Ù† Ø¥ØµØ¯Ø§Ø± Ø¬Ø±Ø¬Ø±Ø© 01ØŒ Ø¨Ù„ÙˆÙ† Ø£Ø³ÙˆØ¯-Ø°Ù‡Ø¨ÙŠ. Ù‚Ø·Ù† Ù…Ù…ØªØ§Ø² 100%ØŒ ØµÙˆÙ Ø«Ù‚ÙŠÙ„ 340 Øº/Ù…Â²ØŒ Ù‚ØµØ© Ø¨ÙˆÙƒØ³ÙŠ Ø£ÙˆÙØ±Ø³Ø§ÙŠØ² Ù„Ù„Ø¬Ù†Ø³ÙŠÙ†. Ø®Ø·ÙˆØ· Ø°Ù‡Ø¨ÙŠØ© Ø¹Ù„Ù‰ Ø§Ù„Ø¬ÙˆØ§Ù†Ø¨ ÙˆØ§Ù„Ù‚Ù„Ù†Ø³ÙˆØ©ØŒ Ø±Ù…Ø² Ø£Ù…Ø§Ø²ÙŠØºÙŠ Ø¹Ù„Ù‰ Ø§Ù„ØµØ¯Ø± ÙˆØ¬Ø¨Ø§Ù„ Ø¬Ø±Ø¬Ø±Ø© Ø¹Ù„Ù‰ Ø§Ù„Ø¸Ù‡Ø±. Ù…ØªÙˆÙØ± Ù…Ø¹ Ø£Ùˆ Ø¨Ø¯ÙˆÙ† Ø·Ø¨Ø§Ø¹Ø© DTF.",
    color: "Black-Gold",
    image: "/brand/hoodie-black-gold.jpg",
  },
] as const;

const ZIPPER_HOODIES = [
  {
    slug: "zipper-hoodie-black-green-yellow",
    name: "Zipper Hoodie TILLAS â€” Black-Green-Yellow",
    nameAr: "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ Ø¨Ø³Ø­Ø§Ø¨ â€” Ø£Ø³ÙˆØ¯-Ø£Ø®Ø¶Ø±-Ø£ØµÙØ±",
    description:
      "Zipper hoodie TILLAS de la drop DJURDJURA 01, coloris Black-Green-Yellow. 100% coton premium, molleton Ã©pais 340 GSM, coupe boxy oversized unisexe avec fermeture zippÃ©e. DÃ©tails vert forÃªt et or kabyle, symbole amazigh sur la poitrine et montagnes du Djurdjura dans le dos. Disponible avec ou sans impression DTF.",
    descriptionAr:
      "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ Ø¨Ø³Ø­Ø§Ø¨ Ù…Ù† Ø¥ØµØ¯Ø§Ø± Ø¬Ø±Ø¬Ø±Ø© 01ØŒ Ø¨Ù„ÙˆÙ† Ø£Ø³ÙˆØ¯-Ø£Ø®Ø¶Ø±-Ø£ØµÙØ±. Ù‚Ø·Ù† Ù…Ù…ØªØ§Ø² 100%ØŒ ØµÙˆÙ Ø«Ù‚ÙŠÙ„ 340 Øº/Ù…Â²ØŒ Ù‚ØµØ© Ø¨ÙˆÙƒØ³ÙŠ Ø£ÙˆÙØ±Ø³Ø§ÙŠØ² Ù„Ù„Ø¬Ù†Ø³ÙŠÙ† Ù…Ø¹ Ø³Ø­Ø§Ø¨. ØªÙØ§ØµÙŠÙ„ Ø¨Ø§Ù„Ø£Ø®Ø¶Ø± Ø§Ù„ØºØ§Ø¨ÙŠ ÙˆØ§Ù„Ø°Ù‡Ø¨ÙŠ Ø§Ù„Ø£Ù…Ø§Ø²ÙŠØºÙŠØŒ Ø±Ù…Ø² Ø£Ù…Ø§Ø²ÙŠØºÙŠ Ø¹Ù„Ù‰ Ø§Ù„ØµØ¯Ø± ÙˆØ¬Ø¨Ø§Ù„ Ø¬Ø±Ø¬Ø±Ø© Ø¹Ù„Ù‰ Ø§Ù„Ø¸Ù‡Ø±. Ù…ØªÙˆÙØ± Ù…Ø¹ Ø£Ùˆ Ø¨Ø¯ÙˆÙ† Ø·Ø¨Ø§Ø¹Ø© DTF.",
    color: "Black-Green-Yellow",
    image: "/brand/hoodie-zipper-black-green-yellow.jpeg",
  },
  {
    slug: "zipper-hoodie-black-gold",
    name: "Zipper Hoodie TILLAS â€” Black-Gold",
    nameAr: "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ Ø¨Ø³Ø­Ø§Ø¨ â€” Ø£Ø³ÙˆØ¯-Ø°Ù‡Ø¨ÙŠ",
    description:
      "Zipper hoodie TILLAS de la drop DJURDJURA 01, coloris Black-Gold. 100% coton premium, molleton Ã©pais 340 GSM, coupe boxy oversized unisexe avec fermeture zippÃ©e. Lignes dorÃ©es sur les cÃ´tÃ©s et la capuche, symbole amazigh sur la poitrine et montagnes du Djurdjura dans le dos. Disponible avec ou sans impression DTF.",
    descriptionAr:
      "Ù‡ÙˆØ¯ÙŠ ØªÙŠÙ„Ø§Ø³ Ø¨Ø³Ø­Ø§Ø¨ Ù…Ù† Ø¥ØµØ¯Ø§Ø± Ø¬Ø±Ø¬Ø±Ø© 01ØŒ Ø¨Ù„ÙˆÙ† Ø£Ø³ÙˆØ¯-Ø°Ù‡Ø¨ÙŠ. Ù‚Ø·Ù† Ù…Ù…ØªØ§Ø² 100%ØŒ ØµÙˆÙ Ø«Ù‚ÙŠÙ„ 340 Øº/Ù…Â²ØŒ Ù‚ØµØ© Ø¨ÙˆÙƒØ³ÙŠ Ø£ÙˆÙØ±Ø³Ø§ÙŠØ² Ù„Ù„Ø¬Ù†Ø³ÙŠÙ† Ù…Ø¹ Ø³Ø­Ø§Ø¨. Ø®Ø·ÙˆØ· Ø°Ù‡Ø¨ÙŠØ© Ø¹Ù„Ù‰ Ø§Ù„Ø¬ÙˆØ§Ù†Ø¨ ÙˆØ§Ù„Ù‚Ù„Ù†Ø³ÙˆØ©ØŒ Ø±Ù…Ø² Ø£Ù…Ø§Ø²ÙŠØºÙŠ Ø¹Ù„Ù‰ Ø§Ù„ØµØ¯Ø± ÙˆØ¬Ø¨Ø§Ù„ Ø¬Ø±Ø¬Ø±Ø© Ø¹Ù„Ù‰ Ø§Ù„Ø¸Ù‡Ø±. Ù…ØªÙˆÙØ± Ù…Ø¹ Ø£Ùˆ Ø¨Ø¯ÙˆÙ† Ø·Ø¨Ø§Ø¹Ø© DTF.",
    color: "Black-Gold",
    image: "/brand/hoodie-zipper-black-gold.jpeg",
  },
] as const;

async function main() {
  const email = (process.env.ADMIN_EMAIL || "siah@tillaswear.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "AWN2959";
  // Argon2id (OWASP minimum: 19 MiB, t=2, p=1).
  const passwordHash = await hash(password, {
    algorithm: 2,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  await prisma.setting.upsert({
    where: { id: 1 },
    update: { dtfFee: 500 },
    create: {
      id: 1,
      announcement: "Livraison gratuite Ã  partir de 3 articles commandÃ©s",
      announcementAr: "Ø§Ù„ØªÙˆØµÙŠÙ„ Ù…Ø¬Ø§Ù†ÙŠ Ø§Ø¨ØªØ¯Ø§Ø¡Ù‹ Ù…Ù† 3 Ù‚Ø·Ø¹",
      dtfFee: 500,
    },
  });

  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash, name: "Administrateur", role: "OWNER" },
    create: { email, passwordHash, name: "Administrateur", role: "OWNER" },
  });

  // Remove retired first-release products and collection (ticket / legacy artwork).
  await prisma.collection.deleteMany({ where: { slug: "idurar-01" } });
  await prisma.product.deleteMany({
    where: {
      slug: {
        in: [
          "hoodie-tillas-roots-never-fade",
          "hoodie-tillas-black-gold",
          "hoodie-tillas-green-yellow",
        ],
      },
    },
  });

  const hoodies = [];
  for (const item of HOODIES) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        nameAr: item.nameAr,
        description: item.description,
        descriptionAr: item.descriptionAr,
        price: 6500,
        dtfEnabled: true,
        dtfFee: 500,
        images: JSON.stringify([item.image]),
        sizes: JSON.stringify(["S", "M", "L", "XL", "XXL"]),
        colors: JSON.stringify([item.color]),
        category: "Hoodies",
        stock: 100,
        visible: true,
        featured: true,
      },
      create: {
        slug: item.slug,
        name: item.name,
        nameAr: item.nameAr,
        description: item.description,
        descriptionAr: item.descriptionAr,
        category: "Hoodies",
        price: 6500,
        dtfEnabled: true,
        dtfFee: 500,
        images: JSON.stringify([item.image]),
        sizes: JSON.stringify(["S", "M", "L", "XL", "XXL"]),
        colors: JSON.stringify([item.color]),
        stock: 100,
        visible: true,
        featured: true,
      },
    });
    hoodies.push(product);
  }

  for (const item of ZIPPER_HOODIES) {
    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        nameAr: item.nameAr,
        description: item.description,
        descriptionAr: item.descriptionAr,
        price: 6500,
        dtfEnabled: true,
        dtfFee: 500,
        images: JSON.stringify([item.image]),
        sizes: JSON.stringify(["S", "M", "L", "XL", "XXL"]),
        colors: JSON.stringify([item.color]),
        category: "Hoodies zippés",
        stock: 100,
        visible: true,
        featured: true,
      },
      create: {
        slug: item.slug,
        name: item.name,
        nameAr: item.nameAr,
        description: item.description,
        descriptionAr: item.descriptionAr,
        category: "Hoodies zippés",
        price: 6500,
        dtfEnabled: true,
        dtfFee: 500,
        images: JSON.stringify([item.image]),
        sizes: JSON.stringify(["S", "M", "L", "XL", "XXL"]),
        colors: JSON.stringify([item.color]),
        stock: 100,
        visible: true,
        featured: true,
      },
    });
  }

  await prisma.collection.upsert({
    where: { slug: "djurdjura-01" },
    update: {
      title: "DJURDJURA 01",
      titleAr: "Ø¬Ø±Ø¬Ø±Ø© 01",
      images: JSON.stringify([
        "/brand/hero-bg.jpg",
        "/brand/hoodie-black-green-yellow.jpg",
        "/brand/hoodie-black-gold.jpg",
      ]),
      featuredProductId: hoodies[0].id,
      visible: true,
      position: 0,
    },
    create: {
      slug: "djurdjura-01",
      title: "DJURDJURA 01",
      titleAr: "Ø¬Ø±Ø¬Ø±Ø© 01",
      description:
        "La premiÃ¨re drop TILLASWEAR. NÃ©e dans les montagnes du Djurdjura, portÃ©e par les symboles amazighs et une allure contemporaine. Des racines qui ne s'effacent jamais.",
      descriptionAr:
        "Ø£ÙˆÙ„ Ø¥ØµØ¯Ø§Ø± Ù…Ù† ØªÙŠÙ„Ø§Ø³ ÙˆÙŠØ±. ÙˆÙÙ„Ø¯ ÙÙŠ Ø¬Ø¨Ø§Ù„ Ø¬Ø±Ø¬Ø±Ø©ØŒ ØªØ­Ù…Ù„Ù‡ Ø§Ù„Ø±Ù…ÙˆØ² Ø§Ù„Ø£Ù…Ø§Ø²ÙŠØºÙŠØ© Ø¨Ø±ÙˆØ­ Ù…Ø¹Ø§ØµØ±Ø©. Ø¬Ø°ÙˆØ± Ù„Ø§ ØªØªÙ„Ø§Ø´Ù‰ Ø£Ø¨Ø¯Ù‹Ø§.",
      images: JSON.stringify([
        "/brand/hero-bg.jpg",
        "/brand/hoodie-black-green-yellow.jpg",
        "/brand/hoodie-black-gold.jpg",
      ]),
      featuredProductId: hoodies[0].id,
      visible: true,
      position: 0,
    },
  });

  const wilayas = JSON.parse(
    readFileSync(join(process.cwd(), "src", "lib", "data", "algeria.json"), "utf8"),
  ) as WilayaSeed[];

  // Sequential on purpose: the production DATABASE_URL uses a transaction
  // pooler with connection_limit=1, so parallel writes would exhaust the pool.
  for (const wilaya of wilayas) {
    await prisma.deliveryFee.upsert({
      where: { wilayaCode: wilaya.code },
      update: {},
      create: {
        wilayaCode: wilaya.code,
        parentWilayaCode: wilaya.parentWilayaCode,
        wilayaName: wilaya.name,
        homeFee: wilaya.code === 16 ? 400 : 700,
        deskFee: wilaya.code === 16 ? 250 : 450,
        active: true,
      },
    });
  }

  console.log("âœ“ Base TILLASWEAR initialisÃ©e.");
  console.log("âœ“ Drop DJURDJURA 01 : 2 hoodies + 2 hoodies zippés (Black-Green-Yellow, Black-Gold) Ã  6 500 DA.");
  console.log("âœ“ Supplement DTF (modifiable dans /admin/parametres) : 500 DA.");
  console.log(`âœ“ ${wilayas.length} wilayas (dont 11 nouvelles avec parentWilayaCode).`);
  console.log(`âœ“ Admin : ${email}`);
  console.log("  Connectez-vous sur /admin/login");
  console.log("  Pensez Ã  changer ADMIN_PASSWORD en production.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

