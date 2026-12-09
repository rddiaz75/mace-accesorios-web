import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@maceaccesorios.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "CambiaEstaClaveSegura123";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      firstName: "Admin",
      lastName: "MACE",
      email: adminEmail,
      phone: "+58 412 000 0000",
      passwordHash,
      role: Role.ADMIN,
      consentAcceptedAt: new Date(),
      consentVersion: "1.0",
    },
  });

  await prisma.setting.upsert({
    where: { key: "exchange_rate_bs" },
    update: {},
    create: { key: "exchange_rate_bs", value: "45.00" },
  });

  await prisma.setting.upsert({
    where: { key: "store_hours" },
    update: {},
    create: {
      key: "store_hours",
      value: "CC Paseo Las Delicias, Local 14 · Lun a Sáb 10:00 AM - 6:00 PM",
    },
  });

  await prisma.setting.upsert({
    where: { key: "pago_movil_info" },
    update: {},
    create: {
      key: "pago_movil_info",
      value: "Banesco (0134) · 0412-555-0192 · V-25.432.100",
    },
  });

  await prisma.setting.upsert({
    where: { key: "zelle_info" },
    update: {},
    create: {
      key: "zelle_info",
      value: "pagos@maceaccesorios.com (MACE Accesorios C.A.)",
    },
  });

  const categoriesData = [
    {
      name: "Carteras",
      slug: "carteras",
      isHighlight: true,
      sortOrder: 1,
      coverImage: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
    },
    {
      name: "Playa",
      slug: "playa",
      isHighlight: true,
      sortOrder: 2,
      coverImage: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80",
    },
    {
      name: "Protección",
      slug: "proteccion",
      isHighlight: true,
      sortOrder: 3,
      coverImage: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80",
    },
    {
      name: "Bazares",
      slug: "bazares",
      isHighlight: false,
      sortOrder: 4,
      coverImage: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600&q=80",
    },
    {
      name: "EarCuffs",
      slug: "earcuffs",
      isHighlight: true,
      sortOrder: 5,
      coverImage: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80",
    },
    {
      name: "Collares",
      slug: "collares",
      isHighlight: true,
      sortOrder: 6,
      coverImage: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80",
    },
    {
      name: "Relojes",
      slug: "relojes",
      isHighlight: false,
      sortOrder: 7,
      coverImage: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80",
    },
    {
      name: "Correas",
      slug: "correas",
      isHighlight: false,
      sortOrder: 8,
      coverImage: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80",
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        isHighlight: cat.isHighlight,
        sortOrder: cat.sortOrder,
        coverImage: cat.coverImage,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        isHighlight: cat.isHighlight,
        sortOrder: cat.sortOrder,
        coverImage: cat.coverImage,
      },
    });
    categories[cat.slug] = created.id;
  }

  const productsData = [
    {
      name: "Collar Ojo Turco",
      slug: "collar-ojo-turco",
      sku: "MACE-COL-001",
      description: "Collar delicado en acero inoxidable bañado en oro 18k con dije de ojo turco protector en nácar y cristal.",
      careNotes: "Evitar contacto directo con perfumes y cremas. Guardar en su bolsita de tela.",
      material: "Acero inoxidable 316L / Baño oro 18k",
      weightGrams: 12,
      priceUsd: 14.0,
      saleUsd: null,
      tags: ["proteccion", "oro", "diario"],
      isFeatured: true,
      isNew: true,
      categorySlug: "proteccion",
      image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      variants: [
        { name: "Dorado · 40cm", color: "Dorado", size: "40cm", stock: 12 },
        { name: "Dorado · 45cm", color: "Dorado", size: "45cm", stock: 8 },
      ],
    },
    {
      name: "EarCuff Perlas Mía",
      slug: "earcuff-perlas-mia",
      sku: "MACE-EAR-002",
      description: "EarCuff sin necesidad de perforación con mini perlas cultivadas y acabado dorado suave.",
      careNotes: "Ajustar con suavidad sin doblar en exceso.",
      material: "Acero inoxidable y perlas sintéticas",
      weightGrams: 6,
      priceUsd: 8.5,
      saleUsd: null,
      tags: ["perlas", "earcuff", "elegante"],
      isFeatured: true,
      isNew: true,
      categorySlug: "earcuffs",
      image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
      variants: [{ name: "Dorado Único", color: "Dorado", size: "Única", stock: 18 }],
    },
    {
      name: "Aretes Aro Brisa",
      slug: "aretes-aro-brisa",
      sku: "MACE-ARE-003",
      description: "Aros ligeros texturizados ideales para combinar con EarCuffs y looks de día o noche.",
      material: "Acero quirúrgico hipoalergénico",
      weightGrams: 9,
      priceUsd: 12.0,
      saleUsd: 9.5,
      tags: ["aros", "oferta", "hipoalergenico"],
      isFeatured: true,
      isNew: false,
      categorySlug: "earcuffs",
      image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80",
      variants: [
        { name: "Dorado 20mm", color: "Dorado", size: "20mm", stock: 10 },
        { name: "Plateado 20mm", color: "Plateado", size: "20mm", stock: 7 },
      ],
    },
    {
      name: "Tobillera Playa",
      slug: "tobillera-playa",
      sku: "MACE-PLA-004",
      description: "Tobillera resistente al agua de mar y piscina con cuentas cálidas y caracoles dorados.",
      material: "Acero inoxidable waterproof",
      weightGrams: 10,
      priceUsd: 10.0,
      saleUsd: null,
      tags: ["playa", "waterproof", "verano"],
      isFeatured: true,
      isNew: true,
      categorySlug: "playa",
      image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
      variants: [{ name: "Ajustable 22-26cm", color: "Dorado/Arena", size: "Ajustable", stock: 15 }],
    },
    {
      name: "Pulsera Trébol Nácar",
      slug: "pulsera-trebol-nacar",
      sku: "MACE-PRO-005",
      description: "Pulsera fina con dije de trébol de cuatro hojas en nácar blanco y cadena eslabón fino.",
      material: "Acero 316L + Nácar natural",
      weightGrams: 8,
      priceUsd: 13.5,
      saleUsd: null,
      tags: ["trebol", "nacar", "suerte"],
      isFeatured: true,
      isNew: false,
      categorySlug: "proteccion",
      image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
      variants: [{ name: "Blanco / Dorado", color: "Dorado", size: "17cm + 3cm", stock: 14 }],
    },
    {
      name: "Reloj Moca Minimal",
      slug: "reloj-moca-minimal",
      sku: "MACE-REL-006",
      description: "Reloj de esfera limpia crema con correa en tono moca chocolate y detalles dorados.",
      material: "Aleación pulida / Correa cuero sintético",
      weightGrams: 42,
      priceUsd: 28.0,
      saleUsd: null,
      tags: ["reloj", "moca", "minimal"],
      isFeatured: true,
      isNew: true,
      categorySlug: "relojes",
      image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&q=80",
      variants: [{ name: "Moca / Esfera Crema", color: "Moca", size: "32mm", stock: 6 }],
    },
    {
      name: "Cartera Mini Gala",
      slug: "cartera-mini-gala",
      sku: "MACE-CAR-007",
      description: "Cartera crossbody compacta en tono crema cálido con herraje dorado y correa desmontable.",
      material: "Cuero vegano texturizado",
      weightGrams: 310,
      priceUsd: 34.0,
      saleUsd: 29.0,
      tags: ["cartera", "crossbody", "evento"],
      isFeatured: true,
      isNew: false,
      categorySlug: "carteras",
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
      variants: [
        { name: "Crema", color: "Crema", size: "Mini", stock: 5 },
        { name: "Moca", color: "Moca", size: "Mini", stock: 4 },
      ],
    },
    {
      name: "Correa Moca Oro",
      slug: "correa-moca-oro",
      sku: "MACE-COR-008",
      description: "Correa clásica en tono moca con hebilla geométrica dorada para elevar cualquier pantalón o vestido.",
      material: "Cuero vegano + Hebilla metálica",
      weightGrams: 140,
      priceUsd: 16.0,
      saleUsd: null,
      tags: ["correa", "moca", "basico"],
      isFeatured: false,
      isNew: false,
      categorySlug: "correas",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
      variants: [
        { name: "S/M (95cm)", color: "Moca", size: "S/M", stock: 9 },
        { name: "M/L (105cm)", color: "Moca", size: "M/L", stock: 7 },
      ],
    },
    {
      name: "Collar Capas Sol",
      slug: "collar-capas-sol",
      sku: "MACE-COL-009",
      description: "Set de dos cadenas en capas con medalla solar grabada, listas para usar juntas o separadas.",
      material: "Acero inoxidable dorado",
      weightGrams: 16,
      priceUsd: 18.0,
      saleUsd: null,
      tags: ["capas", "sol", "collar"],
      isFeatured: false,
      isNew: true,
      categorySlug: "collares",
      image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
      variants: [{ name: "Dorado 38+44cm", color: "Dorado", size: "Doble", stock: 11 }],
    },
    {
      name: "EarCuff Triple Acero",
      slug: "earcuff-triple-acero",
      sku: "MACE-EAR-010",
      description: "Diseño arquitectónico de tres aros paralelos en acero pulido, cómodo para todo el día.",
      material: "Acero inoxidable 316L",
      weightGrams: 5,
      priceUsd: 7.5,
      saleUsd: null,
      tags: ["earcuff", "acero", "moderno"],
      isFeatured: false,
      isNew: false,
      categorySlug: "earcuffs",
      image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&q=80",
      variants: [
        { name: "Dorado", color: "Dorado", size: "Única", stock: 20 },
        { name: "Plateado", color: "Plateado", size: "Única", stock: 15 },
      ],
    },
    {
      name: "Amuleto Mano de Fátima",
      slug: "amuleto-mano-de-fatima",
      sku: "MACE-PRO-011",
      description: "Collar protector con dije Hamsa calado y microcircones brillantes.",
      material: "Acero inoxidable + Circones",
      weightGrams: 11,
      priceUsd: 15.0,
      saleUsd: null,
      tags: ["proteccion", "hamsa", "regalo"],
      isFeatured: false,
      isNew: false,
      categorySlug: "proteccion",
      image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800&q=80",
      variants: [{ name: "Dorado 42cm", color: "Dorado", size: "42cm", stock: 9 }],
    },
    {
      name: "Reloj Terracota Slim",
      slug: "reloj-terracota-slim",
      sku: "MACE-REL-012",
      description: "Caja delgada dorada con correa en tono terracota rosado suave, femenino y versátil.",
      material: "Acero / Correa suave",
      weightGrams: 38,
      priceUsd: 26.0,
      saleUsd: 22.0,
      tags: ["reloj", "terracota", "oferta"],
      isFeatured: false,
      isNew: true,
      categorySlug: "relojes",
      image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80",
      variants: [{ name: "Terracota / Dorado", color: "Terracota", size: "28mm", stock: 5 }],
    },
  ];

  for (const p of productsData) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        description: p.description,
        careNotes: p.careNotes,
        material: p.material,
        weightGrams: p.weightGrams,
        priceUsd: p.priceUsd,
        saleUsd: p.saleUsd,
        tags: p.tags,
        isFeatured: p.isFeatured,
        isNew: p.isNew,
        isPublished: true,
        categoryId: categories[p.categorySlug],
        images: {
          create: [{ url: p.image, isPrimary: true, sortOrder: 0 }],
        },
        variants: {
          create: p.variants,
        },
      },
    });
  }

  await prisma.coupon.upsert({
    where: { code: "MACE10" },
    update: {},
    create: {
      code: "MACE10",
      isPercent: true,
      value: 10,
      minUsd: 20,
      maxUses: 100,
      isActive: true,
    },
  });

  console.log("Seed completado: Admin, 8 categorías, 12 productos, cupón MACE10.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
