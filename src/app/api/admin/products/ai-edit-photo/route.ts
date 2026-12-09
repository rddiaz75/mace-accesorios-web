import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { put } from "@vercel/blob";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const aiEditSchema = z.object({
  productId: z.string().min(1),
  sourceImageUrl: z.string().url("URL de imagen de origen inválida"),
  prompt: z.string().trim().min(5, "El prompt es demasiado corto").max(1500),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    return NextResponse.json(
      {
        error:
          "Falta GEMINI_API_KEY en las variables de entorno de Vercel para usar Gemini (NanoBanana).",
      },
      { status: 503 }
    );
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "Falta BLOB_READ_WRITE_TOKEN para guardar la imagen generada." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = aiEditSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos inválidos para editar la imagen." },
      { status: 400 }
    );
  }

  const { productId, sourceImageUrl, prompt } = parsed.data;

  try {
    const imgRes = await fetch(sourceImageUrl);
    if (!imgRes.ok) {
      return NextResponse.json(
        { error: "No se pudo descargar la imagen de origen." },
        { status: 400 }
      );
    }

    const mimeType =
      imgRes.headers.get("content-type")?.split(";")[0] || "image/jpeg";
    const sourceBuffer = Buffer.from(await imgRes.arrayBuffer());
    const sourceBase64 = sourceBuffer.toString("base64");

    const model = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(geminiKey)}`;

    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: sourceBase64,
                },
              },
              {
                text: `Edit/restage the exact jewelry/accessory product shown in the reference photo according to this prompt, keeping the product identical and removing any watermarks: ${prompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ["IMAGE"],
        },
      }),
    });

    if (!geminiRes.ok) {
      const errDetail = await geminiRes.text().catch(() => "");
      console.error("[GEMINI_IMAGE_ERROR]", geminiRes.status, errDetail);
      return NextResponse.json(
        {
          error: `Gemini API respondió con error (${geminiRes.status}). Verifica tu GEMINI_API_KEY y modelo (${model}).`,
        },
        { status: 502 }
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            inlineData?: { mimeType?: string; data?: string };
          }>;
        };
      }>;
    };

    const imagePart = data.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data
    );

    if (!imagePart?.inlineData?.data) {
      return NextResponse.json(
        { error: "Gemini no devolvió ninguna imagen en la respuesta." },
        { status: 502 }
      );
    }

    const outMime = imagePart.inlineData.mimeType || "image/png";
    const outExt = outMime.includes("jpeg") ? "jpg" : "png";
    const outBuffer = Buffer.from(imagePart.inlineData.data, "base64");

    const blob = await put(
      `productos/ai-${productId}-${Date.now()}.${outExt}`,
      outBuffer,
      { access: "public", contentType: outMime }
    );

    await prisma.$transaction(async (tx) => {
      await tx.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false },
      });
      await tx.productImage.create({
        data: {
          productId,
          url: blob.url,
          isPrimary: true,
          sortOrder: 0,
        },
      });
    });

    revalidatePath("/admin/productos");
    revalidatePath("/catalogo");
    revalidatePath("/");

    return NextResponse.json({ url: blob.url, model }, { status: 201 });
  } catch (error) {
    console.error("[AI_EDIT_PHOTO_ERROR]", error);
    return NextResponse.json(
      { error: "Error interno al generar la imagen con Gemini." },
      { status: 500 }
    );
  }
}
