import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    featured?: boolean;
  };
  const item = await prisma.testimonial.update({
    where: { id: params.id },
    data: body
  });
  revalidatePath("/");
  revalidatePath("/testimonials");
  return NextResponse.json({ item });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN"]);
  if (!auth.authorized) return auth.response;

  await prisma.testimonial.delete({ where: { id: params.id } });
  revalidatePath("/");
  revalidatePath("/testimonials");
  return NextResponse.json({ success: true });
}
