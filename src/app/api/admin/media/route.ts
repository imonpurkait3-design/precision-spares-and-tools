import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  uploadBufferToStorage
} from "@/lib/storage";
import { getClientIp } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { searchParams } = new URL(request.url);
  const folder = searchParams.get("folder")?.trim();
  const category = searchParams.get("category")?.trim();

  const assets = await prisma.mediaAsset.findMany({
    where: {
      ...(folder && folder !== "all" ? { folder } : {}),
      ...(category && category !== "all" ? { category } : {})
    },
    include: {
      _count: { select: { productImages: true, galleryImages: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ assets });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const formData = await request.formData();
  const files = formData.getAll("files").filter((f): f is File => f instanceof File);
  const folder = String(formData.get("folder") || "products").trim();
  const category = String(formData.get("category") || "Product Photography").trim();

  if (files.length === 0) {
    return NextResponse.json({ error: "No image files provided." }, { status: 400 });
  }

  const created = [];
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type for ${file.name}. Allowed: JPEG, PNG, WebP, AVIF.` },
        { status: 400 }
      );
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: `${file.name} exceeds the 8 MB upload limit.` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await uploadBufferToStorage({
      buffer,
      fileName: file.name,
      mimeType: file.type,
      folder
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        title: file.name.replace(/\.[^.]+$/, ""),
        fileName: file.name,
        url: stored.url,
        storageProvider: stored.storageProvider,
        storageKey: stored.storageKey,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
        folder,
        category,
        altText: file.name.replace(/\.[^.]+$/, "")
      }
    });
    created.push(asset);
  }

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "MEDIA_UPLOADED",
    entityType: "MediaAsset",
    details: { count: created.length, folder, category },
    ipAddress: getClientIp(request.headers)
  });

  return NextResponse.json({ assets: created }, { status: 201 });
}
