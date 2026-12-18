import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const items = await prisma.customerEnquiry.findMany({
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ items });
}
