import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const prisma = new PrismaClient();

type WilayaSeed = { code: number; name: string };

async function main() {
  const email = (process.env.ADMIN_EMAIL || "siah@tillaswear.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "AWN2959";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.setting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      announcement: "Livraison gratuite à partir de 3 articles commandés",
      announcementAr: "التوصيل مجاني ابتداءً من 3 قطع",
    },
  });

  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash, name: "Administrateur" },
    create: {
      email,
      passwordHash,
      name: "Administrateur",
    },
  });

  const hoodie = await prisma.product.upsert({
    where: { slug: "hoodie-tillas-roots-never-fade" },
    update: {},
    create: {
      slug: "hoodie-tillas-roots-never-fade",
      name: "Hoodie TILLAS — Roots Never Fade",
      nameAr: "هودي تيلاس — الجذور لا تتلاشى",
      description:
        "Hoodie oversize en coton épais, sérigraphie TILLAS dans le dos. Coupe droite, bords côtes et intérieur gratté. Une pièce de la collection IDURAR — 01, née dans le Djurdjura.",
      descriptionAr:
        "هودي أوفرسايز من القطن السميك، بطبعة تيلاس على الظهر. قَصّة مستقيمة، حواف مضلعة وبطانة ناعمة. قطعة من مجموعة إيدورار — 01، وُلدت في جرجرة.",
      category: "Hoodies",
      price: 4500,
      images: JSON.stringify([
        "/brand/hoodie-back.jpg",
        "/brand/poster-idurar.jpg",
      ]),
      sizes: JSON.stringify(["S", "M", "L", "XL", "XXL"]),
      colors: JSON.stringify(["Noir"]),
      stock: 100,
      visible: true,
      featured: true,
    },
  });

  await prisma.collection.upsert({
    where: { slug: "idurar-01" },
    update: { featuredProductId: hoodie.id },
    create: {
      slug: "idurar-01",
      title: "IDURAR — 01",
      titleAr: "إيدورار — 01",
      description:
        "La première collection TillasWear. Née dans les montagnes du Djurdjura, portée par les symboles amazighs et une allure contemporaine. Des racines qui ne s'effacent jamais.",
      descriptionAr:
        "المجموعة الأولى من تيليس وير. وُلدت في جبال جرجرة، تحملها الرموز الأمازيغية بروح معاصرة. جذور لا تتلاشى أبدًا.",
      images: JSON.stringify([
        "/brand/poster-idurar.jpg",
        "/brand/poster-tillas.jpg",
      ]),
      featuredProductId: hoodie.id,
      visible: true,
      position: 0,
    },
  });

  const wilayas = JSON.parse(
    readFileSync(join(process.cwd(), "lib", "data", "algeria.json"), "utf8"),
  ) as WilayaSeed[];

  // Sequential on purpose: the production DATABASE_URL uses a transaction
  // pooler with connection_limit=1, so parallel writes would exhaust the pool.
  for (const wilaya of wilayas) {
    await prisma.deliveryFee.upsert({
      where: { wilayaCode: wilaya.code },
      update: {},
      create: {
        wilayaCode: wilaya.code,
        wilayaName: wilaya.name,
        homeFee: wilaya.code === 16 ? 400 : 700,
        deskFee: wilaya.code === 16 ? 250 : 450,
        active: true,
      },
    });
  }

  console.log("✓ Base TillasWear initialisée.");
  console.log("✓ Collection IDURAR — 01 et hoodie TILLAS disponibles.");
  console.log(`✓ Admin : ${email}`);
  console.log(`  Connectez-vous sur /admin/login`);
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
