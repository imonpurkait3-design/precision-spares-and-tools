import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  if (!auth.authorized) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    status?: "NEW" | "IN_REVIEW" | "RESPONDED" | "ARCHIVED";
    adminNotes?: string;
  };
  const item = await prisma.customerEnquiry.update({
    where: { id: params.id },
    data: body
  });
  return NextResponse.json({ item });
}
