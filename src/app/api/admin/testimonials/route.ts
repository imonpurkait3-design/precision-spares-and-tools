import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validators";
import { getClientIp } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const items = await prisma.testimonial.findMany({
    orderBy: [{ createdAt: "desc" }]
  });
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = testimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid testimonial data.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const item = await prisma.testimonial.create({
    data: {
      ...parsed.data,
      designation: parsed.data.designation || null,
      sector: parsed.data.sector || null
    }
  });

  await logAdminActivity({
    adminId: auth.session.sub,
    action: "TESTIMONIAL_CREATED",
    entityType: "Testimonial",
    entityId: item.id,
    ipAddress: getClientIp(request.headers)
  });

  revalidatePath("/");
  revalidatePath("/testimonials");
  return NextResponse.json({ item }, { status: 201 });
}
