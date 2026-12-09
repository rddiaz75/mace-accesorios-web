import { prisma } from "@/lib/prisma";
import {
  DEFAULT_EXCHANGE_RATE_BS,
  fetchBcvUsdRate,
  truncateTwoDecimals,
} from "@/lib/currency";

export interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  careNotes: string | null;
  material: string | null;
  priceUsd: number;
  saleUsd: number | null;
  isFeatured: boolean;
  isNew: boolean;
  isPublished?: boolean;
  category: { id: string; name: string; slug: string };
  imageUrl: string;
  images?: string[];
  variants: Array<{
    id: string;
    name: string;
    color: string | null;
    size: string | null;
    stock: number;
  }>;
}

export interface StoreCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  coverImage: string | null;
  productImages?: string[];
  isHighlight: boolean;
  isPublished?: boolean;
  sortOrder?: number;
}

const FALLBACK_CATEGORIES: StoreCategory[] = [
  { id: "cat-1", name: "Carteras", slug: "carteras", coverImage: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80", isHighlight: true },
  { id: "cat-2", name: "Playa", slug: "playa", coverImage: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80", isHighlight: true },
  { id: "cat-3", name: "Protección", slug: "proteccion", coverImage: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80", isHighlight: true },
  { id: "cat-4", name: "EarCuffs", slug: "earcuffs", coverImage: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80", isHighlight: true },
  { id: "cat-5", name: "Collares", slug: "collares", coverImage: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80", isHighlight: true },
  { id: "cat-6", name: "Relojes", slug: "relojes", coverImage: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80", isHighlight: false },
];

const FALLBACK_PRODUCTS: StoreProduct[] = [
  {
    id: "prod-1",
    name: "Collar Ojo Turco",
    slug: "collar-ojo-turco",
    sku: "MACE-COL-001",
    description: "Collar delicado en acero inoxidable bañado en oro 18k con dije de ojo turco protector en nácar y cristal.",
    careNotes: "Evitar contacto directo con perfumes y cremas.",
    material: "Acero inoxidable 316L / Baño oro 18k",
    priceUsd: 14,
    saleUsd: null,
    isFeatured: true,
    isNew: true,
    category: { id: "cat-3", name: "Protección", slug: "proteccion" },
    imageUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    variants: [{ id: "var-1", name: "Dorado · 40cm", color: "Dorado", size: "40cm", stock: 12 }],
  },
  {
    id: "prod-2",
    name: "EarCuff Perlas Mía",
    slug: "earcuff-perlas-mia",
    sku: "MACE-EAR-002",
    description: "EarCuff sin perforación con mini perlas cultivadas y acabado dorado suave.",
    careNotes: "Ajustar con suavidad.",
    material: "Acero inoxidable y perlas",
    priceUsd: 8.5,
    saleUsd: null,
    isFeatured: true,
    isNew: true,
    category: { id: "cat-4", name: "EarCuffs", slug: "earcuffs" },
    imageUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    variants: [{ id: "var-2", name: "Dorado Único", color: "Dorado", size: "Única", stock: 18 }],
  },
  {
    id: "prod-3",
    name: "Aretes Aro Brisa",
    slug: "aretes-aro-brisa",
    sku: "MACE-ARE-003",
    description: "Aros ligeros texturizados ideales para combinar con EarCuffs.",
    careNotes: null,
    material: "Acero quirúrgico hipoalergénico",
    priceUsd: 12,
    saleUsd: 9.5,
    isFeatured: true,
    isNew: false,
    category: { id: "cat-4", name: "EarCuffs", slug: "earcuffs" },
    imageUrl: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80",
    variants: [{ id: "var-3", name: "Dorado 20mm", color: "Dorado", size: "20mm", stock: 10 }],
  },
  {
    id: "prod-4",
    name: "Reloj Moca Minimal",
    slug: "reloj-moca-minimal",
    sku: "MACE-REL-006",
    description: "Reloj de esfera limpia crema con correa en tono moca chocolate y detalles dorados.",
    careNotes: "Resistente a salpicaduras.",
    material: "Aleación pulida / Cuero sintético",
    priceUsd: 28,
    saleUsd: null,
    isFeatured: true,
    isNew: true,
    category: { id: "cat-6", name: "Relojes", slug: "relojes" },
    imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&q=80",
    variants: [{ id: "var-4", name: "Moca / Crema", color: "Moca", size: "32mm", stock: 6 }],
  },
  {
    id: "prod-5",
    name: "Cartera Mini Gala",
    slug: "cartera-mini-gala",
    sku: "MACE-CAR-007",
    description: "Cartera crossbody compacta en tono crema cálido con herraje dorado.",
    careNotes: "Limpiar con paño seco.",
    material: "Cuero vegano texturizado",
    priceUsd: 34,
    saleUsd: 29,
    isFeatured: true,
    isNew: false,
    category: { id: "cat-1", name: "Carteras", slug: "carteras" },
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
    variants: [{ id: "var-5", name: "Crema", color: "Crema", size: "Mini", stock: 5 }],
  },
  {
    id: "prod-6",
    name: "Tobillera Playa",
    slug: "tobillera-playa",
    sku: "MACE-PLA-004",
    description: "Tobillera resistente al agua de mar y piscina con cuentas cálidas y caracoles dorados.",
    careNotes: "Enjuagar con agua dulce luego del mar.",
    material: "Acero inoxidable waterproof",
    priceUsd: 10,
    saleUsd: null,
    isFeatured: true,
    isNew: true,
    category: { id: "cat-2", name: "Playa", slug: "playa" },
    imageUrl: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
    variants: [{ id: "var-6", name: "Ajustable 22-26cm", color: "Dorado", size: "Ajustable", stock: 15 }],
  },
];

export async function getExchangeRateConfig(): Promise<{
  rate: number;
  isAuto: boolean;
  fechaHora?: string;
}> {
  let manualRate = DEFAULT_EXCHANGE_RATE_BS;
  let isAuto = false;

  try {
    const settings = await prisma.setting.findMany({
      where: { key: { in: ["exchange_rate_bs", "exchange_rate_auto"] } },
    });
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
    if (map.exchange_rate_bs) {
      manualRate = truncateTwoDecimals(parseFloat(map.exchange_rate_bs));
    }
    isAuto = map.exchange_rate_auto === "true";
  } catch {
    return { rate: manualRate, isAuto: false };
  }

  if (isAuto) {
    const live = await fetchBcvUsdRate();
    if (live) {
      return { rate: live.rate, isAuto: true, fechaHora: live.fechaHora };
    }
  }

  return { rate: manualRate, isAuto };
}

export async function getExchangeRate(): Promise<number> {
  const cfg = await getExchangeRateConfig();
  return cfg.rate;
}

export async function getCategories(options?: {
  includeHidden?: boolean;
}): Promise<StoreCategory[]> {
  try {
    const rows = await prisma.category.findMany({
      where: options?.includeHidden ? {} : { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        products: {
          where: { isPublished: true, deletedAt: null },
          select: {
            images: {
              where: { isPrimary: true },
              take: 1,
              select: { url: true },
            },
          },
        },
      },
    });
    if (rows.length === 0 && !options?.includeHidden) {
      return FALLBACK_CATEGORIES;
    }
    return rows.map((cat) => {
      const productImages = cat.products
        .map((p) => p.images[0]?.url)
        .filter((u): u is string => Boolean(u));
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        coverImage: cat.coverImage,
        productImages,
        isHighlight: cat.isHighlight,
        isPublished: cat.isPublished,
        sortOrder: cat.sortOrder,
      };
    });
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function getProducts(filters?: {
  categorySlug?: string;
  query?: string;
  featuredOnly?: boolean;
  includeUnpublished?: boolean;
  publishedOnly?: boolean;
}): Promise<StoreProduct[]> {
  try {
    const rows = await prisma.product.findMany({
      where: {
        ...(filters?.includeUnpublished
          ? filters?.publishedOnly === false
            ? { isPublished: false }
            : {}
          : { isPublished: true }),
        deletedAt: null,
        ...(filters?.featuredOnly ? { isFeatured: true } : {}),
        ...(filters?.categorySlug
          ? { category: { slug: filters.categorySlug } }
          : {}),
        ...(filters?.query
          ? {
              OR: [
                { name: { contains: filters.query, mode: "insensitive" } },
                { sku: { contains: filters.query, mode: "insensitive" } },
                { description: { contains: filters.query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
      orderBy: { createdAt: "desc" },
    });

    if (
      rows.length === 0 &&
      !filters?.categorySlug &&
      !filters?.query &&
      !filters?.includeUnpublished
    ) {
      return FALLBACK_PRODUCTS;
    }

    return rows.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      description: p.description,
      careNotes: p.careNotes,
      material: p.material,
      priceUsd: Number(p.priceUsd),
      saleUsd: p.saleUsd ? Number(p.saleUsd) : null,
      isFeatured: p.isFeatured,
      isNew: p.isNew,
      isPublished: p.isPublished,
      category: p.category,
      imageUrl:
        p.images.find((i) => i.isPrimary)?.url ||
        p.images[0]?.url ||
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      images: p.images.map((i) => i.url),
      variants: p.variants,
    }));
  } catch {
    let list = FALLBACK_PRODUCTS;
    if (filters?.categorySlug) {
      list = list.filter((p) => p.category.slug === filters.categorySlug);
    }
    if (filters?.query) {
      const q = filters.query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    return list;
  }
}

export async function getProductBySlug(slug: string): Promise<StoreProduct | null> {
  try {
    const p = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
    });
    if (!p || !p.isPublished || p.deletedAt) return null;
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      description: p.description,
      careNotes: p.careNotes,
      material: p.material,
      priceUsd: Number(p.priceUsd),
      saleUsd: p.saleUsd ? Number(p.saleUsd) : null,
      isFeatured: p.isFeatured,
      isNew: p.isNew,
      category: p.category,
      imageUrl:
        p.images.find((i) => i.isPrimary)?.url ||
        p.images[0]?.url ||
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      images: p.images.map((i) => i.url),
      variants: p.variants,
    };
  } catch {
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
}
