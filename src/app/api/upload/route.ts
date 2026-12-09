import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { put } from "@vercel/blob";
import { authOptions } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function getExtension(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`upload:${ip}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Límite de subidas excedido. Intenta en un minuto." },
        { status: 429 }
      );
    }

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para subir archivos." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "productos").replace(
      /[^a-z0-9_-]/gi,
      ""
    );

    if (folder === "productos" && session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Solo administradores pueden subir fotos de productos." },
        { status: 403 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Archivo no encontrado." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Formato no permitido. Solo JPG, PNG, WebP o HEIC." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "El archivo supera el límite máximo de 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const ext = getExtension(file.type);
    const objectPath = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    // 1. Intentar subida directa a Imgix si está configurado con origen escribible
    const imgixApiKey = process.env.IMGIX_API_KEY;
    const imgixSourceId = process.env.IMGIX_SOURCE_ID;
    const imgixDomain = process.env.IMGIX_DOMAIN;

    if (imgixApiKey && imgixSourceId && imgixDomain) {
      const imgixRes = await fetch(
        `https://api.imgix.com/api/v1/sources/${encodeURIComponent(
          imgixSourceId
        )}/upload/${objectPath}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${imgixApiKey}`,
            "Content-Type": file.type,
          },
          body: buffer,
        }
      ).catch(() => null);

      if (imgixRes?.ok) {
        const cleanDomain = imgixDomain
          .replace(/^https?:\/\//, "")
          .replace(/\/$/, "");
        const url = `https://${cleanDomain}/${objectPath}?auto=format,compress`;
        return NextResponse.json({ url, provider: "imgix" }, { status: 201 });
      }
    }

    // 2. Respaldo gestionado en Vercel Blob (BLOB_READ_WRITE_TOKEN)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(objectPath, buffer, {
        access: "public",
        contentType: file.type,
      });
      return NextResponse.json(
        { url: blob.url, provider: "vercel-blob" },
        { status: 201 }
      );
    }

    // 3. Respaldo opcional: Cloudinary
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (cloudName && apiKey && apiSecret) {
      const base64 = buffer.toString("base64");
      const dataUri = `data:${file.type};base64,${base64}`;
      const timestamp = Math.floor(Date.now() / 1000);
      const crypto = await import("crypto");
      const cloudFolder = `mace_${folder}`;
      const signaturePayload = `folder=${cloudFolder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto
        .createHash("sha1")
        .update(signaturePayload)
        .digest("hex");

      const uploadBody = new FormData();
      uploadBody.append("file", dataUri);
      uploadBody.append("api_key", apiKey);
      uploadBody.append("timestamp", String(timestamp));
      uploadBody.append("folder", cloudFolder);
      uploadBody.append("signature", signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: uploadBody }
      );

      if (res.ok) {
        const data = (await res.json()) as { secure_url: string };
        return NextResponse.json(
          { url: data.secure_url, provider: "cloudinary" },
          { status: 201 }
        );
      }
    }

    return NextResponse.json(
      {
        error:
          "No hay proveedor de almacenamiento activo (Imgix Storage rechazó la escritura y falta BLOB_READ_WRITE_TOKEN).",
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("[UPLOAD_ERROR]", error);
    return NextResponse.json(
      { error: "Error interno al procesar la imagen." },
      { status: 500 }
    );
  }
}
