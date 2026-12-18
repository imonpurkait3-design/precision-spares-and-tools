import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";
import { createClient } from "@supabase/supabase-js";

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif"
]);

export const ALLOWED_DRAWING_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/acad",
  "application/dxf",
  "application/octet-stream"
]);

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_DRAWING_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export interface StoredFileResult {
  url: string;
  storageProvider: "cloudinary" | "supabase" | "local";
  storageKey: string;
  sizeBytes: number;
  mimeType: string;
}

function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  const uid = crypto.randomBytes(6).toString("hex");
  return `${Date.now()}_${uid}_${base}`;
}

export async function uploadBufferToStorage(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  folder: string;
}): Promise<StoredFileResult> {
  const provider = (process.env.STORAGE_PROVIDER || "local").toLowerCase();
  const safeName = sanitizeFileName(params.fileName);

  if (
    provider === "cloudinary" &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    const resourceType = params.mimeType.startsWith("image/") ? "image" : "raw";
    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `precision-spares-and-tools/${params.folder}`,
            resource_type: resourceType,
            use_filename: true
          },
          (error, res) => {
            if (error || !res) return reject(error || new Error("Cloudinary upload failed"));
            resolve({ secure_url: res.secure_url, public_id: res.public_id });
          }
        );
        stream.end(params.buffer);
      }
    );

    return {
      url: result.secure_url,
      storageProvider: "cloudinary",
      storageKey: result.public_id,
      sizeBytes: params.buffer.length,
      mimeType: params.mimeType
    };
  }

  if (
    provider === "supabase" &&
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "precision-media";
    const key = `${params.folder}/${safeName}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(key, params.buffer, { contentType: params.mimeType, upsert: false });

    if (error) throw new Error(`Supabase storage upload failed: ${error.message}`);

    const { data } = supabase.storage.from(bucket).getPublicUrl(key);
    return {
      url: data.publicUrl,
      storageProvider: "supabase",
      storageKey: `${bucket}:${key}`,
      sizeBytes: params.buffer.length,
      mimeType: params.mimeType
    };
  }

  // Local fallback storage (development / self-hosted)
  const relDir = path.join("uploads", params.folder);
  const absDir = path.join(process.cwd(), "public", relDir);
  await fs.mkdir(absDir, { recursive: true });
  const absPath = path.join(absDir, safeName);
  await fs.writeFile(absPath, params.buffer);

  return {
    url: `/${relDir.replace(/\\/g, "/")}/${safeName}`,
    storageProvider: "local",
    storageKey: path.join(relDir, safeName),
    sizeBytes: params.buffer.length,
    mimeType: params.mimeType
  };
}

export async function deleteFromStorage(
  storageProvider: string,
  storageKey: string
): Promise<void> {
  if (!storageKey) return;

  if (
    storageProvider === "cloudinary" &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });
    await cloudinary.uploader.destroy(storageKey);
    return;
  }

  if (
    storageProvider === "supabase" &&
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    const [bucket, ...rest] = storageKey.split(":");
    const objectPath = rest.join(":");
    if (bucket && objectPath) {
      await supabase.storage.from(bucket).remove([objectPath]);
    }
    return;
  }

  if (storageProvider === "local") {
    const target = path.join(process.cwd(), "public", storageKey);
    await fs.unlink(target).catch(() => {});
  }
}
