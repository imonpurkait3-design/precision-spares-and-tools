import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const category = new URL(request.url).searchParams.get("category")?.trim();
  const items = await prisma.galleryImage.findMany({
    where: {
      status: "PUBLISHED",
      ...(category && category !== "All" ? { category } : {})
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }]
  });
  return NextResponse.json({ items });
}
