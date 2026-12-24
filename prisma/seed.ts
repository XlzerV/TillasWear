import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const prisma = new PrismaClient();

type WilayaSeed = { code: number; name: string; parentWilayaCode: number | null };

const HOODIES = [
  {
    slug: "hoodie-black-green-yellow",
    name: "Hoodie TILLAS — Black-Green-Yellow",
    nameAr: "هودي تيلاس — أسود-أخضر-أصفر",
    description:
      "Hoodie TILLAS de la drop DJURDJURA 01, coloris Black-Green-Yellow. 100% coton premium, molleton épais 340 GSM, coupe boxy oversized unisexe. Détails vert forêt et or kabyle, symbole amazigh sur la poitrine et montagnes du Djurdjura dans le dos. Disponible avec ou sans impression DTF.",
    descriptionAr:
      "هودي تيلاس من إصدار جرجرة 01، بلون أسود-أخضر-أصفر. قطن ممتاز 100%، صوف ثقيل 340 غ/م²، قصة بوكسي أوفرسايز للجنسين. تفاصيل بالأخضر الغابي والذهبي الأمازيغي، رمز أمازيغي على الصدر وجبال جرجرة على الظهر. متوفر مع أو بدون طباعة DTF.",
    color: "Black-Green-Yellow",
    image: "/brand/hoodie-black-green-yellow.jpg",
  },
  {
    slug: "hoodie-black-gold",
    name: "Hoodie TILLAS — Black-Gold",
    nameAr: "هودي تيلاس — أسود-ذهبي",
    description:
      "Hoodie TILLAS de la drop DJURDJURA 01, coloris Black-Gold. 100% coton premium, molleton épais 340 GSM, coupe boxy oversized unisexe. Lignes dorées sur les côtés et la capuche, symbole amazigh sur la poitrine et montagnes du Djurdjura dans le dos. Disponible avec ou sans impression DTF.",
    descriptionAr:
      "هودي تيلاس من إصدار جرجرة 01، بلون أسود-ذهبي. قطن ممتاز 100%، صوف ثقيل 340 غ/م²، قصة بوكسي أوفرسايز للجنسين. خطوط ذهبية على الجوانب والقلنسوة، رمز أمازيغي على الصدر وجبال جرجرة على الظهر. متوفر مع أو بدون طباعة DTF.",
    color: "Black-Gold",
    image: "/brand/hoodie-black-gold.jpg",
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
      announcement: "Livraison gratuite à partir de 3 articles commandés",
      announcementAr: "التوصيل مجاني ابتداءً من 3 قطع",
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

  await prisma.collection.upsert({
    where: { slug: "djurdjura-01" },
    update: {
      title: "DJURDJURA 01",
      titleAr: "جرجرة 01",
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
      titleAr: "جرجرة 01",
      description:
        "La première drop TILLASWEAR. Née dans les montagnes du Djurdjura, portée par les symboles amazighs et une allure contemporaine. Des racines qui ne s'effacent jamais.",
      descriptionAr:
        "أول إصدار من تيلاس وير. وُلد في جبال جرجرة، تحمله الرموز الأمازيغية بروح معاصرة. جذور لا تتلاشى أبدًا.",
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

  console.log("✓ Base TILLASWEAR initialisée.");
  console.log("✓ Drop DJURDJURA 01 : 2 hoodies (Black-Green-Yellow, Black-Gold) à 6 500 DA.");
  console.log("✓ Supplement DTF (modifiable dans /admin/parametres) : 500 DA.");
  console.log(`✓ ${wilayas.length} wilayas (dont 11 nouvelles avec parentWilayaCode).`);
  console.log(`✓ Admin : ${email}`);
  console.log("  Connectez-vous sur /admin/login");
  console.log("  Pensez à changer ADMIN_PASSWORD en production.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
