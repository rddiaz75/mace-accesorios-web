export const PRODUCT_SHEET_COLUMNS = [
  "sku",
  "name",
  "category",
  "description",
  "material",
  "careNotes",
  "weightGrams",
  "priceUsd",
  "saleUsd",
  "tags",
  "variantName",
  "color",
  "size",
  "stock",
  "imageUrls",
  "isNew",
  "isFeatured",
  "isPublished",
] as const;

export type ProductSheetRow = Record<(typeof PRODUCT_SHEET_COLUMNS)[number], string | number>;

export const TEMPLATE_EXAMPLE_ROWS: ProductSheetRow[] = [
  {
    sku: "MACE-EJ-101",
    name: "Collar Corazón Dorado (Ejemplo)",
    category: "Collares",
    description: "Collar fino en acero inoxidable bañado en oro 18k con dije de corazón.",
    material: "Acero inoxidable 316L",
    careNotes: "Evitar contacto directo con perfumes o cremas.",
    weightGrams: 10,
    priceUsd: 15.5,
    saleUsd: 12.9,
    tags: "oro, diario, regalo",
    variantName: "Dorado · 42cm",
    color: "Dorado",
    size: "42cm",
    stock: 10,
    imageUrls: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    isNew: "SI",
    isFeatured: "SI",
    isPublished: "SI",
  },
  {
    sku: "MACE-EJ-102",
    name: "Pulsera Protección Hilo (Ejemplo)",
    category: "Protección",
    description: "Pulsera ajustable con dije de ojo turco protector.",
    material: "Hilo chino y acero dorado",
    careNotes: "Resistente al agua.",
    weightGrams: 5,
    priceUsd: 9.0,
    saleUsd: "",
    tags: "proteccion, amuleto",
    variantName: "Rojo / Dorado",
    color: "Rojo",
    size: "Ajustable",
    stock: 15,
    imageUrls: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
    isNew: "SI",
    isFeatured: "NO",
    isPublished: "SI",
  },
];

export function parseSheetBoolean(val: unknown, fallback = false): boolean {
  if (typeof val === "boolean") return val;
  const s = String(val ?? "").trim().toUpperCase();
  if (!s) return fallback;
  if (["SI", "SÍ", "TRUE", "1", "YES", "Y"].includes(s)) return true;
  if (["NO", "FALSE", "0", "N"].includes(s)) return false;
  return fallback;
}

export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
