import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import {
  generateIndustrialProductImage,
  getAiImageProviderStatus
} from "@/lib/ai-image";
import { uploadBufferToStorage } from "@/lib/storage";
import { getClientIp, slugify } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;
  return NextResponse.json(getAiImageProviderStatus());
}

// POST: Generate preview image (returns base64 preview without saving until approved)
export async function POST(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const status = getAiImageProviderStatus();
  if (!status.configured) {
    return NextResponse.json(
      { error: status.message, configured: false },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    productName?: string;
    productDescription?: string;
    category?: string;
    material?: string;
    customPrompt?: string;
  };

  if (!body.productName || !body.category) {
    return NextResponse.json(
      { error: "Product name and category are required." },
      { status: 400 }
    );
  }

  try {
    const result = await generateIndustrialProductImage({
      productName: body.productName,
      productDescription: body.productDescription || "",
      category: body.category,
      material: body.material || "",
      customPrompt: body.customPrompt || ""
    });

    return NextResponse.json({
      previewDataUrl: `data:${result.mimeType};base64,${result.buffer.toString("base64")}`,
      mimeType: result.mimeType,
      finalPrompt: result.finalPrompt,
      notice: "Illustrative AI-generated visual. Verify before publishing."
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI image generation failed." },
      { status: 502 }
    );
  }
}

// PUT: Approve & persist preview image to storage + MediaAsset (+ optional assign to product)
export async function PUT(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    previewDataUrl?: string;
    productName?: string;
    category?: string;
    finalPrompt?: string;
    assignToProductId?: string;
  };

  if (!body.previewDataUrl || !body.previewDataUrl.startsWith("data:image/")) {
    return NextResponse.json({ error: "Valid preview image data is required." }, { status: 400 });
  }

  const match = body.previewDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    return NextResponse.json({ error: "Malformed image payload." }, { status: 400 });
  }

  const mimeType = match[1];
  const buffer = Buffer.from(match[2], "base64");
  const ext = mimeType.includes("png") ? "png" : "webp";
  const fileName = `${slugify(body.productName || "ai-component")}.${ext}`;

  const stored = await uploadBufferToStorage({
    buffer,
    fileName,
    mimeType,
    folder: "ai-products"
  });

  const asset = await prisma.mediaAsset.create({
    data: {
      title: `${body.productName || "Industrial Component"} (AI Visual)`,
      fileName,
      url: stored.url,
      storageProvider: stored.storageProvider,
      storageKey: stored.storageKey,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      folder: "ai-products",
      category: body.category || "Product Photography",
      altText: `${body.productName || "Industrial component"} — illustrative visual`,
      isAiGenerated: true,
      aiPrompt: body.finalPrompt || null
    }
  });

  if (body.assignToProductId) {
    const count = await prisma.productImage.count({
      where: { productId: body.assignToProductId }
    });
    await prisma.productImage.create({
      data: {
        productId: body.assignToProductId,
        mediaAssetId: asset.id,
        url: asset.url,
        altText: asset.altText || asset.title,
        isPrimary: count === 0,
        isIllustrative: true,
        sortOrder: count
      }
    });
    revalidatePath("/products");
  }

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "AI_IMAGE_APPROVED",
    entityType: "MediaAsset",
    entityId: asset.id,
    details: { assignedProduct: body.assignToProductId || null },
    ipAddress: getClientIp(request.headers)
  });

  return NextResponse.json({ asset }, { status: 201 });
}
