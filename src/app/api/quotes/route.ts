import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { quoteRequestSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateEnquiryNumber, getClientIp } from "@/lib/utils";
import {
  ALLOWED_DRAWING_TYPES,
  MAX_DRAWING_SIZE_BYTES,
  uploadBufferToStorage
} from "@/lib/storage";
import { sendAdminNotificationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`quote:${ip}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many quote requests. Please try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const contentType = request.headers.get("content-type") || "";
  let rawFields: Record<string, string> = {};
  let drawingFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    formData.forEach((value, key) => {
      if (typeof value === "string") rawFields[key] = value;
      else if (key === "drawing" && value.size > 0) drawingFile = value;
    });
  } else {
    rawFields = (await request.json().catch(() => ({}))) as Record<string, string>;
  }

  const parsed = quoteRequestSchema.safeParse(rawFields);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  let drawingUrl: string | null = null;
  let drawingFileName: string | null = null;

  if (drawingFile) {
    const file = drawingFile as File;
    if (file.size > MAX_DRAWING_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Reference drawing exceeds the 15 MB size limit." },
        { status: 400 }
      );
    }
    if (file.type && !ALLOWED_DRAWING_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported drawing file format. Upload PDF, PNG, JPG, WEBP, DWG, or DXF." },
        { status: 400 }
      );
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const stored = await uploadBufferToStorage({
      buffer: buf,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      folder: "quote-drawings"
    });
    drawingUrl = stored.url;
    drawingFileName = file.name;
  }

  const data = parsed.data;
  const enquiryNumber = generateEnquiryNumber();

  const quote = await prisma.quoteRequest.create({
    data: {
      enquiryNumber,
      customerName: data.customerName,
      companyName: data.companyName,
      email: data.email,
      phone: data.phone,
      productId: data.productId || null,
      productName: data.productName,
      quantityRequired: data.quantityRequired,
      technicalSpecifications: data.technicalSpecifications,
      deliveryLocation: data.deliveryLocation,
      additionalRequirements: data.additionalRequirements || null,
      drawingUrl,
      drawingFileName
    }
  });

  await sendAdminNotificationEmail({
    subject: `[New B2B RFQ ${enquiryNumber}] ${data.productName} — ${data.companyName}`,
    text: `RFQ Number: ${enquiryNumber}\nCustomer: ${data.customerName} (${data.companyName})\nEmail: ${data.email}\nPhone: ${data.phone}\nProduct: ${data.productName}\nQuantity: ${data.quantityRequired}\nDelivery Location: ${data.deliveryLocation}\nSpecifications: ${data.technicalSpecifications}`,
    html: `<h2>New B2B Quote Request (${enquiryNumber})</h2><p><strong>Customer:</strong> ${data.customerName} — ${data.companyName}</p><p><strong>Contact:</strong> ${data.email} | ${data.phone}</p><p><strong>Product:</strong> ${data.productName}</p><p><strong>Quantity:</strong> ${data.quantityRequired}</p><p><strong>Delivery Location:</strong> ${data.deliveryLocation}</p><p><strong>Technical Specifications:</strong><br/>${data.technicalSpecifications.replace(/\n/g, "<br/>")}</p>`
  });

  return NextResponse.json(
    {
      success: true,
      id: quote.id,
      enquiryNumber: quote.enquiryNumber,
      message: `Quote request ${quote.enquiryNumber} submitted successfully.`
    },
    { status: 201 }
  );
}
