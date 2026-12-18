import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactEnquirySchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";
import { sendAdminNotificationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`enquiry:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please try again in ${rl.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = contactEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const enquiry = await prisma.customerEnquiry.create({
    data: {
      fullName: data.fullName,
      companyName: data.companyName || null,
      email: data.email,
      phone: data.phone,
      enquiryType: data.enquiryType,
      productOfInterest: data.productOfInterest || null,
      message: data.message,
      ipAddress: ip
    }
  });

  await sendAdminNotificationEmail({
    subject: `[New Enquiry] ${data.enquiryType} from ${data.fullName}`,
    text: `New customer enquiry from ${data.fullName} (${data.companyName || "Individual"})\nEmail: ${data.email}\nPhone: ${data.phone}\nProduct: ${data.productOfInterest || "N/A"}\n\nMessage:\n${data.message}`,
    html: `<h2>New Customer Enquiry</h2><p><strong>Name:</strong> ${data.fullName}</p><p><strong>Company:</strong> ${data.companyName || "N/A"}</p><p><strong>Email:</strong> ${data.email}</p><p><strong>Phone:</strong> ${data.phone}</p><p><strong>Type:</strong> ${data.enquiryType}</p><p><strong>Product of Interest:</strong> ${data.productOfInterest || "N/A"}</p><p><strong>Message:</strong><br/>${data.message.replace(/\n/g, "<br/>")}</p>`
  });

  return NextResponse.json(
    {
      success: true,
      id: enquiry.id,
      message: "Thank you. Your enquiry has been received by Precision Spares and Tools."
    },
    { status: 201 }
  );
}
