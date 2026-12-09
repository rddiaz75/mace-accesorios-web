import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import * as XLSX from "xlsx";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  PRODUCT_SHEET_COLUMNS,
  ProductSheetRow,
  TEMPLATE_EXAMPLE_ROWS,
} from "@/lib/product-sheet";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const mode = searchParams.get("mode") === "all" ? "all" : "template";

  let rows: ProductSheetRow[] = TEMPLATE_EXAMPLE_ROWS;

  if (mode === "all") {
    const products = await prisma.product.findMany({
      where: { deletedAt: null },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: true,
      },
      orderBy: { createdAt: "desc" },
    });

    rows = products.map((p) => {
      const v = p.variants[0];
      return {
        sku: p.sku,
        name: p.name,
        category: p.category.name,
        description: p.description,
        material: p.material || "",
        careNotes: p.careNotes || "",
        weightGrams: p.weightGrams ?? "",
        priceUsd: Number(p.priceUsd),
        saleUsd: p.saleUsd !== null ? Number(p.saleUsd) : "",
        tags: p.tags.join(", "),
        variantName: v?.name || "Única",
        color: v?.color || "",
        size: v?.size || "",
        stock: v?.stock ?? 0,
        imageUrls: p.images.map((i) => i.url).join(" | "),
        isNew: p.isNew ? "SI" : "NO",
        isFeatured: p.isFeatured ? "SI" : "NO",
        isPublished: p.isPublished ? "SI" : "NO",
      };
    });
  }

  const worksheet = XLSX.utils.json_to_sheet(rows, {
    header: [...PRODUCT_SHEET_COLUMNS],
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Productos");

  if (format === "csv") {
    const csv = "\uFEFF" + XLSX.utils.sheet_to_csv(worksheet);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="mace-productos-${mode}.csv"`,
      },
    });
  }

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="mace-productos-${mode}.xlsx"`,
    },
  });
}
