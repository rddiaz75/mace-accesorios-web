import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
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

    // 1. Conexión principal: Imgix Management / Upload API
    const imgixApiKey = process.env.IMGIX_API_KEY;
    const imgixSourceId = process.env.IMGIX_SOURCE_ID;
    const imgixDomain = process.env.IMGIX_DOMAIN;

    if (imgixApiKey && imgixSourceId && imgixDomain) {
      const ext = getExtension(file.type);
      const objectPath = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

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
      );

      if (!imgixRes.ok) {
        const errText = await imgixRes.text().catch(() => "");
        console.error("[IMGIX_UPLOAD_ERROR]", imgixRes.status, errText);
        return NextResponse.json(
          { error: "Error al subir la imagen a Imgix. Verifica tu API Key y Source ID." },
          { status: 502 }
        );
      }

      const cleanDomain = imgixDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");
      const url = `https://${cleanDomain}/${objectPath}?auto=format,compress`;
      return NextResponse.json({ url, provider: "imgix" }, { status: 201 });
    }

    // 2. Respaldo opcional: Cloudinary si está configurado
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

      if (!res.ok) {
        return NextResponse.json(
          { error: "Error al subir la imagen." },
          { status: 502 }
        );
      }

      const data = (await res.json()) as { secure_url: string };
      return NextResponse.json({ url: data.secure_url, provider: "cloudinary" }, { status: 201 });
    }

    return NextResponse.json(
      {
        error:
          "Configura IMGIX_API_KEY, IMGIX_SOURCE_ID e IMGIX_DOMAIN en las variables de entorno de Vercel para subir fotos.",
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
