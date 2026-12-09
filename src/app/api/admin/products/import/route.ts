import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import * as XLSX from "xlsx";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseSheetBoolean, slugifyText } from "@/lib/product-sheet";

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Selecciona un archivo Excel (.xlsx) o CSV (.csv)." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "El archivo supera el límite máximo de 5 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return NextResponse.json(
        { error: "El archivo no contiene hojas válidas." },
        { status: 400 }
      );
    }

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      workbook.Sheets[firstSheetName],
      { defval: "" }
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "La hoja está vacía." },
        { status: 400 }
      );
    }

    if (rows.length > 500) {
      return NextResponse.json(
        { error: "Máximo 500 productos por importación." },
        { status: 400 }
      );
    }

    let created = 0;
    let updated = 0;
    const errors: Array<{ row: number; sku: string; message: string }> = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const rowNum = i + 2; // +1 header, 1-indexed
      const sku = String(r.sku ?? "").trim().toUpperCase();
      const name = String(r.name ?? "").trim();
      const priceUsd = Number(String(r.priceUsd ?? "").replace(",", "."));

      if (!sku || !name || !Number.isFinite(priceUsd) || priceUsd <= 0) {
        errors.push({
          row: rowNum,
          sku: sku || "(sin SKU)",
          message: "Falta sku, name o priceUsd válido (> 0).",
        });
        continue;
      }

      const categoryName = String(r.category ?? "General").trim() || "General";
      const categorySlug = slugifyText(categoryName) || "general";
      const category = await prisma.category.upsert({
        where: { slug: categorySlug },
        update: {},
        create: {
          name: categoryName,
          slug: categorySlug,
          isHighlight: false,
          isPublished: true,
          coverImage: DEFAULT_FALLBACK_IMAGE,
        },
      });

      const saleRaw = String(r.saleUsd ?? "").trim().replace(",", ".");
      const saleUsd =
        saleRaw && Number.isFinite(Number(saleRaw)) && Number(saleRaw) > 0
          ? Number(saleRaw)
          : null;

      const weightRaw = String(r.weightGrams ?? "").trim();
      const weightGrams =
        weightRaw && Number.isFinite(Number(weightRaw))
          ? Math.max(0, Math.round(Number(weightRaw)))
          : null;

      const stockRaw = Number(r.stock ?? 0);
      const stock = Number.isFinite(stockRaw) ? Math.max(0, Math.round(stockRaw)) : 0;

      const tags = String(r.tags ?? "")
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      const rawImages = String(r.imageUrls ?? "")
        .split(/[|,\n]/)
        .map((u) => u.trim())
        .filter((u) => {
          try {
            new URL(u);
            return true;
          } catch {
            return false;
          }
        });
      const imageUrls =
        rawImages.length > 0 ? rawImages : [DEFAULT_FALLBACK_IMAGE];

      const description =
        String(r.description ?? "").trim() ||
        `${name} — pieza de MACE Accesorios.`;
      const material = String(r.material ?? "").trim() || null;
      const careNotes = String(r.careNotes ?? "").trim() || null;
      const variantName = String(r.variantName ?? "").trim() || "Única";
      const color = String(r.color ?? "").trim() || null;
      const size = String(r.size ?? "").trim() || null;
      const isNew = parseSheetBoolean(r.isNew, true);
      const isFeatured = parseSheetBoolean(r.isFeatured, false);
      const isPublished = parseSheetBoolean(r.isPublished, true);

      const existing = await prisma.product.findUnique({
        where: { sku },
        include: { variants: true },
      });

      if (existing) {
        await prisma.$transaction(async (tx) => {
          await tx.product.update({
            where: { id: existing.id },
            data: {
              name,
              description,
              material,
              careNotes,
              weightGrams,
              priceUsd,
              saleUsd,
              tags,
              isNew,
              isFeatured,
              isPublished,
              deletedAt: null,
              categoryId: category.id,
            },
          });

          if (existing.variants[0]) {
            await tx.productVariant.update({
              where: { id: existing.variants[0].id },
              data: { name: variantName, color, size, stock },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: existing.id,
                name: variantName,
                color,
                size,
                stock,
              },
            });
          }

          if (rawImages.length > 0) {
            await tx.productImage.deleteMany({
              where: { productId: existing.id },
            });
            await tx.productImage.createMany({
              data: imageUrls.map((url, idx) => ({
                productId: existing.id,
                url,
                isPrimary: idx === 0,
                sortOrder: idx,
              })),
            });
          }
        });
        updated += 1;
      } else {
        const slug = `${slugifyText(name) || "producto"}-${sku
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")}`;

        const createdProd = await prisma.product.create({
          data: {
            sku,
            name,
            slug,
            description,
            material,
            careNotes,
            weightGrams,
            priceUsd,
            saleUsd,
            tags,
            isNew,
            isFeatured,
            isPublished,
            categoryId: category.id,
            images: {
              create: imageUrls.map((url, idx) => ({
                url,
                isPrimary: idx === 0,
                sortOrder: idx,
              })),
            },
            variants: {
              create: [{ name: variantName, color, size, stock }],
            },
          },
          include: { variants: true },
        });

        if (createdProd.variants[0]) {
          await prisma.inventoryMovement.create({
            data: {
              variantId: createdProd.variants[0].id,
              userId: session.user.id,
              delta: stock,
              reason: "Importación masiva Excel/CSV",
            },
          });
        }
        created += 1;
      }
    }

    revalidatePath("/admin/productos");
    revalidatePath("/admin/categorias");
    revalidatePath("/catalogo");
    revalidatePath("/");

    return NextResponse.json({ created, updated, errors });
  } catch (error) {
    console.error("[PRODUCT_IMPORT_ERROR]", error);
    return NextResponse.json(
      { error: "No se pudo procesar el archivo. Verifica el formato de las columnas." },
      { status: 500 }
    );
  }
}
